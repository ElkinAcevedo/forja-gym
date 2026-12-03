import { combineMuscles, muscleLoads, weeklyFrequency } from './muscles';

describe('combineMuscles', () => {
  it('une los principales sin repetir y conserva el orden', () => {
    const result = combineMuscles([
      { primary: ['pecho'], secondary: ['triceps'] },
      { primary: ['deltoide_anterior', 'pecho'], secondary: [] },
    ]);
    expect(result.primary).toEqual(['pecho', 'deltoide_anterior']);
  });

  it('no marca como secundario un músculo que es principal en otro ejercicio', () => {
    const result = combineMuscles([
      { primary: ['pecho'], secondary: ['triceps', 'deltoide_anterior'] },
      { primary: ['triceps'], secondary: ['deltoide_anterior'] },
    ]);
    expect(result).toEqual({ primary: ['pecho', 'triceps'], secondary: ['deltoide_anterior'] });
  });

  it('devuelve listas vacías si no hay ejercicios', () => {
    expect(combineMuscles([])).toEqual({ primary: [], secondary: [] });
  });
});

describe('muscleLoads', () => {
  const work = [
    { name: 'Press banca', primary: ['pecho'], secondary: ['triceps'], sets: 4 },
    { name: 'Aperturas', primary: ['pecho'], secondary: [], sets: 4 },
    { name: 'Fondos', primary: ['triceps'], secondary: ['pecho'], sets: 3 },
  ];

  it('suma series, ordena por carga y lista los ejercicios de cada músculo', () => {
    const [first, second] = muscleLoads(work);
    expect(first).toMatchObject({ muscle: 'pecho', sets: 9.5, level: 'alta' });
    expect(first.primaryIn).toEqual(['Press banca', 'Aperturas']);
    expect(first.supportIn).toEqual(['Fondos']);
    expect(second).toMatchObject({ muscle: 'triceps', sets: 5, level: 'media' });
  });

  it('un músculo solo de apoyo con pocas series es de intensidad baja', () => {
    const [load] = muscleLoads([{ name: 'Remo', primary: [], secondary: ['biceps'], sets: 3 }]);
    expect(load).toMatchObject({ sets: 1.5, level: 'baja' });
  });
});

describe('weeklyFrequency', () => {
  const groupOf = (m: string) => (m === 'pecho' ? 'Pecho' : 'Brazos');

  it('cuenta los días por grupo, sin repetir dentro del mismo día', () => {
    const days = [
      { primary: ['pecho', 'triceps', 'biceps'], secondary: [] },
      { primary: ['biceps'], secondary: ['pecho'] },
    ];
    expect(weeklyFrequency(days, groupOf)).toEqual([
      { group: 'Brazos', times: 2 },
      { group: 'Pecho', times: 1 },
    ]);
  });

  it('una semana sin entrenamientos no tiene frecuencias', () => {
    expect(weeklyFrequency([], groupOf)).toEqual([]);
  });
});
