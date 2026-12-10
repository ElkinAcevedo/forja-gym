import { StyleSheet, Text, View } from 'react-native';

import { ACHIEVEMENT_SHAPES } from '@/components/icons/achievementIcons';
import { StrokeIcon } from '@/components/icons/StrokeIcon';
import type { AchievementIcon } from '@/domain/achievements';
import type { AchievementView } from '@/services/achievements';
import { color, font, radius, space } from '@/theme';

/** Insignias de los logros, cuatro por fila; las que faltan, apagadas. */
export function AchievementGrid({ achievements }: { achievements: readonly AchievementView[] }) {
  return (
    <View style={styles.grid}>
      {achievements.map((a) => {
        const unlocked = a.unlockedAt !== null;
        return (
          <View
            key={a.id}
            style={[styles.item, !unlocked && styles.locked]}
            accessible
            accessibilityLabel={`${a.name}: ${unlocked ? 'conseguido' : 'pendiente'}`}>
            <View style={[styles.badge, unlocked && styles.badgeOn]}>
              <StrokeIcon
                shapes={ACHIEVEMENT_SHAPES[a.icon as AchievementIcon] ?? ACHIEVEMENT_SHAPES.trophy}
                size={24}
                color={unlocked ? color.accent : color.textMuted}
              />
            </View>
            <Text style={styles.name} numberOfLines={2}>
              {a.name}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.md },
  item: { width: '25%', alignItems: 'center', gap: 6, paddingHorizontal: 2 },
  locked: { opacity: 0.45 },
  badge: {
    width: 52,
    height: 52,
    borderRadius: radius.small + 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.surface2,
    borderWidth: 1,
    borderColor: color.line,
  },
  badgeOn: { backgroundColor: color.heroBg, borderColor: color.heroBorder },
  name: { color: color.text, fontSize: font.tiny, textAlign: 'center' },
});
