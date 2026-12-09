import { asc, desc, eq, isNull } from 'drizzle-orm';

import * as schema from '@/db/schema';
import type { AppDatabase, IdGenerator } from '@/db/types';
import { parseDateKey, toDateKey } from '@/domain/dates';
import { LIMITS } from '@/domain/limits';
import { roundTo } from '@/domain/numbers';
import { TRAINING_GOALS, WEIGHT_INCREMENTS_KG, WEIGHT_UNITS } from '@/domain/enums';
import type { RepSchemeRule } from '@/domain/training';

export type Profile = typeof schema.userProfile.$inferSelect;

/** El perfil del usuario. Siempre existe: se crea en el primer arranque. */
export function getProfile(db: AppDatabase): Profile {
  const profile = db.select().from(schema.userProfile).get();
  if (!profile) throw new Error('No existe el perfil del usuario');
  return profile;
}

/** Reglas de series × reps del catálogo. */
export function getRepSchemes(db: AppDatabase): RepSchemeRule[] {
  return db.select().from(schema.repScheme).all();
}

/** Ajustes que el usuario puede cambiar desde Perfil. */
export type SettingsPatch = Partial<Pick<Profile, 'unit' | 'goal' | 'incrementKg' | 'autofill'>>;

const isOneOf = <T>(options: readonly T[], value: T) => options.includes(value);

/**
 * Guarda cambios de ajustes. Valida cada valor contra las opciones permitidas antes de
 * escribir: un valor inválido es un error de programación, no algo que deba guardarse.
 */
export function updateSettings(db: AppDatabase, patch: SettingsPatch, now: Date): Profile {
  const { unit, goal, incrementKg } = patch;
  if (unit !== undefined && !isOneOf(WEIGHT_UNITS, unit)) {
    throw new Error(`Unidad no válida: ${unit}`);
  }
  if (goal !== undefined && !isOneOf(TRAINING_GOALS, goal)) {
    throw new Error(`Objetivo no válido: ${goal}`);
  }
  if (incrementKg !== undefined && !isOneOf<number>(WEIGHT_INCREMENTS_KG, incrementKg)) {
    throw new Error(`Incremento no válido: ${incrementKg}`);
  }

  const profile = getProfile(db);
  db.update(schema.userProfile)
    .set({ ...patch, updatedAt: now.toISOString() })
    .where(eq(schema.userProfile.id, profile.id))
    .run();
  return getProfile(db);
}

/** Último peso corporal registrado, en kg; `null` si nunca se ha registrado. */
export function getLatestBodyWeightKg(db: AppDatabase): number | null {
  const { bodyWeight } = schema;
  const row = db
    .select({ kg: bodyWeight.kg })
    .from(bodyWeight)
    .where(isNull(bodyWeight.deletedAt))
    .orderBy(desc(bodyWeight.date))
    .get();
  return row?.kg ?? null;
}

/** Pesos corporales registrados, del más antiguo al más reciente. */
export function getBodyWeights(db: AppDatabase): { date: string; kg: number }[] {
  const { bodyWeight } = schema;
  return db
    .select({ date: bodyWeight.date, kg: bodyWeight.kg })
    .from(bodyWeight)
    .where(isNull(bodyWeight.deletedAt))
    .orderBy(asc(bodyWeight.date))
    .all();
}

/** Guarda el peso corporal de hoy; si ya había uno hoy, lo sustituye (uno por día). */
export function logBodyWeight(db: AppDatabase, kg: number, now: Date, newId: IdGenerator) {
  const { min, max, precision } = LIMITS.bodyWeightKg;
  const rounded = roundTo(kg, precision);
  if (!(rounded >= min && rounded <= max)) throw new Error(`Peso corporal fuera de rango: ${kg}`);

  const at = now.toISOString();
  db.insert(schema.bodyWeight)
    .values({ id: newId(), userId: getProfile(db).id, date: toDateKey(now), kg: rounded })
    .onConflictDoUpdate({
      target: [schema.bodyWeight.userId, schema.bodyWeight.date],
      // Si se había borrado, registrar de nuevo lo recupera.
      set: { kg: rounded, updatedAt: at, deletedAt: null },
    })
    .run();
}

export const DISPLAY_NAME_MAX = 30;

/** Datos personales que se editan desde "Editar perfil". `null` = sin dato. */
export type PersonalData = Pick<Profile, 'displayName' | 'heightCm' | 'birthDate'>;

/**
 * Guarda los datos personales. Valida aquí (la frontera con lo que escribe el usuario):
 * nombre no vacío, altura en rango y fecha de nacimiento real y pasada.
 */
export function updatePersonalData(db: AppDatabase, data: PersonalData, now: Date): Profile {
  const displayName = data.displayName.trim().replace(/\s+/g, ' ');
  if (displayName === '' || displayName.length > DISPLAY_NAME_MAX) {
    throw new Error('Nombre no válido');
  }
  const { heightCm, birthDate } = data;
  if (
    heightCm !== null &&
    !(
      Number.isInteger(heightCm) &&
      heightCm >= LIMITS.heightCm.min &&
      heightCm <= LIMITS.heightCm.max
    )
  ) {
    throw new Error(`Altura no válida: ${heightCm}`);
  }
  const birth = birthDate === null ? null : parseDateKey(birthDate);
  if (birthDate !== null && (birth === null || birth >= now)) {
    throw new Error(`Fecha de nacimiento no válida: ${birthDate}`);
  }

  const profile = getProfile(db);
  db.update(schema.userProfile)
    .set({ displayName, heightCm, birthDate, updatedAt: now.toISOString() })
    .where(eq(schema.userProfile.id, profile.id))
    .run();
  return getProfile(db);
}
