/**
 * Configuraciones que propone el asistente (paso 3): cada una es una semana de una rutina
 * popular tal como la describe su fuente (ver `PROGRAMS`). Solo se ofrecen los días por
 * semana que alguna fuente describe; nada se inventa para completar el catálogo.
 */
import type { DayTemplateId, ProgramId } from './templates';

/** Plan de lunes a domingo: un día tipo o descanso. */
export type WeekPlan = readonly (DayTemplateId | 'rest')[];

export type AssistantOption = {
  programId: ProgramId;
  name: string;
  /** Qué dice la fuente y qué decidió FORJA (si la fuente no fija los días de la semana). */
  explanation: string;
  week: WeekPlan;
};

const R = 'rest';

/** Días de entrenamiento de una semana. */
export const trainingDays = (week: WeekPlan) => week.filter((day) => day !== R).length;

// prettier-ignore
export const ASSISTANT_OPTIONS = [
  {
    programId: 'ppl',
    name: 'Lunes, miércoles y viernes',
    explanation: 'Horario de la guía de Hevy: un día de descanso entre sesiones.',
    week: ['ppl-push', R, 'ppl-pull', R, 'ppl-legs', R, R],
  },
  {
    programId: 'ppl',
    name: 'Martes, jueves y sábado',
    explanation: 'La misma guía de Hevy propone también este horario, con el domingo y el lunes libres.',
    week: [R, 'ppl-push', R, 'ppl-pull', R, 'ppl-legs', R],
  },
  {
    programId: 'ppl',
    name: 'PPL dos veces por semana',
    explanation:
      'Ejemplo de 6 días de Hevy: Push, Pull y Legs de lunes a sábado, con ejercicios distintos ' +
      'en la segunda vuelta. La guía lo reserva para personas avanzadas, por el volumen.',
    week: ['ppl6-push1', 'ppl6-pull1', 'ppl6-legs1', 'ppl6-push2', 'ppl6-pull2', 'ppl6-legs2', R],
  },
  {
    programId: 'ul',
    name: 'Superior, inferior, superior, inferior',
    explanation:
      'StrengthLog fija el orden Upper 1, Lower 1, Upper 2, Lower 2 pero no los días de la ' +
      'semana: FORJA los reparte lunes, martes, jueves y viernes para dejar descanso.',
    week: ['ul-upper1', 'ul-lower1', R, 'ul-upper2', 'ul-lower2', R, R],
  },
  {
    programId: 'fb',
    name: 'Lunes, miércoles y viernes',
    explanation: 'StrengthLog: al menos un día de descanso entre sesiones; este es uno de sus dos ejemplos.',
    week: ['fb-1', R, 'fb-2', R, 'fb-3', R, R],
  },
  {
    programId: 'fb',
    name: 'Martes, jueves y sábado',
    explanation: 'El otro ejemplo de StrengthLog para las tres sesiones.',
    week: [R, 'fb-1', R, 'fb-2', R, 'fb-3', R],
  },
  {
    programId: 'arnold',
    name: 'Lunes a sábado',
    explanation: 'Horario principal de StrengthLog: dos vueltas seguidas y domingo libre.',
    week: ['arnold-chestback', 'arnold-shouldersarms', 'arnold-legs', 'arnold-chestback', 'arnold-shouldersarms', 'arnold-legs', R],
  },
  {
    programId: 'arnold',
    name: 'Con un descanso entre vueltas',
    explanation:
      'Alternativa de StrengthLog para quien no recupera bien: el jueves es de descanso y la ' +
      'segunda vuelta va de viernes a domingo.',
    week: ['arnold-chestback', 'arnold-shouldersarms', 'arnold-legs', R, 'arnold-chestback', 'arnold-shouldersarms', 'arnold-legs'],
  },
  {
    programId: 'bro',
    name: 'Lunes a viernes',
    explanation: 'Horario de la guía de Hevy: un grupo muscular por día y el fin de semana libre.',
    week: ['bro-chest', 'bro-back', 'bro-shoulders', 'bro-legs', 'bro-arms', R, R],
  },
] as const satisfies readonly AssistantOption[];
