import { asc, eq } from 'drizzle-orm';

import * as schema from '@/db/schema';
import type { AppDatabase } from '@/db/types';
import { combineMuscles } from '@/domain/muscles';

import { getExerciseCards } from './catalog';
import type { RoutineDayDetail } from './routines';

/** Rutina popular tal como se lista: lo justo para la tarjeta. */
export type ProgramSummary = {
  id: string;
  name: string;
  abbr: string;
  tag: string;
  level: string;
  daysLabel: string;
};

/** Rutina popular completa: sus días con ejercicios y músculos, y la fuente de la que sale. */
export type ProgramDetail = ProgramSummary & {
  description: string;
  tips: string;
  notes: string;
  source: { name: string; author: string; url: string };
  days: (Omit<RoutineDayDetail, 'id' | 'weekday' | 'name'> & { name: string })[];
};

/** Todas las rutinas populares, en el orden del catálogo. */
export function listPrograms(db: AppDatabase): ProgramSummary[] {
  const { programTemplate: p } = schema;
  return db
    .select({
      id: p.id,
      name: p.name,
      abbr: p.abbr,
      tag: p.tag,
      level: p.level,
      daysLabel: p.daysLabel,
    })
    .from(p)
    .all();
}

export function getProgram(db: AppDatabase, programId: string): ProgramDetail | null {
  const { programTemplate: p, programTemplateDay, dayTemplate, dayTemplateExercise } = schema;
  const program = db.select().from(p).where(eq(p.id, programId)).get();
  if (!program) return null;

  const days = db
    .select({ id: dayTemplate.id, name: dayTemplate.name })
    .from(programTemplateDay)
    .innerJoin(dayTemplate, eq(dayTemplate.id, programTemplateDay.dayTemplateId))
    .where(eq(programTemplateDay.programId, programId))
    .orderBy(asc(programTemplateDay.position))
    .all();

  return {
    id: program.id,
    name: program.name,
    abbr: program.abbr,
    tag: program.tag,
    level: program.level,
    daysLabel: program.daysLabel,
    description: program.description,
    tips: program.tips,
    notes: program.notes,
    source: { name: program.sourceName, author: program.sourceAuthor, url: program.sourceUrl },
    days: days.map((day) => {
      const exerciseIds = db
        .select({ exerciseId: dayTemplateExercise.exerciseId })
        .from(dayTemplateExercise)
        .where(eq(dayTemplateExercise.dayTemplateId, day.id))
        .orderBy(asc(dayTemplateExercise.position))
        .all()
        .map((row) => row.exerciseId);
      const exercises = getExerciseCards(db, exerciseIds);
      return {
        name: day.name,
        exerciseIds,
        exercises,
        muscles: combineMuscles(exercises),
      };
    }),
  };
}

/** Todas las rutinas populares completas, para pantallas que las muestran con sus días. */
export function listProgramDetails(db: AppDatabase): ProgramDetail[] {
  return listPrograms(db).flatMap((p) => getProgram(db, p.id) ?? []);
}
