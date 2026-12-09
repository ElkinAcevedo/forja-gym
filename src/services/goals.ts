import { and, asc, eq, isNull, sql } from 'drizzle-orm';

import * as schema from '@/db/schema';
import type { AppDatabase, IdGenerator } from '@/db/types';
import type { GoalKind } from '@/domain/enums';
import { goalPercent } from '@/domain/goals';
import { LIMITS } from '@/domain/limits';

import { getExerciseCards, type ExerciseCard } from './catalog';
import { getLatestBodyWeightKg, getProfile } from './profile';

export type GoalView = {
  id: string;
  kind: GoalKind;
  /** Ejercicio de la meta; `null` en las de peso corporal. */
  exercise: ExerciseCard | null;
  startValue: number;
  current: number;
  targetValue: number;
  percent: number;
};

/**
 * Valor actual de lo que mide una meta: mejor peso, más reps en una serie, más volumen en una
 * sesión (mancuernas ×2) o último peso corporal. 0 si aún no hay datos.
 */
export function currentGoalValue(
  db: AppDatabase,
  kind: GoalKind,
  exerciseId: string | null,
): number {
  if (kind === 'body_weight') return getLatestBodyWeightKg(db) ?? 0;
  if (exerciseId === null) throw new Error(`La meta ${kind} necesita un ejercicio`);

  const { setLog, exercise } = schema;
  const of = and(eq(setLog.exerciseId, exerciseId), isNull(setLog.deletedAt));
  if (kind === 'volume') {
    const row = db
      .select({
        best: sql<number | null>`max(volume)`,
      })
      .from(
        db
          .select({
            volume: sql<number>`sum(${setLog.weightKg} * ${setLog.reps} *
              (case when ${exercise.equipmentId} = 'mancuernas' then 2 else 1 end))`.as('volume'),
          })
          .from(setLog)
          .innerJoin(exercise, eq(exercise.id, setLog.exerciseId))
          .where(of)
          .groupBy(setLog.sessionId)
          .as('sessions'),
      )
      .get();
    return row?.best ?? 0;
  }
  const column = kind === 'max_weight' ? setLog.weightKg : setLog.reps;
  const row = db
    .select({ best: sql<number | null>`max(${column})` })
    .from(setLog)
    .where(of)
    .get();
  return row?.best ?? 0;
}

/** Metas vigentes con su avance, de la más antigua a la más nueva. */
export function getGoals(db: AppDatabase): GoalView[] {
  const { goal } = schema;
  const goals = db
    .select()
    .from(goal)
    .where(isNull(goal.deletedAt))
    .orderBy(asc(goal.createdAt), asc(goal.id))
    .all();
  const cards = getExerciseCards(
    db,
    goals.flatMap((g) => g.exerciseId ?? []),
  );
  return goals.map((g) => {
    const current = currentGoalValue(db, g.kind, g.exerciseId);
    return {
      id: g.id,
      kind: g.kind,
      exercise: cards.find((c) => c.id === g.exerciseId) ?? null,
      startValue: g.startValue,
      current,
      targetValue: g.targetValue,
      percent: goalPercent(g.startValue, current, g.targetValue),
    };
  });
}

export type NewGoal = { kind: GoalKind; exerciseId: string | null; targetValue: number };

/** Crea una meta que parte del valor actual. Valida el objetivo antes de guardar. */
export function createGoal(db: AppDatabase, input: NewGoal, now: Date, newId: IdGenerator) {
  const { kind, targetValue } = input;
  const exerciseId = kind === 'body_weight' ? null : input.exerciseId;
  const startValue = currentGoalValue(db, kind, exerciseId);
  const range =
    kind === 'body_weight'
      ? LIMITS.bodyWeightKg
      : kind === 'max_weight'
        ? LIMITS.weightKg
        : kind === 'reps'
          ? LIMITS.reps
          : { min: 1, max: Number.MAX_SAFE_INTEGER };
  if (!(targetValue >= range.min && targetValue <= range.max) || targetValue === startValue) {
    throw new Error(`Objetivo no válido: ${targetValue}`);
  }

  const id = newId();
  db.insert(schema.goal)
    .values({
      id,
      userId: getProfile(db).id,
      kind,
      exerciseId,
      startValue,
      targetValue,
      createdAt: now.toISOString(),
    })
    .run();
  return id;
}

/** Quita una meta. Borrado lógico, para poder sincronizarlo. */
export function deleteGoal(db: AppDatabase, id: string, now: Date) {
  const at = now.toISOString();
  db.update(schema.goal).set({ deletedAt: at, updatedAt: at }).where(eq(schema.goal.id, id)).run();
}
