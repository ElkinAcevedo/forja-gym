/**
 * Condición para desbloquear un logro. Se guarda como JSON en el catálogo y la evalúa
 * el dominio; el tipo garantiza que cada regla tenga los datos que necesita.
 */
export type AchievementRule =
  | { type: 'first_pr' }
  | { type: 'streak'; days: number }
  | { type: 'workouts'; count: number }
  | { type: 'day_volume'; kg: number }
  | { type: 'consecutive_months'; months: number }
  | { type: 'exercise_weight'; exerciseId: string; kg: number }
  | { type: 'level'; level: number };

/** Lo que miran las reglas de los logros, calculado del historial. */
export type AchievementStats = {
  records: number;
  bestStreak: number;
  workouts: number;
  /** Mayor volumen en un solo día, en kg (mancuernas ×2). */
  bestDayVolumeKg: number;
  /** Meses seguidos más largos con al menos `MONTH_MIN_WORKOUTS` entrenos. */
  consecutiveMonths: number;
  /** Mejor peso de cada ejercicio, en kg. */
  bestWeightKg: Readonly<Record<string, number>>;
  /** Nivel más alto en los básicos (0 = Principiante … 4 = Élite); -1 sin datos. */
  bestLevel: number;
};

/** Un mes "cuenta" para la racha de meses con al menos un entreno por semana. */
export const MONTH_MIN_WORKOUTS = 4;

export function isUnlocked(rule: AchievementRule, stats: AchievementStats): boolean {
  switch (rule.type) {
    case 'first_pr':
      return stats.records > 0;
    case 'streak':
      return stats.bestStreak >= rule.days;
    case 'workouts':
      return stats.workouts >= rule.count;
    case 'day_volume':
      return stats.bestDayVolumeKg >= rule.kg;
    case 'consecutive_months':
      return stats.consecutiveMonths >= rule.months;
    case 'exercise_weight':
      return (stats.bestWeightKg[rule.exerciseId] ?? 0) >= rule.kg;
    case 'level':
      return stats.bestLevel >= rule.level;
  }
}

/** Racha más larga de meses seguidos ("YYYY-MM") con al menos `MONTH_MIN_WORKOUTS` entrenos. */
export function longestMonthRun(workoutsByMonth: ReadonlyMap<string, number>): number {
  const months = [...workoutsByMonth]
    .filter(([, count]) => count >= MONTH_MIN_WORKOUTS)
    .map(([month]) => {
      const [year, m] = month.split('-').map(Number);
      return year * 12 + m;
    })
    .sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  months.forEach((month, i) => {
    run = i > 0 && month === months[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

/** Insignias disponibles para los logros (se dibujan en `components/icons`). */
export const ACHIEVEMENT_ICONS = [
  'trophy',
  'flame',
  'dumbbell',
  'weight',
  'calendar',
  'medal',
  'bolt',
  'crown',
] as const;
export type AchievementIcon = (typeof ACHIEVEMENT_ICONS)[number];
