import { sql } from 'drizzle-orm';

import { ensureStarterData } from '@/db/starter';
import { createTestDatabase, sequentialIds, type TestDatabase } from '@/db/testing';

import { createGoal, deleteGoal, getGoals } from './goals';
import { logBodyWeight } from './profile';

const NOW = new Date('2026-12-09T12:00:00.000Z');

describe('metas', () => {
  let db: TestDatabase;
  let userId: string;
  let ids: () => string;

  beforeEach(async () => {
    db = await createTestDatabase({ seed: true });
    ids = sequentialIds();
    userId = ensureStarterData(db, ids);
    db.run(
      sql`INSERT INTO workout_session (id, user_id) VALUES ('s1', ${userId}), ('s2', ${userId})`,
    );
    db.run(sql`INSERT INTO set_log (id, user_id, session_id, exercise_id, position, weight_kg, reps) VALUES
      ('a', ${userId}, 's1', 'banca', 0, 80, 5),
      ('b', ${userId}, 's1', 'banca', 1, 70, 10),
      ('c', ${userId}, 's2', 'banca', 0, 60, 12),
      ('d', ${userId}, 's2', 'bancamancuernas', 0, 20, 10)`);
  });

  it('cada tipo parte del valor actual', () => {
    createGoal(db, { kind: 'max_weight', exerciseId: 'banca', targetValue: 100 }, NOW, ids);
    createGoal(db, { kind: 'reps', exerciseId: 'banca', targetValue: 15 }, NOW, ids);
    createGoal(db, { kind: 'volume', exerciseId: 'banca', targetValue: 1500 }, NOW, ids);
    createGoal(db, { kind: 'volume', exerciseId: 'bancamancuernas', targetValue: 600 }, NOW, ids);
    expect(getGoals(db).map((g) => [g.kind, g.startValue, g.percent])).toEqual([
      ['max_weight', 80, 0],
      ['reps', 12, 0],
      ['volume', 1100, 0], // s1: 80×5 + 70×10
      ['volume', 400, 0], // mancuernas ×2
    ]);
  });

  it('el avance sigue a los nuevos registros', () => {
    createGoal(db, { kind: 'max_weight', exerciseId: 'banca', targetValue: 100 }, NOW, ids);
    db.run(sql`INSERT INTO set_log (id, user_id, session_id, exercise_id, position, weight_kg, reps) VALUES
      ('e', ${userId}, 's2', 'banca', 1, 90, 3)`);
    expect(getGoals(db)[0]).toMatchObject({ current: 90, percent: 50 });
  });

  it('meta de peso corporal hacia abajo', () => {
    logBodyWeight(db, 80, new Date('2026-12-01T12:00:00.000Z'), ids);
    createGoal(db, { kind: 'body_weight', exerciseId: 'banca', targetValue: 76 }, NOW, ids);
    logBodyWeight(db, 78, NOW, ids);
    expect(getGoals(db)[0]).toMatchObject({ exercise: null, startValue: 80, percent: 50 });
  });

  it('rechaza un objetivo igual al actual o fuera de rango, y una meta de ejercicio sin él', () => {
    expect(() =>
      createGoal(db, { kind: 'max_weight', exerciseId: 'banca', targetValue: 80 }, NOW, ids),
    ).toThrow();
    expect(() =>
      createGoal(db, { kind: 'reps', exerciseId: 'banca', targetValue: 500 }, NOW, ids),
    ).toThrow();
    expect(() =>
      createGoal(db, { kind: 'reps', exerciseId: null, targetValue: 15 }, NOW, ids),
    ).toThrow();
    expect(getGoals(db)).toEqual([]);
  });

  it('borrar la quita de la lista', () => {
    const id = createGoal(db, { kind: 'reps', exerciseId: 'banca', targetValue: 15 }, NOW, ids);
    deleteGoal(db, id, NOW);
    expect(getGoals(db)).toEqual([]);
  });
});
