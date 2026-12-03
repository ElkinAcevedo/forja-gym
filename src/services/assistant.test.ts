import { ensureStarterData } from '@/db/starter';
import { createTestDatabase, sequentialIds, type TestDatabase } from '@/db/testing';

import { createRoutineFromOption, getAssistantDays, getAssistantOptions } from './assistant';
import { getActiveRoutine, listRoutines } from './routines';

describe('asistente de rutinas', () => {
  let db: TestDatabase;

  beforeEach(async () => {
    db = await createTestDatabase({ seed: true });
    ensureStarterData(db, sequentialIds());
  });

  it('solo ofrece los días por semana que describen las fuentes', () => {
    expect(getAssistantDays(db, 'ppl')).toEqual([3, 5, 6]);
    expect(getAssistantDays(db, 'ul')).toEqual([4, 6]);
    expect(getAssistantDays(db, 'fb')).toEqual([2, 3, 4, 5]);
    expect(getAssistantDays(db, 'arnold')).toEqual([3, 6]);
    expect(getAssistantDays(db, 'bro')).toEqual([4, 5, 6]);
  });

  it('cada configuración trae su semana y la frecuencia por grupo muscular', () => {
    const [monWedFri, tueThuSat] = getAssistantOptions(db, 'ppl', 3);
    expect(monWedFri.week.map((d) => d.name)).toEqual([
      'Push',
      null,
      'Pull',
      null,
      'Legs',
      null,
      null,
    ]);
    expect(tueThuSat.week[0].name).toBeNull();
    // PPL con 3 días: el pecho se trabaja 1 vez por semana.
    expect(monWedFri.frequency.find((f) => f.group === 'Pecho')?.times).toBe(1);

    // Sin fuente propia usa la de la rutina; con fuente propia, la suya.
    expect(monWedFri.source.url).toBe('https://www.hevyapp.com/push-pull-legs-ultimate-guide/');
    expect(getAssistantOptions(db, 'ppl', 5)[0].source.url).toBe(
      'https://www.strengthlog.com/pplul-split/',
    );

    const [ppl6] = getAssistantOptions(db, 'ppl', 6);
    expect(ppl6.frequency.find((f) => f.group === 'Pecho')?.times).toBe(2);
  });

  it('crea la rutina con sus días y ejercicios y la deja activa sin borrar la anterior', () => {
    const id = createRoutineFromOption(
      db,
      { programId: 'bro', days: 5, position: 0 },
      new Date(),
      (() => {
        let n = 0;
        return () => `nuevo-${++n}`;
      })(),
    );

    const active = getActiveRoutine(db);
    expect(active?.id).toBe(id);
    expect(active?.name).toBe('Bro Split · Lunes a viernes');
    expect(active?.days.map((d) => d.name)).toEqual([
      'Pecho',
      'Espalda',
      'Hombros y trapecio',
      'Pierna y abdomen',
      'Bíceps, tríceps y antebrazos',
      null,
      null,
    ]);
    expect(active?.days[0].exerciseIds).toEqual(['banca', 'inclinado', 'crucesbaja']);
    expect(listRoutines(db).map((r) => r.name)).toEqual([
      'Bro Split · Lunes a viernes',
      'Mi PPL + Upper',
    ]);
  });
});
