import { computeStreak, STREAK_RESTORES } from './streak';

// Rutina de lunes a viernes; fin de semana de descanso.
const weekdays = (weekday: number) => weekday < 5;
const days = (...keys: string[]) => new Set(keys);

describe('computeStreak', () => {
  it('sin entrenos no hay racha y quedan todas las recuperaciones', () => {
    expect(computeStreak(days(), weekdays, new Date(2026, 11, 9))).toEqual({
      current: 0,
      best: 0,
      restoresLeft: STREAK_RESTORES,
    });
  });

  it('el fin de semana de descanso no la rompe y hoy aún no cuenta como saltado', () => {
    // vie 4, lun 7, mar 8 entrenados; hoy mié 9 todavía no.
    const streak = computeStreak(
      days('2026-12-04', '2026-12-07', '2026-12-08'),
      weekdays,
      new Date(2026, 11, 9, 10),
    );
    expect(streak).toEqual({ current: 3, best: 3, restoresLeft: 5 });
  });

  it('saltarse un día de entreno gasta una recuperación', () => {
    // lun 7 y mié 9; el mar 8 se saltó.
    const streak = computeStreak(days('2026-12-07', '2026-12-09'), weekdays, new Date(2026, 11, 9));
    expect(streak).toEqual({ current: 2, best: 2, restoresLeft: 4 });
  });

  it('sin recuperaciones la racha vuelve a 0, pero la mejor se recuerda', () => {
    // Entrena el lun 2 de noviembre y luego se salta 6 días de entreno seguidos.
    const streak = computeStreak(
      days('2026-11-02', '2026-11-03', '2026-11-12'),
      weekdays,
      new Date(2026, 10, 12),
    );
    expect(streak.best).toBe(2);
    expect(streak.current).toBe(1);
    expect(streak.restoresLeft).toBe(0);
  });

  it('las recuperaciones se renuevan cada dos meses', () => {
    // Se salta del 28 al 31 de diciembre (4 del periodo nov-dic); enero empieza de cero.
    const streak = computeStreak(
      days('2026-12-25', '2027-01-01', '2027-01-04'),
      weekdays,
      new Date(2027, 0, 4),
    );
    expect(streak.current).toBe(3);
    expect(streak.restoresLeft).toBe(STREAK_RESTORES); // las de enero, intactas
  });
});
