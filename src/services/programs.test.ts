import { createTestDatabase, type TestDatabase } from '@/db/testing';

import { getProgram, listPrograms } from './programs';

describe('rutinas populares', () => {
  let db: TestDatabase;

  beforeEach(async () => {
    db = await createTestDatabase({ seed: true });
  });

  it('lista las 5 rutinas', () => {
    expect(listPrograms(db).map((p) => p.id)).toEqual(['ppl', 'ul', 'fb', 'arnold', 'bro']);
  });

  it('el detalle trae los días en orden, con músculos y la fuente', () => {
    const ppl = getProgram(db, 'ppl');

    expect(ppl?.days.map((d) => d.name)).toEqual(['Push', 'Pull', 'Legs']);
    expect(ppl?.days[0].exercises.map((e) => e.id)).toEqual([
      'banca',
      'inclinado',
      'hombromancuernas',
      'cruces',
      'laterales',
      'tricepscuerda',
    ]);
    expect(ppl?.days[0].muscles.primary).toContain('pecho');
    expect(ppl?.source.url).toBe('https://www.hevyapp.com/push-pull-legs-ultimate-guide/');
  });

  it('devuelve null si la rutina no existe', () => {
    expect(getProgram(db, 'no-existe')).toBeNull();
  });
});
