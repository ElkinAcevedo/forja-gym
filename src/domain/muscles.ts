/** Músculos que trabaja algo (un ejercicio, un día de rutina…), por papel. */
export type MuscleSet<Id extends string = string> = {
  primary: readonly Id[];
  secondary: readonly Id[];
};

/**
 * Músculos que trabaja un conjunto de ejercicios, p. ej. un día de rutina.
 * Un músculo es principal si lo es en algún ejercicio; secundario solo si no es principal
 * en ninguno (así el mapa no pinta como secundario lo que ya se trabaja a fondo).
 * Conserva el orden de aparición y no repite músculos.
 */
export function combineMuscles<Id extends string>(
  exercises: readonly MuscleSet<Id>[],
): MuscleSet<Id> {
  const primary = new Set(exercises.flatMap((e) => e.primary));
  const secondary = new Set(exercises.flatMap((e) => e.secondary).filter((m) => !primary.has(m)));
  return { primary: [...primary], secondary: [...secondary] };
}

export type MuscleLevel = 'alta' | 'media' | 'baja';

export type MuscleLoad<Id extends string = string> = {
  muscle: Id;
  /** Series efectivas: las de ejercicios donde es principal cuentan 1, donde es apoyo, 0.5. */
  sets: number;
  level: MuscleLevel;
  /** Ejercicios que lo trabajan como principal y como apoyo. */
  primaryIn: string[];
  supportIn: string[];
};

/** Series efectivas desde las que un músculo se considera de intensidad media / alta. */
const MEDIUM_FROM = 4;
const HIGH_FROM = 8;

export const levelOf = (sets: number): MuscleLevel =>
  sets >= HIGH_FROM ? 'alta' : sets >= MEDIUM_FROM ? 'media' : 'baja';

/** Qué músculos se trabajaron y con qué intensidad, del más al menos cargado. */
export function muscleLoads<Id extends string>(
  work: readonly (MuscleSet<Id> & { name: string; sets: number })[],
): MuscleLoad<Id>[] {
  const loads = new Map<Id, MuscleLoad<Id>>();
  const entry = (muscle: Id) => {
    let load = loads.get(muscle);
    if (!load)
      loads.set(muscle, (load = { muscle, sets: 0, level: 'baja', primaryIn: [], supportIn: [] }));
    return load;
  };
  for (const { name, primary, secondary, sets } of work) {
    for (const m of primary) {
      const load = entry(m);
      load.sets += sets;
      load.primaryIn.push(name);
    }
    for (const m of secondary.filter((m) => !primary.includes(m))) {
      const load = entry(m);
      load.sets += sets / 2;
      load.supportIn.push(name);
    }
  }
  return [...loads.values()]
    .map((l) => ({ ...l, level: levelOf(l.sets) }))
    .sort((a, b) => b.sets - a.sets);
}

/**
 * Cuántos días de la semana se trabaja cada grupo muscular (pecho, espalda…). Cuenta solo los
 * músculos principales de cada día y ordena de más a menos frecuente.
 */
export function weeklyFrequency<Id extends string>(
  days: readonly MuscleSet<Id>[],
  groupOf: (muscle: Id) => string,
): { group: string; times: number }[] {
  const times = new Map<string, number>();
  for (const day of days) {
    for (const group of new Set(day.primary.map(groupOf))) {
      times.set(group, (times.get(group) ?? 0) + 1);
    }
  }
  return [...times]
    .map(([group, count]) => ({ group, times: count }))
    .sort((a, b) => b.times - a.times);
}
