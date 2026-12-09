import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { ACHIEVEMENT_SHAPES } from '@/components/icons/achievementIcons';
import { StrokeIcon } from '@/components/icons/StrokeIcon';
import { STREAK_RESTORES, type Streak } from '@/domain/streak';
import { color, font, space } from '@/theme';

/** Racha actual, la mejor y las recuperaciones que quedan este periodo de 2 meses. */
export function StreakCard({ streak }: { streak: Streak }) {
  return (
    <Card style={styles.card}>
      <StrokeIcon
        shapes={ACHIEVEMENT_SHAPES.flame}
        size={34}
        color={streak.current > 0 ? color.accent : color.textMuted}
      />
      <View style={styles.fill}>
        <Text style={styles.value}>
          {streak.current} {streak.current === 1 ? 'día' : 'días'} de racha
        </Text>
        <Text style={styles.muted}>
          Mejor: {streak.best} · Recuperaciones: {streak.restoresLeft} de {STREAK_RESTORES}
        </Text>
        <Text style={styles.muted}>
          Los descansos de tu rutina no la rompen. Saltarte un día de entreno gasta una
          recuperación; se renuevan cada 2 meses.
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  fill: { flex: 1, gap: 2 },
  value: { color: color.text, fontSize: font.heading, fontWeight: '800' },
  muted: { color: color.textMuted, fontSize: font.caption, lineHeight: 18 },
});
