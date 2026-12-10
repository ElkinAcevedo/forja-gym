/**
 * Avance de una meta, de 0 a 100. Sirve para metas que suben (más peso) y que bajan (perder
 * peso corporal): se mide lo recorrido desde el valor inicial hacia el objetivo.
 */
export function goalPercent(start: number, current: number, target: number): number {
  if (start === target) return current === target ? 100 : 0;
  const percent = ((current - start) / (target - start)) * 100;
  return Math.round(Math.min(100, Math.max(0, percent)));
}
