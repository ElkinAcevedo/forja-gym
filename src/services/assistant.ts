import { and, asc, eq } from 'drizzle-orm';

import * as schema from '@/db/schema';
import { MUSCLES, type MuscleId } from '@/db/seed/muscles';
import type { AppDatabase, IdGenerator } from '@/db/types';
import { combineMuscles, weeklyFrequency, type MuscleSet } from '@/domain/muscles';

import { getExerciseCards } from './catalog';
import { getProfile } from './profile';
import { activateRoutine } from './routines';

/** Una configuración semanal que propone el asistente, lista para mostrar. */
export type AssistantOptionView = {
  position: number;
  name: string;
  explanation: string;
  /** Lunes a domingo; `name` nulo = descanso. */
  week: { name: string | null }[];
  frequency: { group: string; times: number }[];
  source: { name: string; author: string; url: string };
};

const groupOf = (muscle: MuscleId) => MUSCLES.find((m) => m.id === muscle)?.group ?? muscle;

/** Días por semana para los que hay configuraciones de esa rutina (de menos a más). */
export function getAssistantDays(db: AppDatabase, programId: string): number[] {
  const { assistantConfig: a } = schema;
  const rows = db
    .selectDistinct({ days: a.daysPerWeek })
    .from(a)
    .where(eq(a.programId, programId))
    .orderBy(asc(a.daysPerWeek))
    .all();
  return rows.map((r) => r.days);
}

function readOptions(db: AppDatabase, programId: string, days: number) {
  const { assistantConfig: a } = schema;
  return db
    .select()
    .from(a)
    .where(and(eq(a.programId, programId), eq(a.daysPerWeek, days)))
    .orderBy(asc(a.position))
    .all();
}

/** Nombre y ejercicios de un día tipo. */
function readTemplate(db: AppDatabase, id: string) {
  const { dayTemplate, dayTemplateExercise } = schema;
  const day = db.select().from(dayTemplate).where(eq(dayTemplate.id, id)).get();
  const exerciseIds = db
    .select({ exerciseId: dayTemplateExercise.exerciseId })
    .from(dayTemplateExercise)
    .where(eq(dayTemplateExercise.dayTemplateId, id))
    .orderBy(asc(dayTemplateExercise.position))
    .all()
    .map((r) => r.exerciseId);
  return { name: day?.name ?? id, exerciseIds };
}

/** Configuraciones de una rutina para un número de días, con la frecuencia por grupo muscular. */
export function getAssistantOptions(
  db: AppDatabase,
  programId: string,
  days: number,
): AssistantOptionView[] {
  return readOptions(db, programId, days).map((option) => {
    const trained: MuscleSet<MuscleId>[] = [];
    const week = option.week.map((id) => {
      if (id === 'rest') return { name: null };
      const template = readTemplate(db, id);
      trained.push(combineMuscles(getExerciseCards(db, template.exerciseIds)));
      return { name: template.name };
    });
    return {
      position: option.position,
      name: option.name,
      explanation: option.explanation,
      week,
      frequency: weeklyFrequency(trained, groupOf),
      source: { name: option.sourceName, author: option.sourceAuthor, url: option.sourceUrl },
    };
  });
}

/**
 * Crea una rutina con la configuración elegida (7 días con sus ejercicios) y la deja activa.
 * La anterior no se borra: pasa a "Otras rutinas". Devuelve el id de la rutina nueva.
 */
export function createRoutineFromOption(
  db: AppDatabase,
  choice: { programId: string; days: number; position: number },
  now: Date,
  newId: IdGenerator,
): string {
  const {
    assistantConfig: a,
    programTemplate: p,
    routine,
    routineDay,
    routineDayExercise,
  } = schema;
  const option = db
    .select()
    .from(a)
    .where(
      and(
        eq(a.programId, choice.programId),
        eq(a.daysPerWeek, choice.days),
        eq(a.position, choice.position),
      ),
    )
    .get();
  const program = db.select({ name: p.name }).from(p).where(eq(p.id, choice.programId)).get();
  if (!option || !program) throw new Error('Configuración del asistente no encontrada');

  const routineId = newId();
  db.transaction((tx) => {
    const userId = getProfile(tx).id;
    tx.insert(routine)
      .values({
        id: routineId,
        userId,
        name: `${program.name} · ${option.name}`,
        sourceProgramId: choice.programId,
      })
      .run();

    option.week.forEach((templateId, weekday) => {
      const template = templateId === 'rest' ? null : readTemplate(tx, templateId);
      const dayId = newId();
      tx.insert(routineDay)
        .values({ id: dayId, userId, routineId, weekday, name: template?.name ?? null })
        .run();
      if (!template) return;
      tx.insert(routineDayExercise)
        .values(
          template.exerciseIds.map((exerciseId, position) => ({
            id: newId(),
            userId,
            routineDayId: dayId,
            exerciseId,
            position,
          })),
        )
        .run();
    });
  });
  activateRoutine(db, routineId, now);
  return routineId;
}
