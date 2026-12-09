/** Índice de masa corporal (kg / m²), con un decimal. */
export function bodyMassIndex(kg: number, heightCm: number): number {
  const meters = heightCm / 100;
  return Math.round((kg / (meters * meters)) * 10) / 10;
}
