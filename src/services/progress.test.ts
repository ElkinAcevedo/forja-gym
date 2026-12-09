import { sql } from 'drizzle-orm';

import { ensureStarterData } from '@/db/starter';
import { createTestDatabase, sequentialIds, type TestDatabase } from '@/db/testing';

import { getProgressData } from './progress';

const NOW = new Date('2026-12-09T12:00:00.000Z');

describe('getProgressData', () => {
  let db: TestDatabase;
  let userId: string;

  beforeEach(async () => {
    db = await createTestDatabase({ seed: true });
    userId = ensureStarterData(db, sequentialIds());
    // Banca: s1 (hace 6 semanas), s2 y s3 (últimas 4 semanas). Mancuernas en s3.
    db.run(sql`INSERT INTO workout_session (id, user_id) VALUES
      ('s1', ${userId}), ('s2', ${userId}), ('s3', ${userId})`);
    db.run(sql`INSERT INTO set_log (id, user_id, session_id, exercise_id, position, weight_kg, reps, completed_at, deleted_at) VALUES
      ('a', ${userId}, 's1', 'banca', 0, 70, 8, '2026-10-28T18:00:00.000Z', NULL),
      ('b', ${userId}, 's1', 'banca', 1, 72.5, 6, '2026-10-28T18:05:00.000Z', NULL),
      ('c', ${userId}, 's2', 'banca', 0, 75, 8, '2026-11-25T18:00:00.000Z', NULL),
      ('d', ${userId}, 's2', 'banca', 1, 100, 1, '2026-11-25T18:05:00.000Z', '2026-11-25T18:06:00.000Z'),
      ('e', ${userId}, 's3', 'banca', 0, 80, 5, '2026-12-07T18:00:00.000Z', NULL),
      ('f', ${userId}, 's3', 'bancamancuernas', 0, 30, 10, '2026-12-07T18:10:00.000Z', NULL)`);
  });

  it('da el mejor peso de cada sesión, el récord y la tendencia de 4 semanas', () => {
    const banca = getProgressData(db, NOW).exercises.find((e) => e.exercise.id === 'banca');
    expect(banca?.points.map((p) => p.value)).toEqual([72.5, 75, 80]); // la serie borrada no
    expect(banca?.points[0].date).toBe('2026-10-28T18:00:00.000Z');
    expect(banca?.recordKg).toBe(80);
    expect(banca?.trendKg).toBe(7.5); // 80 − 72.5 (lo que había hace 4 semanas)
    expect(banca?.oneRepMaxKg).toBeCloseTo(95, 0); // 75 × (1 + 8/30) = 95
  });

  it('el último entrenado va primero y el 1RM con mancuernas cuenta las dos', () => {
    const { exercises } = getProgressData(db, NOW);
    expect(exercises.map((e) => e.exercise.id)).toEqual(['bancamancuernas', 'banca']);
    expect(exercises[0].oneRepMaxKg).toBeCloseTo(2 * 30 * (1 + 10 / 30), 5);
    expect(exercises[0].level).toBeNull(); // sin tabla de niveles
  });

  it('escala el nivel al último peso corporal (75 kg si no hay)', () => {
    const levelOf = () =>
      getProgressData(db, NOW).exercises.find((e) => e.exercise.id === 'banca')?.level;
    expect(levelOf()?.current).toMatchObject({ name: 'Intermedio' }); // 80 ≥ 80 a 75 kg
    db.run(sql`INSERT INTO body_weight (id, user_id, date, kg) VALUES
      ('p1', ${userId}, '2026-11-01', 70), ('p2', ${userId}, '2026-12-01', 90)`);
    expect(getProgressData(db, NOW).bodyWeightKg).toBe(90);
    expect(levelOf()?.thresholds).toEqual([55, 72.5, 95, 125, 155]);
    expect(levelOf()?.current).toMatchObject({ name: 'Novato', next: { kgToGo: 15 } });
  });

  it('el mapa de calor cuenta sesiones por semana de las últimas 4 semanas', () => {
    // pecho: s2 y s3 → 2 sesiones / 4 semanas
    expect(getProgressData(db, NOW).muscleHeat).toEqual({ pecho: 0.5 });
  });
});
