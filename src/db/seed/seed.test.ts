/**
 * Carga la semilla en un SQLite real (sql.js) con el esquema completo, con las claves
 * foráneas activas: si algún dato apunta a algo que no existe, la prueba falla.
 */
import { sql } from 'drizzle-orm';

import * as schema from '../schema';
import { createTestDatabase, type TestDatabase } from '../testing';
import { LIMITS } from '../../domain/limits';
import { EQUIPMENT } from './equipment';
import { EXERCISE_LIST } from './exercises';
import { CATALOG_VERSION, seedCatalog } from './index';
import { MUSCLES } from './muscles';

describe('seedCatalog', () => {
  let db: TestDatabase;
  const count = (table: string) =>
    db.get<{ n: number }>(sql.raw(`SELECT count(*) AS n FROM ${table}`)).n;

  beforeEach(async () => {
    db = await createTestDatabase();
  });

  it('carga todo el catálogo del mockup', () => {
    expect(seedCatalog(db)).toBe(true);

    expect(count('muscle')).toBe(19);
    expect(count('equipment')).toBe(6);
    expect(count('exercise')).toBe(EXERCISE_LIST.length);
    expect(count('rep_scheme')).toBe(6);
    expect(count('level_standard')).toBe(25); // 5 ejercicios × 5 niveles
    expect(count('day_template')).toBe(63); // 4 de la rutina inicial + 59 de las fuentes de las rutinas populares
    expect(count('program_template')).toBe(5);
    expect(count('achievement')).toBe(8);
    expect(count('assistant_config')).toBeGreaterThan(0);
  });

  it('guarda los músculos principales y secundarios de cada ejercicio', () => {
    seedCatalog(db);
    const bench = db
      .select({ muscleId: schema.exerciseMuscle.muscleId, role: schema.exerciseMuscle.role })
      .from(schema.exerciseMuscle)
      .where(sql`${schema.exerciseMuscle.exerciseId} = 'banca'`)
      .all();
    expect(bench).toEqual(
      expect.arrayContaining([
        { muscleId: 'pecho', role: 'primary' },
        { muscleId: 'triceps', role: 'secondary' },
        { muscleId: 'deltoide_anterior', role: 'secondary' },
      ]),
    );
  });

  // Evita huecos como los que salieron en el gym: cada músculo con al menos 3 ejercicios
  // propios (donde es el principal) y cada equipo con ejercicios.
  it.each(MUSCLES.map((m) => m.id))('%s tiene al menos 3 ejercicios propios', (muscle) => {
    expect(EXERCISE_LIST.filter((e) => e.primary.includes(muscle)).length).toBeGreaterThanOrEqual(
      3,
    );
  });

  it.each(EQUIPMENT.map((e) => e.id))('hay ejercicios con %s', (equipment) => {
    expect(EXERCISE_LIST.some((e) => e.equipment === equipment)).toBe(true);
  });

  it('no repite nombres de ejercicio', () => {
    const names = EXERCISE_LIST.map((e) => e.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('cada ejercicio trae un descanso válido', () => {
    const { min, max, precision } = LIMITS.restSeconds;
    for (const e of EXERCISE_LIST) {
      expect(e.rest).toBeGreaterThanOrEqual(min);
      expect(e.rest).toBeLessThanOrEqual(max);
      expect(e.rest % precision).toBe(0);
    }
  });

  it('no vuelve a cargar si la versión no cambió', () => {
    seedCatalog(db);
    expect(seedCatalog(db)).toBe(false);
    expect(db.get<{ user_version: number }>(sql`PRAGMA user_version`).user_version).toBe(
      CATALOG_VERSION,
    );
  });

  it('al recargar el catálogo quita los músculos retirados', () => {
    seedCatalog(db);
    db.run(sql`INSERT INTO muscle (id, name, view, muscle_group)
               VALUES ('hombros', 'Hombros', 'front', 'Hombros')`);
    db.run(sql`PRAGMA user_version = 0`);
    seedCatalog(db);
    expect(count('muscle')).toBe(19);
  });

  it('al retirar un músculo que usa un ejercicio propio, recarga igual', () => {
    seedCatalog(db);
    db.run(sql`INSERT INTO muscle (id, name, view, muscle_group)
               VALUES ('hombros', 'Hombros', 'front', 'Hombros')`);
    db.run(sql`INSERT INTO exercise (id, name, equipment_id, is_compound, is_custom)
               VALUES ('mio', 'Mi press', ${EQUIPMENT[0].id}, 0, 1)`);
    db.run(sql`INSERT INTO exercise_muscle (exercise_id, muscle_id, role)
               VALUES ('mio', 'hombros', 'primary'), ('mio', 'pecho', 'secondary')`);
    db.run(sql`PRAGMA user_version = 0`);

    expect(seedCatalog(db)).toBe(true);
    expect(count('muscle')).toBe(19);
    // El ejercicio propio sigue y conserva los músculos que siguen existiendo.
    expect(db.all(sql`SELECT muscle_id FROM exercise_muscle WHERE exercise_id = 'mio'`)).toEqual([
      { muscle_id: 'pecho' },
    ]);
  });

  it('al recargar el catálogo conserva los entrenamientos del usuario', () => {
    seedCatalog(db);
    db.run(sql`INSERT INTO user_profile (id, display_name) VALUES ('u1', 'Atleta')`);
    db.run(sql`INSERT INTO workout_session (id, user_id) VALUES ('s1', 'u1')`);
    db.run(sql`INSERT INTO set_log (id, user_id, session_id, exercise_id, position, weight_kg, reps)
               VALUES ('a', 'u1', 's1', 'banca', 0, 80, 8)`);

    db.run(sql`PRAGMA user_version = 0`); // simula una versión nueva del catálogo
    expect(seedCatalog(db)).toBe(true);

    expect(count('set_log')).toBe(1);
    expect(count('exercise')).toBe(EXERCISE_LIST.length);
  });
});
