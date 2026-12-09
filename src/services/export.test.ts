import { sql } from 'drizzle-orm';

import { ensureStarterData } from '@/db/starter';
import { createTestDatabase, sequentialIds, type TestDatabase } from '@/db/testing';

import { buildHistoryCsv } from './export';

describe('buildHistoryCsv', () => {
  let db: TestDatabase;

  beforeEach(async () => {
    db = await createTestDatabase({ seed: true });
    const userId = ensureStarterData(db, sequentialIds());
    db.run(sql`INSERT INTO workout_session (id, user_id) VALUES ('s1', ${userId})`);
    db.run(sql`INSERT INTO set_log (id, user_id, session_id, exercise_id, position, weight_kg, reps, completed_at, is_pr, deleted_at) VALUES
      ('a', ${userId}, 's1', 'banca', 0, 82.5, 6, ${new Date(2026, 11, 7, 18, 5).toISOString()}, 1, NULL),
      ('b', ${userId}, 's1', 'banca', 1, 80, 8, ${new Date(2026, 11, 7, 18, 9).toISOString()}, 0, '2026-12-07T23:00:00.000Z')`);
  });

  it('una fila por serie vigente, con cabecera', () => {
    const lines = buildHistoryCsv(db).replace('﻿', '').trim().split('\r\n');
    expect(lines).toEqual([
      'fecha,hora,entrenamiento,ejercicio,equipo,serie,peso_kg,reps,duracion_s,distancia_m,record',
      '2026-12-07,18:05,Libre,Press de banca con barra,Barra,1,82.5,6,,,sí',
    ]);
  });
});
