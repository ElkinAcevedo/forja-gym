import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { WeightUnit } from '@/domain/enums';
import { formatClock, formatSet } from '@/domain/format';
import { formatVolume, isWeightPerDumbbell } from '@/domain/units';
import type { FinishedWorkout } from '@/services/session';
import { color, font, space } from '@/theme';

import { Button } from '../Button';
import { Card } from '../Card';
import { ExerciseThumb } from '../ExerciseThumb';
import { StatTile } from '../StatTile';

type Props = {
  workout: FinishedWorkout;
  unit: WeightUnit;
  /** Empezar otra sesión el mismo día. */
  onTrainAgain: () => void;
};

/** Resumen del entrenamiento de hoy, una vez terminado: así no se vuelve a cargar el mismo día. */
export function WorkoutDone({ workout, unit, onTrainAgain }: Props) {
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <Text style={styles.muted}>Hoy · {workout.dayName ?? 'Libre'}</Text>
          <Text style={styles.title}>Entrenamiento hecho 💪</Text>
        </View>

        <View style={styles.stats}>
          <StatTile label="Duración" value={formatClock(workout.durationS)} compact />
          <StatTile label="Series" value={String(workout.setCount)} compact />
          <StatTile label="Volumen" value={formatVolume(workout.volumeKg, unit)} compact />
          <StatTile
            label="Récords"
            value={workout.records > 0 ? `+${workout.records}` : '0'}
            highlight={workout.records > 0}
            compact
          />
        </View>

        <Card style={styles.list}>
          {workout.exercises.map(({ card, sets }) => (
            <View key={card.id} style={styles.row}>
              <ExerciseThumb
                primary={card.primary}
                secondary={card.secondary}
                equipment={card.equipmentId}
                size={58}
              />
              <View style={styles.fill}>
                <Text style={styles.name}>{card.name}</Text>
                <Text style={styles.muted}>
                  {sets
                    .map((s) => formatSet(s, unit, isWeightPerDumbbell(card.equipmentId)))
                    .join(' · ')}
                </Text>
              </View>
            </View>
          ))}
        </Card>

        <Button title="Entrenar otra vez" variant="secondary" onPress={onTrainAgain} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.screen, gap: space.md, paddingBottom: space.screen * 2 },
  title: { color: color.text, fontSize: font.title, fontWeight: '800', letterSpacing: -0.5 },
  muted: { color: color.textMuted, fontSize: font.caption },
  stats: { flexDirection: 'row', gap: space.sm },
  list: { gap: space.md },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  fill: { flex: 1, gap: 2 },
  name: { color: color.text, fontWeight: '700' },
});
