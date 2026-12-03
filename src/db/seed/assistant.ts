/**
 * Configuraciones que propone el asistente (paso 3): cada una es una semana de una rutina
 * popular tal como la describe su fuente (ver `PROGRAMS`). Solo se ofrecen los días por
 * semana que alguna fuente describe; nada se inventa para completar el catálogo.
 */
import { PROGRAMS, type DayTemplateId, type ProgramId, type ProgramSource } from './templates';

/** Plan de lunes a domingo: un día tipo o descanso. */
export type WeekPlan = readonly (DayTemplateId | 'rest')[];

export type AssistantOption = {
  programId: ProgramId;
  name: string;
  /** Qué dice la fuente y qué decidió FORJA (si la fuente no fija los días de la semana). */
  explanation: string;
  week: WeekPlan;
  /** Fuente propia de esta configuración; si falta, vale la de su rutina popular. */
  source?: ProgramSource;
};

const R = 'rest';

const STRENGTHLOG = 'StrengthLog';
const HEVY = 'Hevy';
const JEFIT = 'JEFIT';

/** Fuente de una configuración: la suya o, si no tiene, la de su rutina popular. */
export function sourceOf(option: AssistantOption): ProgramSource {
  const source = option.source ?? PROGRAMS.find((p) => p.id === option.programId)?.source;
  if (!source) throw new Error(`Rutina sin fuente: ${option.programId}`);
  return source;
}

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
  {
    programId: 'fb',
    name: '2 días: Full Body A y B',
    explanation:
      'Rutina de 8 ejercicios y 2 sesiones, ideal para empezar o para mantener cuando hay poco ' +
      'tiempo. La fuente pide al menos un día de descanso entre sesiones y no fija los días: ' +
      'FORJA propone lunes y jueves.',
    week: ['fb2-a', R, R, 'fb2-b', R, R, R],
    source: { name: `${STRENGTHLOG} · Full-Body Workout Routine, 2x/Week`, author: 'Daniel Richter', url: 'https://www.strengthlog.com/strengthlogs-full-body-workout-2x-week/' },
  },
  {
    programId: 'fb',
    name: '4 días: Full Body 1 a 4',
    explanation:
      'Ejemplo de Hevy de cuerpo completo en cuatro sesiones, con menos volumen por sesión. ' +
      'La guía no asigna días: FORJA los reparte lunes, martes, jueves y viernes. ' +
      '"Pendlay Row" quedó como Remo con barra.',
    week: ['fb4-1', 'fb4-2', R, 'fb4-3', 'fb4-4', R, R],
    source: { name: `${HEVY} · 4 Day Workout Split - The Complete Guide`, author: 'Philip Stefanov', url: 'https://www.hevyapp.com/4-day-workout-split-complete-guide/' },
  },
  {
    programId: 'fb',
    name: '5 días: alta frecuencia',
    explanation:
      'Programa de cuerpo completo de lunes a viernes para intermedios en adelante: "no es ' +
      'para principiantes". Dura 6 semanas en la fuente; aquí van las cinco sesiones.',
    week: ['fb5-1', 'fb5-2', 'fb5-3', 'fb5-4', 'fb5-5', R, R],
    source: { name: `${STRENGTHLOG} · High Frequency Full Body Program, 5x/Week`, author: 'Andreas Abelsson', url: 'https://www.strengthlog.com/high-frequency-full-body-program/' },
  },
  {
    programId: 'ul',
    name: '6 días: tres superiores y tres inferiores',
    explanation:
      'Programa de 9 semanas para intermedios y avanzados, de lunes a sábado. La fuente solo ' +
      'lista los ejercicios: las series y repeticiones están en su app de pago. ' +
      '"Dumbbell Preacher Curl" quedó como Curl predicador con barra.',
    week: ['ul6-upper1', 'ul6-lower1', 'ul6-upper2', 'ul6-lower2', 'ul6-upper3', 'ul6-lower3', R],
    source: { name: `${STRENGTHLOG} · 6-Day Upper/Lower Workout Split`, author: 'Andreas Abelsson', url: 'https://www.strengthlog.com/6-day-upper-lower-workout-split/' },
  },
  {
    programId: 'ppl',
    name: '5 días: PPLUL (lunes a viernes)',
    explanation:
      'Híbrido de Push/Pull/Legs y Upper/Lower: cada músculo se trabaja dos veces por semana. ' +
      'No es para principiantes. Horario principal de StrengthLog.',
    week: ['pplul-push', 'pplul-pull', 'pplul-legs', 'pplul-upper', 'pplul-lower', R, R],
    source: { name: `${STRENGTHLOG} · The Best PPLUL (Push Pull Legs Upper Lower) Split`, author: 'Andreas Abelsson', url: 'https://www.strengthlog.com/pplul-split/' },
  },
  {
    programId: 'ppl',
    name: '5 días: PPLUL con descanso el jueves',
    explanation:
      'Horario alternativo de la misma fuente: Push, Pull y Legs de lunes a miércoles, descanso ' +
      'el jueves y Upper y Lower el viernes y el sábado.',
    week: ['pplul-push', 'pplul-pull', 'pplul-legs', R, 'pplul-upper', 'pplul-lower', R],
    source: { name: `${STRENGTHLOG} · The Best PPLUL (Push Pull Legs Upper Lower) Split`, author: 'Andreas Abelsson', url: 'https://www.strengthlog.com/pplul-split/' },
  },
  {
    programId: 'arnold',
    name: '3 días: lunes, miércoles y viernes',
    explanation:
      'Versión de 3 días de JEFIT: cada entrenamiento una vez por semana, así que cada músculo ' +
      'se trabaja una sola vez (menos volumen que la de 6 días). Los ejercicios son los de JEFIT, ' +
      'distintos de los de StrengthLog.',
    week: ['arnold3-chestback', R, 'arnold3-shouldersarms', R, 'arnold3-legs', R, R],
    source: { name: `${JEFIT} · Arnold Split: 6-Day Workout Plan + 3 & 5-Day Versions`, author: 'Ying Lin', url: 'https://www.jefit.com/blog/arnold-split' },
  },
  {
    programId: 'bro',
    name: '4 días: pecho y hombros, espalda, pierna, brazos y abdomen',
    explanation:
      'Ejemplo de 4 días de Hevy: lunes pecho y hombros, martes espalda, jueves pierna y ' +
      'viernes brazos y abdomen. "Pendlay Row" quedó como Remo con barra.',
    week: ['bro4-chestshoulders', 'bro4-back', R, 'bro4-legs', 'bro4-armsabs', R, R],
    source: { name: `${HEVY} · 4 Day Workout Split - The Complete Guide`, author: 'Philip Stefanov', url: 'https://www.hevyapp.com/4-day-workout-split-complete-guide/' },
  },
  {
    programId: 'bro',
    name: '6 días: un grupo muscular por día',
    explanation:
      'Ejemplo de 6 días de Hevy, nivel avanzado, domingo libre. No incluidos por no estar en el ' +
      'catálogo: remo invertido, curl con disco y rodillo de muñeca. "Seated Overhead Press" ' +
      'quedó como Press militar.',
    week: ['bro6-chest', 'bro6-back', 'bro6-legs', 'bro6-shoulders', 'bro6-arms', 'bro6-calvesabs', R],
    source: { name: `${HEVY} · 6 Day Workout Split: Programming Options for Optimal Gains`, author: 'Philip Stefanov', url: 'https://www.hevyapp.com/6-day-split-workout-complete-guide/' },
  },
] as const satisfies readonly AssistantOption[];
