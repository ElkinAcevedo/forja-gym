import { sql } from 'drizzle-orm';

import { ensureStarterData } from '@/db/starter';
import { createTestDatabase, sequentialIds, type TestDatabase } from '@/db/testing';

import {
  getBodyWeights,
  getLatestBodyWeightKg,
  getProfile,
  logBodyWeight,
  updatePersonalData,
} from './profile';
import { getAttendance, getTotals } from './stats';

// Fechas locales: la asistencia y el peso corporal se cuentan por día local.
const at = (day: number, hour = 18) => new Date(2026, 11, day, hour);
const NOW = at(9, 12); // miércoles 9 de diciembre de 2026

describe('perfil: cuerpo, totales y asistencia', () => {
  let db: TestDatabase;
  let userId: string;
  let ids: () => string;

  beforeEach(async () => {
    db = await createTestDatabase({ seed: true });
    ids = sequentialIds();
    userId = ensureStarterData(db, ids);
  });

  describe('peso corporal', () => {
    it('guarda uno por día: registrar otra vez el mismo día lo sustituye', () => {
      logBodyWeight(db, 80.04, at(1), ids);
      logBodyWeight(db, 79.5, at(9, 8), ids);
      logBodyWeight(db, 79.3, at(9, 20), ids);
      expect(getBodyWeights(db)).toEqual([
        { date: '2026-12-01', kg: 80 },
        { date: '2026-12-09', kg: 79.3 },
      ]);
      expect(getLatestBodyWeightKg(db)).toBe(79.3);
    });

    it('rechaza pesos fuera de rango sin guardar nada', () => {
      expect(() => logBodyWeight(db, 20, NOW, ids)).toThrow();
      expect(() => logBodyWeight(db, Number.NaN, NOW, ids)).toThrow();
      expect(getBodyWeights(db)).toEqual([]);
    });
  });

  describe('datos personales', () => {
    it('guarda nombre limpio, altura y fecha de nacimiento', () => {
      updatePersonalData(
        db,
        { displayName: '  Elkin  A ', heightCm: 178, birthDate: '2000-06-15' },
        NOW,
      );
      expect(getProfile(db)).toMatchObject({
        displayName: 'Elkin A',
        heightCm: 178,
        birthDate: '2000-06-15',
      });
    });

    it.each([
      { displayName: ' ', heightCm: null, birthDate: null },
      { displayName: 'A', heightCm: 90, birthDate: null },
      { displayName: 'A', heightCm: 170.5, birthDate: null },
      { displayName: 'A', heightCm: null, birthDate: '2000-02-30' },
      { displayName: 'A', heightCm: null, birthDate: '2030-01-01' },
    ])('rechaza datos no válidos: %o', (data) => {
      expect(() => updatePersonalData(db, data, NOW)).toThrow();
    });
  });

  describe('totales y asistencia', () => {
    beforeEach(() => {
      db.run(
        sql`INSERT INTO workout_session (id, user_id) VALUES ('s1', ${userId}), ('s2', ${userId})`,
      );
      db.run(sql`INSERT INTO set_log (id, user_id, session_id, exercise_id, position, weight_kg, reps, completed_at, is_pr) VALUES
        ('a', ${userId}, 's1', 'banca', 0, 80, 5, ${at(7).toISOString()}, 0),
        ('b', ${userId}, 's2', 'bancamancuernas', 0, 20, 10, ${at(8).toISOString()}, 1),
        ('c', ${userId}, 's2', 'banca', 1, 60, 10, ${at(8, 19).toISOString()}, 0)`);
    });

    it('suma entrenos, volumen (mancuernas ×2) y récords', () => {
      expect(getTotals(db)).toEqual({ workouts: 2, volumeKg: 400 + 400 + 600, records: 1 });
    });

    it('marca cada día de las semanas pedidas, de lunes a domingo', () => {
      const { days, perWeek } = getAttendance(db, NOW, 2);
      expect(days).toHaveLength(14);
      expect(days[0].date).toBe('2026-11-30'); // lunes de la semana anterior
      const status = Object.fromEntries(days.map((d) => [d.date, d.status]));
      expect(status['2026-12-07']).toBe('trained');
      expect(status['2026-12-08']).toBe('record');
      expect(status['2026-12-09']).toBe('rest'); // hoy, sin entrenar todavía
      expect(status['2026-12-10']).toBe('future');
      expect(perWeek).toBe(1);
    });
  });
});
