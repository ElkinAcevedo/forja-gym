import { StyleSheet, Text, View } from 'react-native';

import { BodyMap } from '@/components/body/BodyMap';
import { Card } from '@/components/Card';
import { MUSCLES, type MuscleId } from '@/db/seed/muscles';
import { muscleLoads, type MuscleLevel } from '@/domain/muscles';
import type { FinishedWorkout } from '@/services/session';
import { color, font, space } from '@/theme';

const LEVEL_LABEL: Record<MuscleLevel, string> = { alta: 'Alta', media: 'Media', baja: 'Baja' };
const muscleName = (id: MuscleId) => MUSCLES.find((m) => m.id === id)?.name ?? id;

/** Cuánto pesa cada serie en el mapa de calor: 4 series efectivas = 1 "vez" (opacidad media). */
const SETS_PER_HEAT = 4;

/** Músculos trabajados hoy: mapa de calor, intensidad y los ejercicios de cada uno. */
export function MuscleWork({ exercises }: { exercises: FinishedWorkout['exercises'] }) {
  const loads = muscleLoads<MuscleId>(
    exercises.map(({ card, sets }) => ({
      name: card.name,
      primary: card.primary,
      secondary: card.secondary,
      sets: sets.length,
    })),
  );
  const heat = Object.fromEntries(loads.map((l) => [l.muscle, l.sets / SETS_PER_HEAT]));

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Músculos trabajados</Text>
      <View style={styles.bodies}>
        <BodyMap view="front" height={150} heat={heat} />
        <BodyMap view="back" height={150} heat={heat} />
      </View>
      {loads.map((load) => (
        <View key={load.muscle} style={styles.row}>
          <View style={styles.rowTop}>
            <Text style={styles.name}>{muscleName(load.muscle)}</Text>
            <Text style={[styles.level, load.level === 'alta' && styles.levelHigh]}>
              {LEVEL_LABEL[load.level]} · {load.sets} {load.sets === 1 ? 'serie' : 'series'}
            </Text>
          </View>
          <Text style={styles.muted}>
            {[...load.primaryIn, ...load.supportIn.map((n) => `${n} (apoyo)`)].join(' · ')}
          </Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.md },
  title: { color: color.text, fontWeight: '700' },
  bodies: { flexDirection: 'row', justifyContent: 'center', gap: space.lg },
  row: { gap: 2 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { color: color.text, fontWeight: '600' },
  level: { color: color.textMuted, fontSize: font.caption },
  levelHigh: { color: color.accent },
  muted: { color: color.textMuted, fontSize: font.caption },
});
