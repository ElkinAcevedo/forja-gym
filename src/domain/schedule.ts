/**
 * Reparto de las sesiones de una semana tipo en los días que el usuario elige.
 * Las sesiones conservan su orden: la primera va al primer día elegido, y así.
 */

/** Índices (0 = lunes) de los días con sesión en una semana tipo. */
export const trainingWeekdays = (week: readonly string[]): number[] =>
  week.flatMap((day, weekday) => (day === 'rest' ? [] : [weekday]));

/** Semana de 7 días con las sesiones de `week` colocadas en `weekdays`; el resto, descanso. */
export function placeSessions<T extends string>(
  week: readonly (T | 'rest')[],
  weekdays: readonly number[],
): (T | 'rest')[] {
  const sessions = week.filter((day): day is T => day !== 'rest');
  const unique = new Set(weekdays);
  if (
    sessions.length !== weekdays.length ||
    unique.size !== weekdays.length ||
    weekdays.some((d) => !Number.isInteger(d) || d < 0 || d > 6)
  ) {
    throw new Error(`Hay ${sessions.length} sesiones y ${weekdays.length} días elegidos`);
  }

  const placed: (T | 'rest')[] = Array(7).fill('rest');
  [...weekdays].sort((a, b) => a - b).forEach((weekday, i) => (placed[weekday] = sessions[i]));
  return placed;
}
