import { StyleSheet, Text, View } from 'react-native';

import { WEEKDAY_LETTERS } from '@/domain/dates';
import type { AttendanceDay } from '@/services/stats';
import { color, font, space } from '@/theme';

const CELL_COLOR: Record<AttendanceDay['status'], string> = {
  rest: color.surface2,
  trained: 'rgba(200,241,53,.45)',
  record: color.accent,
  future: 'transparent',
};

const LEGEND: { status: AttendanceDay['status']; label: string }[] = [
  { status: 'rest', label: 'Sin entreno' },
  { status: 'trained', label: 'Entrenado' },
  { status: 'record', label: 'Con récord' },
];

/** Cuadrícula de asistencia: una columna por semana y una fila por día (lunes arriba). */
export function AttendanceGrid({ days }: { days: readonly AttendanceDay[] }) {
  const weeks = days.length / 7;
  const trained = days.filter((d) => d.status === 'trained' || d.status === 'record').length;

  return (
    <View
      style={styles.box}
      accessible
      accessibilityLabel={`${trained} días entrenados en ${weeks} semanas`}>
      <View style={styles.grid}>
        {WEEKDAY_LETTERS.map((letter, weekday) => (
          <View key={letter} style={styles.row}>
            <Text style={styles.letter}>{letter}</Text>
            {Array.from({ length: weeks }, (_, week) => (
              <View
                key={week}
                style={[
                  styles.cell,
                  { backgroundColor: CELL_COLOR[days[week * 7 + weekday].status] },
                ]}
              />
            ))}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        {LEGEND.map(({ status, label }) => (
          <View key={status} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: CELL_COLOR[status] }]} />
            <Text style={styles.legendText}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.md },
  grid: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  letter: { width: 12, color: color.textMuted, fontSize: 9 },
  cell: { flex: 1, aspectRatio: 1, borderRadius: 3 },
  legend: { flexDirection: 'row', gap: space.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 2 },
  legendText: { color: color.textMuted, fontSize: font.tiny },
});
