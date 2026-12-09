import { sql } from 'drizzle-orm';

import { ensureStarterData } from '@/db/starter';
import { createTestDatabase, sequentialIds, type TestDatabase } from '@/db/testing';

import {
  getAchievements,
  getAchievementStats,
  getStreak,
  unlockAchievements,
} from './achievements';

// Rutina inicial: Lun Push · Mar Pull · Mié Legs · Jue descanso · Vie Upper · Sáb Legs · Dom descanso.
const at = (day: number, hour = 18) => new Date(2026, 11, day, hour).toISOString();
const NOW = new Date(2026, 11, 9, 20); // miércoles 9 de diciembre

describe('logros y racha', () => {
  let db: TestDatabase;
  let userId: string;

  beforeEach(async () => {
    db = await createTestDatabase({ seed: true });
    userId = ensureStarterData(db, sequentialIds());
    // Lunes 7, martes 8 y miércoles 9 entrenados; récord de banca el martes.
    db.run(sql`INSERT INTO workout_session (id, user_id) VALUES
      ('s1', ${userId}), ('s2', ${userId}), ('s3', ${userId})`);
    db.run(sql`INSERT INTO set_log (id, user_id, session_id, exercise_id, position, weight_kg, reps, completed_at, is_pr) VALUES
      ('a', ${userId}, 's1', 'banca', 0, 80, 5, ${at(7)}, 0),
      ('b', ${userId}, 's2', 'banca', 0, 100, 5, ${at(8)}, 1),
      ('c', ${userId}, 's2', 'bancamancuernas', 0, 30, 10, ${at(8)}, 0),
      ('d', ${userId}, 's3', 'sentadilla', 0, 100, 5, ${at(9)}, 0)`);
  });

  it('la racha sigue la rutina activa', () => {
    expect(getStreak(db, NOW)).toMatchObject({ current: 3, best: 3, restoresLeft: 5 });
    // El jueves es descanso: el viernes por la mañana la racha sigue intacta.
    expect(getStreak(db, new Date(2026, 11, 11, 8))).toMatchObject({ current: 3, restoresLeft: 5 });
  });

  it('calcula lo que miran los logros', () => {
    expect(getAchievementStats(db, NOW)).toMatchObject({
      records: 1,
      workouts: 3,
      bestDayVolumeKg: 100 * 5 + 2 * 30 * 10, // martes, mancuernas ×2
      bestWeightKg: { banca: 100, bancamancuernas: 30, sentadilla: 100 },
      bestLevel: 2, // banca 100 a 75 kg = Intermedio (Avanzado pide 105)
    });
  });

  it('desbloquea una sola vez y conserva la fecha', () => {
    expect(unlockAchievements(db, NOW).sort()).toEqual(['bench_100', 'first_pr', 'ton_day']); // 1100 kg el martes
    expect(unlockAchievements(db, new Date(2026, 11, 10))).toEqual([]);
    const achievements = getAchievements(db);
    expect(achievements.map((a) => a.id)[0]).toBe('first_pr'); // orden del catálogo
    expect(achievements.find((a) => a.id === 'first_pr')?.unlockedAt).toBe(NOW.toISOString());
    expect(achievements.find((a) => a.id === 'streak_10')?.unlockedAt).toBeNull();
  });
});
