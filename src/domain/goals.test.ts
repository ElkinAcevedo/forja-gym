import { goalPercent } from './goals';

describe('goalPercent', () => {
  it('mide lo recorrido hacia una meta que sube', () => {
    expect(goalPercent(80, 90, 100)).toBe(50);
  });

  it('y hacia una que baja (perder peso corporal)', () => {
    expect(goalPercent(80, 77, 74)).toBe(50);
  });

  it('se queda entre 0 y 100', () => {
    expect(goalPercent(80, 70, 100)).toBe(0);
    expect(goalPercent(80, 105, 100)).toBe(100);
  });
});
