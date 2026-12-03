import type { ExerciseId } from './exercises';

/** Días tipo reutilizables por las rutinas populares y el asistente (mockup). */
// prettier-ignore
export const DAY_TEMPLATES = [
  { id: 'push', name: 'Push', focus: 'Empuje', exercises: ['banca', 'inclinado', 'militar', 'laterales', 'triceppolea'] },
  { id: 'pull', name: 'Pull', focus: 'Tirón', exercises: ['dominadas', 'remo', 'jalon', 'facepull', 'curl'] },
  { id: 'legs', name: 'Legs', focus: 'Pierna', exercises: ['sentadilla', 'rumano', 'prensa', 'femoral', 'gemelos'] },
  { id: 'upper', name: 'Upper', focus: 'Tren superior', exercises: ['banca', 'remo', 'militar', 'jalon', 'curl', 'triceppolea'] },
  { id: 'lower', name: 'Lower', focus: 'Tren inferior', exercises: ['sentadilla', 'rumano', 'extension', 'femoral', 'gemelos', 'crunch'] },
  { id: 'full', name: 'Full Body', focus: 'Cuerpo completo', exercises: ['sentadilla', 'banca', 'remo', 'militar', 'rumano', 'crunch'] },
  { id: 'chestback', name: 'Pecho + Espalda', focus: 'Pecho y espalda', exercises: ['banca', 'dominadas', 'inclinado', 'remo', 'peckdeck'] },
  { id: 'armsh', name: 'Hombro + Brazo', focus: 'Hombros y brazos', exercises: ['militar', 'laterales', 'curl', 'triceppolea', 'martillo'] },
  { id: 'chest', name: 'Pecho', focus: 'Pecho', exercises: ['banca', 'inclinado', 'peckdeck', 'fondos'] },
  { id: 'back', name: 'Espalda', focus: 'Espalda', exercises: ['dominadas', 'remo', 'jalon', 'facepull'] },
  { id: 'shoulders', name: 'Hombros', focus: 'Hombros', exercises: ['militar', 'laterales', 'facepull', 'crunch'] },
  { id: 'arms', name: 'Brazos', focus: 'Brazos', exercises: ['curl', 'martillo', 'triceppolea', 'fondos'] },
  // Días de las rutinas populares: cada uno sigue la fuente de su programa (ver `PROGRAMS`).
  // Hevy · "Push Pull Legs Routine: 3, 4, 5 & 6-Day PPL Splits" (plan de 3 días)
  { id: 'ppl-push', name: 'Push', focus: 'Empuje', exercises: ['banca', 'inclinado', 'hombromancuernas', 'cruces', 'laterales', 'tricepscuerda'] },
  { id: 'ppl-pull', name: 'Pull', focus: 'Tirón', exercises: ['remo', 'jalon', 'remocerrado', 'encogimientos', 'curl', 'facepull'] },
  { id: 'ppl-legs', name: 'Legs', focus: 'Pierna', exercises: ['sentadilla', 'rumanomancuernas', 'extension', 'femoralsentado', 'gemelossentado', 'crunch'] },
  // StrengthLog · "Upper/Lower Body Split Program, 4x/Week" (incluye los ejercicios opcionales)
  { id: 'ul-upper1', name: 'Upper 1', focus: 'Tren superior', exercises: ['banca', 'dominadas', 'inclinado', 'remo', 'triceppolea', 'curl'] },
  { id: 'ul-lower1', name: 'Lower 1', focus: 'Tren inferior', exercises: ['sentadilla', 'rumano', 'extension', 'elevpiernas'] },
  { id: 'ul-upper2', name: 'Upper 2', focus: 'Tren superior', exercises: ['militar', 'dominadas', 'bancacerrado', 'remomancuerna', 'triceppolea', 'curl'] },
  { id: 'ul-lower2', name: 'Lower 2', focus: 'Tren inferior', exercises: ['pesomuerto', 'sentadillafrontal', 'femoral', 'rueda'] },
  // StrengthLog · "Minimalistic Routine, 3 Days/Week"
  { id: 'fb-1', name: 'Día 1', focus: 'Cuerpo completo', exercises: ['pesomuerto', 'militar'] },
  { id: 'fb-2', name: 'Día 2', focus: 'Cuerpo completo', exercises: ['banca', 'remo'] },
  { id: 'fb-3', name: 'Día 3', focus: 'Cuerpo completo', exercises: ['sentadilla', 'dominadas'] },
  // StrengthLog · "Arnold Split: Old-School Training, Timeless Results"
  { id: 'arnold-chestback', name: 'Pecho y espalda', focus: 'Pecho y espalda', exercises: ['banca', 'inclinadobarra', 'pullovermancuerna', 'dominadas', 'remo', 'pesomuerto', 'elevpiernas'] },
  { id: 'arnold-shouldersarms', name: 'Hombros y brazos', focus: 'Hombros y brazos', exercises: ['militar', 'laterales', 'pushpress', 'curl', 'curlmancuernas', 'bancacerrado', 'pressfrances', 'curlmuneca', 'curlmunecainvertido', 'crunchsuelo'] },
  { id: 'arnold-legs', name: 'Pierna', focus: 'Pierna y gemelos', exercises: ['sentadilla', 'zancadasbarra', 'femoral', 'gemelos', 'rumano', 'buenosdias', 'elevpiernas'] },
  // Hevy · "5 Day Bro Split for Natural Bodybuilding"
  { id: 'bro-chest', name: 'Pecho', focus: 'Pecho', exercises: ['banca', 'inclinado', 'crucesbaja'] },
  { id: 'bro-back', name: 'Espalda', focus: 'Espalda', exercises: ['rackpull', 'dominadas', 'remomancuerna', 'remocerrado'] },
  { id: 'bro-shoulders', name: 'Hombros y trapecio', focus: 'Hombros y trapecio', exercises: ['pushpress', 'hombromancuernas', 'encogimientosbarra', 'lateralespolea', 'facepull'] },
  { id: 'bro-legs', name: 'Pierna y abdomen', focus: 'Pierna y abdomen', exercises: ['sentadilla', 'gluteham', 'hack', 'femoral', 'extension', 'gemelos', 'elevpiernas'] },
  { id: 'bro-arms', name: 'Bíceps, tríceps y antebrazos', focus: 'Brazos', exercises: ['curlbarraz', 'bancacerrado', 'martillo', 'tricepscuerda', 'predicadorbarra', 'tricepscabeza'] },
] as const satisfies readonly { id: string; name: string; focus: string; exercises: readonly ExerciseId[] }[];

