import { and, desc, eq, gte, isNull, lt, sql } from 'drizzle-orm';

import * as schema from '@/db/schema';
import type { AppDatabase } from '@/db/types';
import { startOfWeek, toDateKey } from '@/domain/dates';
import { setVolume } from '@/domain/progress';

/** Resumen de una semana de entrenamiento. */
export type WeekSummary = {
  /** Entrenamientos con al menos una serie registrada. */
  sessions: number;
  /** Suma de peso × reps de todas las series, en kg (mancuernas ×2, ver `loadFactor`). */
  volumeKg: number;
  records: number;
};

/** Resumen de las series completadas entre `from` (incluido) y `to` (excluido). */
export function getWeekSummary(db: AppDatabase, from: Date, to: Date): WeekSummary {
  const { setLog, exercise } = schema;
  const row = db
    .select({
      sessions: sql<number>`count(distinct ${setLog.sessionId})`,
      // Mismo criterio que `setVolume`: con mancuernas se anota una y se mueven dos.
      volumeKg: sql<number>`coalesce(sum(${setLog.weightKg} * ${setLog.reps} *
        (case when ${exercise.equipmentId} = 'mancuernas' then 2 else 1 end)), 0)`,
      records: sql<number>`coalesce(sum(${setLog.isPr}), 0)`,
    })
    .from(setLog)
    .innerJoin(exercise, eq(exercise.id, setLog.exerciseId))
    .where(
      and(
        gte(setLog.completedAt, from.toISOString()),
        lt(setLog.completedAt, to.toISOString()),
        isNull(setLog.deletedAt),
      ),
    )
    .get();

  return { sessions: row?.sessions ?? 0, volumeKg: row?.volumeKg ?? 0, records: row?.records ?? 0 };
}

export type RecentRecord = {
  setId: string;
  exerciseId: string;
  weightKg: number;
  reps: number | null;
  completedAt: string;
  /** Cuánto superó al récord anterior, en kg. */
  gainKg: number;
};

/** Los últimos récords personales, del más reciente al más antiguo. */
export function getRecentRecords(db: AppDatabase, limit: number): RecentRecord[] {
  const { setLog } = schema;
  const records = db
    .select()
    .from(setLog)
    .where(and(eq(setLog.isPr, true), isNull(setLog.deletedAt)))
    .orderBy(desc(setLog.completedAt))
    .limit(limit)
    .all();

  return records.flatMap((record) => {
    if (record.weightKg === null) return [];
    // El récord anterior: el mejor peso de ese ejercicio antes de esta serie.
    const previous = db
      .select({ best: sql<number | null>`max(${setLog.weightKg})` })
      .from(setLog)
      .where(
        and(
          eq(setLog.exerciseId, record.exerciseId),
          lt(setLog.completedAt, record.completedAt),
          isNull(setLog.deletedAt),
        ),
      )
      .get();
    return {
      setId: record.id,
      exerciseId: record.exerciseId,
      weightKg: record.weightKg,
      reps: record.reps,
      completedAt: record.completedAt,
      gainKg: record.weightKg - (previous?.best ?? record.weightKg),
    };
  });
}

export type Totals = {
  /** Entrenamientos con al menos una serie. */
  workouts: number;
  /** Volumen de toda la historia, en kg (mancuernas ×2). */
  volumeKg: number;
  records: number;
};

/** Totales de toda la historia, para la cabecera del perfil. */
export function getTotals(db: AppDatabase): Totals {
  const { setLog, exercise } = schema;
  const sets = db
    .select({
      sessionId: setLog.sessionId,
      weightKg: setLog.weightKg,
      reps: setLog.reps,
      isPr: setLog.isPr,
      equipmentId: exercise.equipmentId,
    })
    .from(setLog)
    .innerJoin(exercise, eq(exercise.id, setLog.exerciseId))
    .where(isNull(setLog.deletedAt))
    .all();
  return {
    workouts: new Set(sets.map((s) => s.sessionId)).size,
    volumeKg: sets.reduce((sum, s) => sum + setVolume(s.weightKg, s.reps, s.equipmentId), 0),
    records: sets.filter((s) => s.isPr).length,
  };
}

export type AttendanceDay = { date: string; status: 'rest' | 'trained' | 'record' | 'future' };

/**
 * Asistencia de las últimas `weeks` semanas, de lunes a domingo, la actual incluida: qué días
 * se entrenó y en cuáles hubo récord. Los días se cuentan en hora local.
 */
export function getAttendance(
  db: AppDatabase,
  now: Date,
  weeks: number,
): { days: AttendanceDay[]; perWeek: number } {
  const { setLog } = schema;
  const monday = startOfWeek(now);
  const first = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() - (weeks - 1) * 7,
  );
  const sets = db
    .select({ completedAt: setLog.completedAt, isPr: setLog.isPr })
    .from(setLog)
    .where(and(gte(setLog.completedAt, first.toISOString()), isNull(setLog.deletedAt)))
    .all();

  const trained = new Map<string, boolean>(); // día → hubo récord
  for (const s of sets) {
    const day = toDateKey(new Date(s.completedAt));
    trained.set(day, (trained.get(day) ?? false) || s.isPr);
  }

  const today = toDateKey(now);
  const days = Array.from({ length: weeks * 7 }, (_, i): AttendanceDay => {
    const date = toDateKey(new Date(first.getFullYear(), first.getMonth(), first.getDate() + i));
    const record = trained.get(date);
    const status =
      date > today ? 'future' : record === undefined ? 'rest' : record ? 'record' : 'trained';
    return { date, status };
  });
  return { days, perWeek: Math.round((trained.size / weeks) * 10) / 10 };
}
