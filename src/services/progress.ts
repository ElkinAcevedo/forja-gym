import { asc, isNull } from 'drizzle-orm';

import * as schema from '@/db/schema';
import type { MuscleId } from '@/db/seed/muscles';
import type { AppDatabase } from '@/db/types';
import type { WeightUnit } from '@/domain/enums';
import {
  REFERENCE_BODY_WEIGHT_KG,
  scaleThresholds,
  strengthLevel,
  type StrengthLevel,
} from '@/domain/levels';
import { changeSince, estimateOneRepMax, loadFactor, type DatedValue } from '@/domain/progress';

import { getExerciseCards, type ExerciseCard } from './catalog';
import { getLatestBodyWeightKg, getProfile } from './profile';

const DAY_MS = 24 * 60 * 60 * 1000;
/** Periodo de la tendencia y del mapa de calor: las últimas 4 semanas. */
const RECENT_WEEKS = 4;

export type ExerciseProgress = {
  exercise: ExerciseCard;
  /** Mejor peso de cada sesión, de la más antigua a la más reciente. */
  points: DatedValue[];
  recordKg: number;
  /** 1RM estimado con la mejor serie (mancuernas: las dos); `null` si todas pasan de 12 reps. */
  oneRepMaxKg: number | null;
  /** Cambio del mejor peso en las últimas 4 semanas; `null` sin datos para comparar. */
  trendKg: number | null;
  /** Solo los básicos con tabla de niveles. Umbrales ya escalados al peso corporal. */
  level: { thresholds: number[]; current: StrengthLevel } | null;
};

export type ProgressData = {
  unit: WeightUnit;
  /** Último peso corporal; `null` = sin registrar (los niveles usan 75 kg). */
  bodyWeightKg: number | null;
  /** Ejercicios con peso entrenados alguna vez, del último entrenado al más antiguo. */
  exercises: ExerciseProgress[];
  /** Veces por semana que se trabajó cada músculo como principal (últimas 4 semanas). */
  muscleHeat: Partial<Record<MuscleId, number>>;
};

/**
 * Todo lo que muestra la pantalla Progreso. Lee el historial completo y lo agrega aquí:
 * para un uso personal son pocos miles de series.
 * shortcut: los ejercicios por tiempo o distancia no salen en Progreso; añadirlos si se piden.
 */
export function getProgressData(db: AppDatabase, now: Date): ProgressData {
  const { setLog, levelStandard } = schema;
  const sets = db
    .select({
      sessionId: setLog.sessionId,
      exerciseId: setLog.exerciseId,
      weightKg: setLog.weightKg,
      reps: setLog.reps,
      completedAt: setLog.completedAt,
    })
    .from(setLog)
    .where(isNull(setLog.deletedAt))
    .orderBy(asc(setLog.completedAt))
    .all();
  const cards = getExerciseCards(db, [...new Set(sets.map((s) => s.exerciseId))]);
  const standards = db.select().from(levelStandard).orderBy(asc(levelStandard.level)).all();
  const bodyWeightKg = getLatestBodyWeightKg(db);
  const since = new Date(now.getTime() - RECENT_WEEKS * 7 * DAY_MS).toISOString();

  const exercises = cards.flatMap((exercise): ExerciseProgress[] => {
    const weighted = sets.flatMap((s) =>
      s.exerciseId === exercise.id && s.weightKg !== null ? [{ ...s, weightKg: s.weightKg }] : [],
    );
    if (weighted.length === 0) return [];

    // Mejor peso de cada sesión, fechado al inicio de la sesión (las series van en orden).
    const bySession = new Map<string, DatedValue>();
    for (const s of weighted) {
      const best = bySession.get(s.sessionId);
      if (!best || s.weightKg > best.value) {
        bySession.set(s.sessionId, { date: best?.date ?? s.completedAt, value: s.weightKg });
      }
    }
    const points = [...bySession.values()];

    const estimates = weighted.flatMap((s) => estimateOneRepMax(s.weightKg, s.reps ?? 0) ?? []);
    const recordKg = Math.max(...points.map((p) => p.value));
    const kgAt75 = standards.filter((l) => l.exerciseId === exercise.id).map((l) => l.kgAt75);
    const thresholds =
      kgAt75.length > 0 ? scaleThresholds(kgAt75, bodyWeightKg ?? REFERENCE_BODY_WEIGHT_KG) : null;

    return [
      {
        exercise,
        points,
        recordKg,
        oneRepMaxKg:
          estimates.length > 0 ? Math.max(...estimates) * loadFactor(exercise.equipmentId) : null,
        trendKg: changeSince(points, since),
        level: thresholds ? { thresholds, current: strengthLevel(recordKg, thresholds) } : null,
      },
    ];
  });
  exercises.sort((a, b) =>
    b.points[b.points.length - 1].date.localeCompare(a.points[a.points.length - 1].date),
  );

  // Sesiones distintas en las que cada músculo fue principal, repartidas en las semanas.
  const sessionsByMuscle = new Map<MuscleId, Set<string>>();
  for (const s of sets.filter((s) => s.completedAt >= since)) {
    for (const m of cards.find((c) => c.id === s.exerciseId)?.primary ?? []) {
      sessionsByMuscle.set(m, (sessionsByMuscle.get(m) ?? new Set()).add(s.sessionId));
    }
  }
  const muscleHeat = Object.fromEntries(
    [...sessionsByMuscle].map(([m, sessions]) => [m, sessions.size / RECENT_WEEKS]),
  );

  return { unit: getProfile(db).unit, bodyWeightKg, exercises, muscleHeat };
}
