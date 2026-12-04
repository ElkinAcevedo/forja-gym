import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import type { ProgramDetail } from '@/services/programs';
import { color, font, space } from '@/theme';

import { DayMuscleThumb } from './DayMuscleThumb';
import { ProgramBadge } from './ProgramBadge';

type Props = { program: ProgramDetail; onPress: () => void };

const THUMB = 48;

/** Tarjeta de una rutina popular: insignia, datos clave y los músculos de cada día. */
export function ProgramCard({ program, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ${program.name}`}
      style={({ pressed }) => pressed && styles.pressed}>
      <Card style={styles.card}>
        <View style={styles.top}>
          <ProgramBadge abbr={program.abbr} />
          <View style={styles.fill}>
            <Text style={styles.name}>{program.name}</Text>
            <Text style={styles.muted} numberOfLines={1}>
              {program.tag}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </View>

        <View style={styles.chips}>
          <Chip label={program.daysLabel} />
        </View>
        <Text style={styles.muted} numberOfLines={2}>
          {program.level}
        </Text>

        <View style={styles.days}>
          {program.days.map((day) => (
            <DayMuscleThumb key={day.name} {...day.muscles} label={day.name} size={THUMB} />
          ))}
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.85 },
  card: { gap: space.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  fill: { flex: 1, gap: 2 },
  name: { color: color.text, fontSize: font.heading, fontWeight: '800', letterSpacing: -0.3 },
  muted: { color: color.textMuted, fontSize: font.caption },
  chevron: { color: color.accent, fontSize: 28, lineHeight: 28 },
  chips: { flexDirection: 'row' },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm + 2, marginTop: space.xs },
});
