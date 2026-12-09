import { asc, eq, isNull } from 'drizzle-orm';

import * as schema from '@/db/schema';
import type { AppDatabase } from '@/db/types';
import { toCsv } from '@/domain/csv';
import { toDateKey } from '@/domain/dates';

const HEADER = [
  'fecha',
  'hora',
  'entrenamiento',
  'ejercicio',
  'equipo',
  'serie',
  'peso_kg',
  'reps',
  'duracion_s',
  'distancia_m',
  'record',
];

/**
 * Historial completo de series en CSV, una fila por serie, en orden. Pesos en kg tal como se
 * anotaron (con mancuernas, el de una), fecha y hora locales.
 */
export function buildHistoryCsv(db: AppDatabase): string {
  const { setLog, exercise, equipment, workoutSession, routineDay } = schema;
  const rows = db
    .select({
      completedAt: setLog.completedAt,
      dayName: routineDay.name,
      exercise: exercise.name,
      equipment: equipment.name,
      position: setLog.position,
      weightKg: setLog.weightKg,
      reps: setLog.reps,
      durationS: setLog.durationS,
      distanceM: setLog.distanceM,
      isPr: setLog.isPr,
    })
    .from(setLog)
    .innerJoin(exercise, eq(exercise.id, setLog.exerciseId))
    .innerJoin(equipment, eq(equipment.id, exercise.equipmentId))
    .innerJoin(workoutSession, eq(workoutSession.id, setLog.sessionId))
    .leftJoin(routineDay, eq(routineDay.id, workoutSession.routineDayId))
    .where(isNull(setLog.deletedAt))
    .orderBy(asc(setLog.completedAt))
    .all();

  return toCsv([
    HEADER,
    ...rows.map((r) => {
      const at = new Date(r.completedAt);
      return [
        toDateKey(at),
        `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`,
        r.dayName ?? 'Libre',
        r.exercise,
        r.equipment,
        r.position + 1,
        r.weightKg,
        r.reps,
        r.durationS,
        r.distanceM,
        r.isPr ? 'sí' : '',
      ];
    }),
  ]);
}
