import { bodyMassIndex } from './body';
import { ageOn, parseDateKey, toDateKey } from './dates';

describe('datos corporales', () => {
  it('IMC con un decimal', () => {
    expect(bodyMassIndex(78, 178)).toBe(24.6);
  });

  it('la edad cambia el día del cumpleaños, no antes', () => {
    const birth = new Date(2000, 5, 15);
    expect(ageOn(birth, new Date(2026, 5, 14))).toBe(25);
    expect(ageOn(birth, new Date(2026, 5, 15))).toBe(26);
  });

  it('solo acepta fechas YYYY-MM-DD que existen', () => {
    expect(toDateKey(parseDateKey('2000-02-29') as Date)).toBe('2000-02-29');
    expect(parseDateKey('2001-02-29')).toBeNull();
    expect(parseDateKey('15/06/2000')).toBeNull();
  });
});