export type DayTemplateId = (typeof DAY_TEMPLATES)[number]['id'];

/** De dónde sale una rutina: nada de lo que hay aquí se inventó, todo sigue a su fuente. */
export type ProgramSource = { name: string; author: string; url: string };

/**
 * Rutinas populares. Cada una copia los días, ejercicios y consejos de UNA fuente publicada;
 * `description`, `level` y `tips` resumen lo que esa fuente dice (en nuestras palabras).
 * `notes` aclara lo que no se pudo copiar tal cual (ejercicios que no están en el catálogo
 * o equivalencias). Para añadir una rutina hace falta una fuente real, no una idea propia.
 */
export const PROGRAMS = [
  {
    id: 'ppl',
    name: 'Push / Pull / Legs',
    abbr: 'PPL',
    tag: 'Push · Pull · Legs',
    level: 'Intermedio',
    daysLabel: '3 días (la guía también explica 4, 5 y 6)',
    plan: ['ppl-push', 'ppl-pull', 'ppl-legs'],
    description:
      'Divide el entrenamiento en tres sesiones: empuje (pecho, hombro, tríceps), tirón ' +
      '(espalda, bíceps) y pierna, para que cada grupo se entrene junto y luego descanse.',
    tips:
      'La guía propone lunes Push, miércoles Pull y viernes Legs, o martes, jueves y sábado: ' +
      'siempre un día de descanso entre sesiones. Con 6 días se repite todo dos veces por ' +
      'semana, pero el volumen es alto y cuesta recuperarse.',
    notes: '',
    source: {
      name: 'Hevy · Push Pull Legs Routine: 3, 4, 5 & 6-Day PPL Splits',
      author: 'Guillem Ros',
      url: 'https://www.hevyapp.com/push-pull-legs-ultimate-guide/',
    },
  },
  {
    id: 'ul',
    name: 'Upper / Lower',
    abbr: 'U/L',
    tag: 'Upper · Lower · Upper · Lower',
    level: 'La fuente no indica nivel',
    daysLabel: '4 días',
    plan: ['ul-upper1', 'ul-lower1', 'ul-upper2', 'ul-lower2'],
    description:
      'Alterna dos sesiones de tren superior y dos de inferior en la semana: practicas los ' +
      'levantamientos, trabajas todos los grupos grandes y los estimulas a menudo dejando ' +
      'tiempo para recuperar.',
    tips:
      'Cuando consigas las repeticiones objetivo de un ejercicio, sube el peso (por ejemplo ' +
      '+2.5 kg en los de 5×5). Los ejercicios opcionales de la fuente están incluidos.',
    notes:
      '"Pull-Up/Lat Pulldown" → Dominadas; "Close-Grip Bench Press/Bar Dip" → Press de banca ' +
      'agarre cerrado; "Leg Extensions o Bulgarian Split Squats" → Extensión de cuádriceps.',
    source: {
      name: 'StrengthLog · Upper/Lower Body Split Program, 4x/Week',
      author: 'Daniel Richter',
      url: 'https://www.strengthlog.com/strengthlogs-upper-lower-program-4-days-week/',
    },
  },
  {
    id: 'fb',
    name: 'Full Body',
    abbr: 'FB',
    tag: '3 sesiones cortas',
    level: 'Intermedio con poco tiempo, o para retomar tras una pausa',
    daysLabel: '3 días',
    plan: ['fb-1', 'fb-2', 'fb-3'],
    description:
      'Tres entrenamientos cortos por semana de dos ejercicios compuestos cada uno, y el ' +
      'resto de la semana libre. Es una rutina minimalista: con los años hará falta más volumen.',
    tips:
      'Cada ejercicio: una serie pesada de 3–5 repeticiones al fallo y luego cuatro series más ' +
      'ligeras de 10. Deja al menos un día de descanso entre sesiones (lunes, miércoles y ' +
      'viernes, o martes, jueves y sábado). Si no haces 3 dominadas, usa jalón al pecho.',
    notes: 'Dominadas con lastre → Dominadas (puedes poner el lastre en el peso).',
    source: {
      name: 'StrengthLog · Minimalistic Routine, 3 Days/Week',
      author: 'Daniel Richter',
      url: 'https://www.strengthlog.com/strengthlogs-minimalistic-routine-3-days-week/',
    },
  },
  {
    id: 'arnold',
    name: 'Arnold Split',
    abbr: 'AS',
    tag: 'Pecho y espalda · Hombros y brazos · Pierna',
    level: 'Avanzado: "no es una rutina para principiantes"',
    daysLabel: '6 días',
    plan: ['arnold-chestback', 'arnold-shouldersarms', 'arnold-legs'],
    description:
      'Rutina de culturismo de alto volumen y alta frecuencia, tomada del libro de Arnold ' +
      'Schwarzenegger: pecho y espalda un día, hombros y brazos el siguiente, luego pierna, y ' +
      'se repite todo dos veces por semana.',
    tips:
      'Lunes a sábado y domingo libre; si no recuperas bien, añade un descanso entre los dos ' +
      'bloques. Se suele seguir de 8 a 16 semanas. Los hombros delanteros y los tríceps se ' +
      'cargan dos días seguidos, y los abdominales se entrenan en cada sesión.',
    notes:
      '"Stiff-Legged Deadlift" → Peso muerto rumano (lo más cercano del catálogo). ' +
      'Series: 8–12 repeticiones salvo lo indicado en la fuente.',
    source: {
      name: 'StrengthLog · Arnold Split: Old-School Training, Timeless Results',
      author: 'Andreas Abelsson',
      url: 'https://www.strengthlog.com/?p=34650',
    },
  },
  {
    id: 'bro',
    name: 'Bro Split',
    abbr: 'BRO',
    tag: 'Un grupo muscular por día',
    level: 'La fuente lo recomienda también para principiantes, con menos series al empezar',
    daysLabel: '5 días',
    plan: ['bro-chest', 'bro-back', 'bro-shoulders', 'bro-legs', 'bro-arms'],
    description:
      'Cada grupo muscular se entrena una vez por semana: lunes pecho, martes espalda, ' +
      'miércoles hombros y trapecio, jueves pierna y abdomen, viernes bíceps, tríceps y ' +
      'antebrazos. Sábado y domingo libres.',
    tips: 'Si empiezas con una bro split, haz menos series al principio para ver cómo recuperas.',
    notes:
      'No incluidos por no estar en el catálogo: flexiones pliométricas (pecho) y pellizcos ' +
      'de disco (antebrazos). "Hanging knee raises" → Elevación de piernas colgado.',
    source: {
      name: 'Hevy · 5 Day Bro Split for Natural Bodybuilding',
      author: 'Guillem Ros',
      url: 'https://www.hevyapp.com/bro-split-workout-program-guide/',
    },
  },
] as const satisfies readonly {
  id: string;
  name: string;
  abbr: string;
  tag: string;
  level: string;
  daysLabel: string;
  plan: readonly DayTemplateId[];
  description: string;
  tips: string;
  notes: string;
  source: ProgramSource;
}[];

export type ProgramId = (typeof PROGRAMS)[number]['id'];
