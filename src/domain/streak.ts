/**
 * Racha de entrenamiento (decisión del usuario):
 * - Cada día entrenado suma 1. Los días de descanso de la rutina no la rompen.
 * - Saltarse un día de entreno gasta 1 de las 5 recuperaciones del periodo; sin
 *   recuperaciones, la racha vuelve a 0.
 * - Las recuperaciones se renuevan cada 2 meses (ene-feb, mar-abr…).
 * - Hoy no cuenta como saltado: el día aún no ha terminado.
 */
import { toDateKey, weekdayIndex } from './dates';

export const STREAK_RESTORES = 5;

/** Periodo de 2 meses al que pertenece un día: "2026-5" = noviembre-diciembre de 2026. */
const periodOf = (date: Date) => `${date.getFullYear()}-${Math.floor(date.getMonth() / 2)}`;

export type Streak = {
  current: number;
  /** La racha más larga de la historia. */
  best: number;
  /** Recuperaciones que quedan en el periodo actual. */
  restoresLeft: number;
};

export function computeStreak(
  trainedDays: ReadonlySet<string>,
  /** ¿Es día de entreno en la rutina? 0 = lunes … 6 = domingo. */
  isTrainingDay: (weekday: number) => boolean,
  today: Date,
): Streak {
  const used = new Map<string, number>();
  let current = 0;
  let best = 0;

  const first = [...trainedDays].sort()[0];
  if (first) {
    const [year, month, day] = first.split('-').map(Number);
    const todayKey = toDateKey(today);
    for (
      let d = new Date(year, month - 1, day);
      toDateKey(d) <= todayKey;
      d.setDate(d.getDate() + 1)
    ) {
      const key = toDateKey(d);
      if (trainedDays.has(key)) {
        current += 1;
        best = Math.max(best, current);
      } else if (key !== todayKey && current > 0 && isTrainingDay(weekdayIndex(d))) {
        const period = periodOf(d);
        const spent = used.get(period) ?? 0;
        if (spent < STREAK_RESTORES) used.set(period, spent + 1);
        else current = 0;
      }
    }
  }
  return { current, best, restoresLeft: STREAK_RESTORES - (used.get(periodOf(today)) ?? 0) };
}
