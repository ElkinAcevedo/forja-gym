import { changeSince, estimateOneRepMax, loadFactor, setVolume } from './progress';

describe('estimateOneRepMax', () => {
  it('una repetición es el propio peso', () => {
    expect(estimateOneRepMax(100, 1)).toBe(100);
  });

  it('usa Epley: 80 kg × 8 ≈ 101.3 kg', () => {
    expect(estimateOneRepMax(80, 8)).toBeCloseTo(101.33, 1);
  });

  it.each([0, 13, 20])('no estima con %i reps', (reps) => {
    expect(estimateOneRepMax(80, reps)).toBeNull();
  });
});

describe('volumen', () => {
  it('las mancuernas cuentan el doble; la barra, no', () => {
    expect(loadFactor('mancuernas')).toBe(2);
    expect(loadFactor('barra')).toBe(1);
    expect(setVolume(20, 10, 'mancuernas')).toBe(400);
    expect(setVolume(60, 10, 'barra')).toBe(600);
  });

  it('una serie sin peso o sin reps no suma', () => {
    expect(setVolume(null, 10, 'barra')).toBe(0);
    expect(setVolume(60, null, 'barra')).toBe(0);
  });
});

describe('changeSince', () => {
  const points = [
    { date: '2026-11-01', value: 60 },
    { date: '2026-11-10', value: 62.5 },
    { date: '2026-11-20', value: 65 },
    { date: '2026-12-01', value: 70 },
  ];

  it('compara con el último valor anterior a la fecha', () => {
    expect(changeSince(points, '2026-11-15')).toBe(7.5);
  });

  it('si todo es posterior, compara con el primero', () => {
    expect(changeSince(points, '2026-10-01')).toBe(10);
  });

  it('sin dos puntos que comparar, null', () => {
    expect(changeSince(points.slice(0, 1), '2026-10-01')).toBeNull();
    expect(changeSince(points, '2026-12-05')).toBeNull();
  });
});
