import type { GoalKind, WeightUnit } from '@/domain/enums';
import { roundTo } from '@/domain/numbers';
import { fromDisplayWeight, toDisplayBodyWeight, toDisplayWeight } from '@/domain/units';

export const GOAL_KIND_LABEL: Record<GoalKind, string> = {
  max_weight: 'Peso máximo',
  reps: 'Repeticiones',
  volume: 'Volumen',
  body_weight: 'Peso corporal',
};

/** Qué mide cada tipo, para explicarlo al crear la meta. */
export const GOAL_KIND_HINT: Record<GoalKind, string> = {
  max_weight: 'El peso más alto de una serie.',
  reps: 'Las repeticiones de tu mejor serie.',
  volume: 'Peso × reps sumado en una sesión de ese ejercicio.',
  body_weight: 'Tu último peso registrado en Perfil.',
};

/** Valor guardado (kg o reps) → número en pantalla. */
export function goalToDisplay(kind: GoalKind, value: number, unit: WeightUnit): number {
  if (kind === 'reps') return value;
  if (kind === 'body_weight') return toDisplayBodyWeight(value, unit);
  if (kind === 'volume') return roundTo(toDisplayWeight(value, unit), 1);
  return toDisplayWeight(value, unit);
}

/** Número en pantalla → valor que se guarda. */
export const goalFromDisplay = (kind: GoalKind, value: number, unit: WeightUnit) =>
  kind === 'reps' ? value : fromDisplayWeight(value, unit);

export const goalUnit = (kind: GoalKind, unit: WeightUnit) => (kind === 'reps' ? 'reps' : unit);
