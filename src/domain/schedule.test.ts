import { placeSessions, trainingWeekdays } from './schedule';

describe('trainingWeekdays', () => {
  it('da los días con sesión', () => {
    expect(trainingWeekdays(['a', 'rest', 'b', 'rest', 'c', 'rest', 'rest'])).toEqual([0, 2, 4]);
  });
});

describe('placeSessions', () => {
  const week = ['push', 'pull', 'rest', 'legs', 'upper', 'rest', 'rest'] as const;

  it('coloca las sesiones en orden en los días elegidos', () => {
    // Lunes, martes, miércoles y viernes, aunque se pasen desordenados.
    expect(placeSessions(week, [4, 0, 2, 1])).toEqual([
      'push',
      'pull',
      'legs',
      'rest',
      'upper',
      'rest',
      'rest',
    ]);
  });

  it('rechaza un número de días distinto al de sesiones', () => {
    expect(() => placeSessions(week, [0, 1, 2])).toThrow();
  });

  it('rechaza días repetidos o fuera de la semana', () => {
    expect(() => placeSessions(week, [0, 0, 1, 2])).toThrow();
    expect(() => placeSessions(week, [0, 1, 2, 7])).toThrow();
  });
});
