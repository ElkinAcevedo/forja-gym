import { ensureStarterData } from '@/db/starter';
import { createTestDatabase, sequentialIds, type TestDatabase } from '@/db/testing';
import * as schema from '@/db/schema';

import {
  activateRoutine,
  addExerciseToDay,
  getRoutinesOverview,
  listRoutines,
  removeExerciseFromDay,
  setDayName,
} from './routines';

describe('rutinas del usuario', () => {
  let db: TestDatabase;
  let userId: string;

  beforeEach(async () => {
    db = await createTestDatabase({ seed: true });
    userId = ensureStarterData(db, sequentialIds());
  });

  const addRoutine = (id: string, name: string) =>
    db.insert(schema.routine).values({ id, userId, name }).run();

  it('lista la rutina inicial como activa, con sus 5 días de entrenamiento', () => {
    expect(listRoutines(db)).toMatchObject([
      { name: 'Mi PPL + Upper', isActive: true, trainingDays: 5 },
    ]);
  });

  it('activar una rutina desactiva la anterior y la deja primera en la lista', () => {
    addRoutine('r2', 'Full Body');
    activateRoutine(db, 'r2', new Date());

    const [first, second] = listRoutines(db);
    expect(first).toMatchObject({ id: 'r2', isActive: true });
    expect(second).toMatchObject({ name: 'Mi PPL + Upper', isActive: false });
  });

  it('el resumen trae los días con ejercicios y músculos, y las otras rutinas aparte', () => {
    addRoutine('r2', 'Full Body');
    const { active, others } = getRoutinesOverview(db);

    expect(active?.days).toHaveLength(7);
    expect(active?.days[0].exercises.map((e) => e.id)).toContain('banca');
    expect(active?.days[0].muscles.primary).toContain('pecho');
    expect(active?.days[3]).toMatchObject({ name: null, exercises: [] });
    expect(others.map((r) => r.id)).toEqual(['r2']);
  });

  describe('editar un día', () => {
    const monday = () => getRoutinesOverview(db).active!.days[0];

    it('añade un ejercicio al final y el mapa de músculos lo incluye', () => {
      addExerciseToDay(db, monday().id, 'curl', new Date(), () => 'rde-nuevo');
      expect(monday().exercises.at(-1)?.id).toBe('curl');
      expect(monday().muscles.primary).toContain('biceps');
    });

    it('quitar un ejercicio lo saca del día', () => {
      removeExerciseFromDay(db, monday().id, 'banca', new Date());
      expect(monday().exercises.map((e) => e.id)).not.toContain('banca');
    });

    it('renombra el día y lo vuelve descanso con nombre nulo', () => {
      setDayName(db, monday().id, '  Empuje  ', new Date());
      expect(monday().name).toBe('Empuje');
      setDayName(db, monday().id, null, new Date());
      expect(monday().name).toBeNull();
    });
  });
});
