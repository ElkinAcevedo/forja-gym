import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { GradientCard } from '@/components/GradientCard';
import type { ProgramDetail } from '@/services/programs';
import { color, font, radius, space } from '@/theme';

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
      <GradientCard style={styles.card}>
        <View style={styles.top}>
          <ProgramBadge abbr={program.abbr} />
          <View style={styles.fill}>
            <Text style={styles.name}>{program.name}</Text>
            <Text style={styles.muted} numberOfLines={1}>
              {program.tag}
            </Text>
          </View>
          <View style={styles.go}>
            <Text style={styles.chevron}>›</Text>
          </View>
        </View>

        <View style={styles.chips}>
          <Chip label={program.daysLabel} variant="primaryMuscle" />
        </View>
        <Text style={styles.muted} numberOfLines={2}>
          {program.level}
        </Text>

        <View style={styles.days}>
          {program.days.map((day) => (
            <DayMuscleThumb key={day.name} {...day.muscles} label={day.name} size={THUMB} />
          ))}
        </View>
      </GradientCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.85 },
  card: { gap: space.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  fill: { flex: 1, gap: 2 },
  name: { color: color.text, fontSize: font.heading + 1, fontWeight: '800', letterSpacing: -0.3 },
  muted: { color: color.textMuted, fontSize: font.caption },
  go: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: color.accent,
  },
  chevron: { color: color.bg, fontSize: 22, fontWeight: '800', lineHeight: 24 },
  chips: { flexDirection: 'row' },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm + 2, marginTop: space.xs },
});
