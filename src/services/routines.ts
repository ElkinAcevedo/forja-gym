import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm';

import * as schema from '@/db/schema';
import type { AppDatabase, IdGenerator } from '@/db/types';

import { combineMuscles, type MuscleSet } from '@/domain/muscles';

import { getExerciseCards, type ExerciseCard } from './catalog';
import { getProfile } from './profile';

/** Un día de la rutina: su nombre (nulo = descanso) y sus ejercicios en orden. */
export type RoutineDayPlan = {
  id: string;
  /** 0 = lunes … 6 = domingo */
  weekday: number;
  name: string | null;
  exerciseIds: string[];
};

export type ActiveRoutine = { id: string; name: string; days: RoutineDayPlan[] };

/** La rutina activa del usuario con sus 7 días, o `null` si no tiene ninguna. */
export function getActiveRoutine(db: AppDatabase): ActiveRoutine | null {
  const routine = db
    .select({ id: schema.routine.id, name: schema.routine.name })
    .from(schema.routine)
    .where(and(eq(schema.routine.isActive, true), isNull(schema.routine.deletedAt)))
    .get();
  if (!routine) return null;

  const days = db
    .select()
    .from(schema.routineDay)
    .where(and(eq(schema.routineDay.routineId, routine.id), isNull(schema.routineDay.deletedAt)))
    .orderBy(asc(schema.routineDay.weekday))
    .all();

  const exercises = db
    .select()
    .from(schema.routineDayExercise)
    .where(
      and(
        inArray(
          schema.routineDayExercise.routineDayId,
          days.map((d) => d.id),
        ),
        isNull(schema.routineDayExercise.deletedAt),
      ),
    )
    .orderBy(asc(schema.routineDayExercise.position))
    .all();

  return {
    ...routine,
    days: days.map((day) => ({
      id: day.id,
      weekday: day.weekday,
      name: day.name,
      exerciseIds: exercises.filter((e) => e.routineDayId === day.id).map((e) => e.exerciseId),
    })),
  };
}

/** Quita un ejercicio de un día de la rutina. Borrado lógico, para poder sincronizarlo. */
export function removeExerciseFromDay(
  db: AppDatabase,
  routineDayId: string,
  exerciseId: string,
  now: Date,
) {
  const at = now.toISOString();
  const { routineDayExercise: rde } = schema;
  db.update(rde)
    .set({ deletedAt: at, updatedAt: at })
    .where(
      and(
        eq(rde.routineDayId, routineDayId),
        eq(rde.exerciseId, exerciseId),
        isNull(rde.deletedAt),
      ),
    )
    .run();
}

/** Añade un ejercicio al final de un día de la rutina, con las series sugeridas. */
export function addExerciseToDay(
  db: AppDatabase,
  routineDayId: string,
  exerciseId: string,
  now: Date,
  newId: IdGenerator,
) {
  const { routineDayExercise: rde } = schema;
  db.transaction((tx) => {
    const last = tx
      .select({ max: sql<number | null>`max(${rde.position})` })
      .from(rde)
      .where(and(eq(rde.routineDayId, routineDayId), isNull(rde.deletedAt)))
      .get();
    tx.insert(rde)
      .values({
        id: newId(),
        userId: getProfile(tx).id,
        routineDayId,
        exerciseId,
        position: (last?.max ?? -1) + 1,
        updatedAt: now.toISOString(),
      })
      .run();
  });
}

/** Una rutina del usuario, para listarla y poder activarla. */
export type RoutineSummary = {
  id: string;
  name: string;
  isActive: boolean;
  /** Días de la semana en que se entrena (los demás son descanso). */
  trainingDays: number;
};

/** Todas las rutinas del usuario, la activa primero. */
export function listRoutines(db: AppDatabase): RoutineSummary[] {
  const { routine, routineDay } = schema;
  return db
    .select({
      id: routine.id,
      name: routine.name,
      isActive: routine.isActive,
      trainingDays: sql<number>`count(${routineDay.name})`,
    })
    .from(routine)
    .leftJoin(routineDay, and(eq(routineDay.routineId, routine.id), isNull(routineDay.deletedAt)))
    .where(isNull(routine.deletedAt))
    .groupBy(routine.id)
    .orderBy(sql`${routine.isActive} desc`, asc(routine.createdAt))
    .all();
}

/** Hace activa una rutina y desactiva la anterior (solo puede haber una activa). */
export function activateRoutine(db: AppDatabase, routineId: string, now: Date) {
  const { routine } = schema;
  const at = now.toISOString();
  db.transaction((tx) => {
    // Primero se apaga la activa: el índice único no admite dos a la vez.
    tx.update(routine)
      .set({ isActive: false, updatedAt: at })
      .where(and(eq(routine.isActive, true), isNull(routine.deletedAt)))
      .run();
    tx.update(routine)
      .set({ isActive: true, updatedAt: at })
      .where(and(eq(routine.id, routineId), isNull(routine.deletedAt)))
      .run();
  });
}

/** Día de la rutina con sus ejercicios completos y los músculos que trabaja. */
export type RoutineDayDetail = RoutineDayPlan & {
  exercises: ExerciseCard[];
  muscles: MuscleSet<ExerciseCard['primary'][number]>;
};

/** Lo que muestra la pantalla Mis rutinas. */
export type RoutinesOverview = {
  active: { id: string; name: string; days: RoutineDayDetail[] } | null;
  others: RoutineSummary[];
};

export function getRoutinesOverview(db: AppDatabase): RoutinesOverview {
  const active = getActiveRoutine(db);
  const cards = getExerciseCards(db, [...new Set(active?.days.flatMap((d) => d.exerciseIds))]);
  return {
    active: active && {
      id: active.id,
      name: active.name,
      days: active.days.map((day) => {
        // Se cargan todos de una vez; cada día toma los suyos, en su orden.
        const exercises = day.exerciseIds.flatMap((id) => cards.find((c) => c.id === id) ?? []);
        return { ...day, exercises, muscles: combineMuscles(exercises) };
      }),
    },
    others: listRoutines(db).filter((r) => !r.isActive),
  };
}

/** Nombre por defecto al convertir un día de descanso en día de entrenamiento. */
export const DEFAULT_DAY_NAME = 'Entrenamiento';

/** Cambia el nombre de un día de la rutina; `null` lo convierte en día de descanso. */
export function setDayName(db: AppDatabase, routineDayId: string, name: string | null, now: Date) {
  const { routineDay } = schema;
  db.update(routineDay)
    .set({ name: name?.trim() || null, updatedAt: now.toISOString() })
    .where(eq(routineDay.id, routineDayId))
    .run();
}
