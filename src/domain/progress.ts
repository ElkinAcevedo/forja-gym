/**
 * Cálculos de la pantalla Progreso: 1RM estimado, volumen y cambio en un periodo.
 * Funciones puras, sin base de datos.
 */
import { isWeightPerDumbbell } from './units';

/**
 * Más reps que esto y la fórmula deja de ser fiable: una serie de 20 no dice cuánto
 * levantarías una vez.
 */
const MAX_REPS_FOR_1RM = 12;

/**
 * Peso máximo estimado para una repetición (fórmula de Epley: peso × (1 + reps / 30)).
 * `null` si la serie no sirve para estimarlo (sin reps o con demasiadas).
 */
export function estimateOneRepMax(weightKg: number, reps: number): number | null {
  if (reps < 1 || reps > MAX_REPS_FOR_1RM) return null;
  return reps === 1 ? weightKg : weightKg * (1 + reps / 30);
}

/**
 * Cuántas veces cuenta el peso anotado al sumar carga real. Con mancuernas se anota el de
 * UNA, pero se mueven dos: el volumen y el 1RM cuentan el doble.
 */
export const loadFactor = (equipmentId: string) => (isWeightPerDumbbell(equipmentId) ? 2 : 1);

/** Volumen de una serie (peso × reps) en kg, contando las dos mancuernas. */
export const setVolume = (weightKg: number | null, reps: number | null, equipmentId: string) =>
  (weightKg ?? 0) * (reps ?? 0) * loadFactor(equipmentId);

export type DatedValue = { date: string; value: number };

/**
 * Cuánto cambió un valor desde `since` (ISO): el último menos el que había en esa fecha
 * (el último anterior a ella o, si no hay, el primero del periodo). `null` sin dos puntos.
 */
export function changeSince(points: readonly DatedValue[], since: string): number | null {
  if (points.length < 2) return null;
  const before = points.filter((p) => p.date <= since).at(-1);
  const base = before ?? points[0];
  const last = points[points.length - 1];
  return base === last ? null : last.value - base.value;
}
