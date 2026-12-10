import { isUnlocked, longestMonthRun, type AchievementStats } from './achievements';

const NONE: AchievementStats = {
  records: 0,
  bestStreak: 0,
  workouts: 0,
  bestDayVolumeKg: 0,
  consecutiveMonths: 0,
  bestWeightKg: {},
  bestLevel: -1,
};

describe('logros', () => {
  it('cada regla mira su dato', () => {
    const stats = {
      ...NONE,
      records: 1,
      bestStreak: 10,
      bestWeightKg: { banca: 100 },
      bestLevel: 2,
    };
    expect(isUnlocked({ type: 'first_pr' }, stats)).toBe(true);
    expect(isUnlocked({ type: 'streak', days: 10 }, stats)).toBe(true);
    expect(isUnlocked({ type: 'streak', days: 30 }, stats)).toBe(false);
    expect(isUnlocked({ type: 'exercise_weight', exerciseId: 'banca', kg: 100 }, stats)).toBe(true);
    expect(isUnlocked({ type: 'exercise_weight', exerciseId: 'remo', kg: 50 }, stats)).toBe(false);
    expect(isUnlocked({ type: 'level', level: 3 }, stats)).toBe(false);
    expect(isUnlocked({ type: 'workouts', count: 100 }, NONE)).toBe(false);
  });

  it('meses seguidos: solo cuentan los de al menos 4 entrenos y sin huecos', () => {
    const months = new Map([
      ['2026-10', 6],
      ['2026-11', 4],
      ['2026-12', 9],
      ['2027-01', 2], // no llega
      ['2027-02', 8],
    ]);
    expect(longestMonthRun(months)).toBe(3);
    expect(
      longestMonthRun(
        new Map([
          ['2026-12', 5],
          ['2027-01', 5],
        ]),
      ),
    ).toBe(2); // cambio de año
    expect(longestMonthRun(new Map())).toBe(0);
  });
});
