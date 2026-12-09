import { eq, isNull } from 'drizzle-orm';

import * as schema from '@/db/schema';
import { ACHIEVEMENTS } from '@/db/seed/achievements';
import type { AppDatabase } from '@/db/types';
import { isUnlocked, longestMonthRun, type AchievementStats } from '@/domain/achievements';
import { toDateKey } from '@/domain/dates';
import { setVolume } from '@/domain/progress';
import { computeStreak, type Streak } from '@/domain/streak';

import { getProfile } from './profile';
import { getProgressData } from './progress';
import { getActiveRoutine } from './routines';

/** Series vigentes con el día local en que se hicieron y el equipo del ejercicio. */
function loadSets(db: AppDatabase) {
  const { setLog, exercise } = schema;
  return db
    .select({
      sessionId: setLog.sessionId,
      exerciseId: setLog.exerciseId,
      weightKg: setLog.weightKg,
      reps: setLog.reps,
      isPr: setLog.isPr,
      completedAt: setLog.completedAt,
      equipmentId: exercise.equipmentId,
    })
    .from(setLog)
    .innerJoin(exercise, eq(exercise.id, setLog.exerciseId))
    .where(isNull(setLog.deletedAt))
    .all()
    .map((s) => ({ ...s, day: toDateKey(new Date(s.completedAt)) }));
}

/**
 * Racha según la rutina activa.
 * shortcut: usa los días de entreno de la rutina de HOY también para el pasado; si se cambia
 * de rutina, la racha antigua se recalcula con el nuevo horario. Guardar el historial de
 * horarios si eso molesta.
 */
export function getStreak(db: AppDatabase, now: Date): Streak {
  const days = getActiveRoutine(db)?.days ?? [];
  const trained = new Set(loadSets(db).map((s) => s.day));
  return computeStreak(
    trained,
    (weekday) => days.some((d) => d.weekday === weekday && d.name !== null),
    now,
  );
}

export function getAchievementStats(db: AppDatabase, now: Date): AchievementStats {
  const sets = loadSets(db);

  const volumeByDay = new Map<string, number>();
  const sessionsByMonth = new Map<string, Set<string>>();
  const bestWeightKg: Record<string, number> = {};
  for (const s of sets) {
    volumeByDay.set(
      s.day,
      (volumeByDay.get(s.day) ?? 0) + setVolume(s.weightKg, s.reps, s.equipmentId),
    );
    const month = s.day.slice(0, 7);
    sessionsByMonth.set(month, (sessionsByMonth.get(month) ?? new Set()).add(s.sessionId));
    if (s.weightKg !== null) {
      bestWeightKg[s.exerciseId] = Math.max(bestWeightKg[s.exerciseId] ?? 0, s.weightKg);
    }
  }
  const levels = getProgressData(db, now).exercises.flatMap((e) => e.level?.current.level ?? []);

  return {
    records: sets.filter((s) => s.isPr).length,
    bestStreak: getStreak(db, now).best,
    workouts: new Set(sets.map((s) => s.sessionId)).size,
    bestDayVolumeKg: Math.max(0, ...volumeByDay.values()),
    consecutiveMonths: longestMonthRun(
      new Map([...sessionsByMonth].map(([month, ids]) => [month, ids.size])),
    ),
    bestWeightKg,
    bestLevel: levels.length > 0 ? Math.max(...levels) : -1,
  };
}

/**
 * Guarda como desbloqueados los logros que ya se cumplen. Un logro conseguido no se pierde
 * aunque luego deje de cumplirse (p. ej. al borrar una serie). Devuelve los nuevos.
 */
export function unlockAchievements(db: AppDatabase, now: Date): string[] {
  const stats = getAchievementStats(db, now);
  const unlocked = new Set(
    db
      .select({ id: schema.userAchievement.achievementId })
      .from(schema.userAchievement)
      .all()
      .map((a) => a.id),
  );
  const fresh = db
    .select()
    .from(schema.achievement)
    .all()
    .filter((a) => !unlocked.has(a.id) && isUnlocked(a.rule, stats))
    .map((a) => a.id);
  if (fresh.length > 0) {
    const userId = getProfile(db).id;
    db.insert(schema.userAchievement)
      .values(
        fresh.map((achievementId) => ({ userId, achievementId, unlockedAt: now.toISOString() })),
      )
      .run();
  }
  return fresh;
}

export type AchievementView = {
  id: string;
  name: string;
  icon: string;
  unlockedAt: string | null;
};

const ORDER: string[] = ACHIEVEMENTS.map((a) => a.id);

/** Todos los logros del catálogo, en su orden, con la fecha en que se consiguieron. */
export function getAchievements(db: AppDatabase): AchievementView[] {
  const { achievement, userAchievement } = schema;
  return db
    .select({
      id: achievement.id,
      name: achievement.name,
      icon: achievement.icon,
      unlockedAt: userAchievement.unlockedAt,
    })
    .from(achievement)
    .leftJoin(userAchievement, eq(userAchievement.achievementId, achievement.id))
    .all()
    .sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
}
