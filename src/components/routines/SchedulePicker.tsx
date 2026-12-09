import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { WEEKDAY_LETTERS, WEEKDAY_NAMES } from '@/domain/dates';
import { color, font, radius, space } from '@/theme';

type Props = {
  /** Nombres de las sesiones, en orden. Su número es cuántos días hay que elegir. */
  sessions: readonly string[];
  /** Días elegidos (0 = lunes). */
  selected: readonly number[];
  onToggle: (weekday: number) => void;
};

/** Elegir en qué días de la semana se entrena y ver cómo queda la semana. */
export function SchedulePicker({ sessions, selected, onToggle }: Props) {
  const total = sessions.length;
  const full = selected.length === total;
  const ordered = [...selected].sort((a, b) => a - b);

  return (
    <View style={styles.wrap}>
      <View style={styles.days}>
        {WEEKDAY_NAMES.map((name, weekday) => {
          const on = selected.includes(weekday);
          return (
            <Pressable
              key={name}
              onPress={() => onToggle(weekday)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={name}
              style={({ pressed }) => [styles.day, on && styles.dayOn, pressed && styles.pressed]}>
              <Text style={[styles.letter, on && styles.onText]}>{WEEKDAY_LETTERS[weekday]}</Text>
              <Text style={[styles.short, on && styles.onText]}>{name.slice(0, 3)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.count, full && styles.countOk]}>
        {full
          ? `Listo: ${total} de ${total} días`
          : `${selected.length} de ${total} días. ${
              selected.length > total ? 'Quita alguno.' : `Elige ${total - selected.length} más.`
            }`}
      </Text>

      <Card style={styles.preview}>
        {WEEKDAY_NAMES.map((name, weekday) => {
          const index = ordered.indexOf(weekday);
          const session = full && index >= 0 ? sessions[index] : null;
          return (
            <View key={name} style={styles.row}>
              <Text style={styles.rowDay}>{name}</Text>
              <Text style={session ? styles.session : styles.rest}>
                {session ?? (selected.includes(weekday) ? 'Entrenas' : 'Descanso')}
              </Text>
            </View>
          );
        })}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  days: { flexDirection: 'row', gap: 6 },
  day: {
    flex: 1,
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.surface2,
  },
  dayOn: { backgroundColor: color.accent, borderColor: color.accent },
  pressed: { opacity: 0.8 },
  letter: { color: color.text, fontSize: font.value, fontWeight: '800' },
  short: { color: color.textMuted, fontSize: font.tiny },
  onText: { color: color.bg },
  count: { color: color.textMuted, fontSize: font.label },
  countOk: { color: color.accent, fontWeight: '700' },
  preview: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 28 },
  rowDay: { width: 96, color: color.textMuted, fontSize: font.label },
  session: { flex: 1, color: color.text, fontSize: font.body, fontWeight: '700' },
  rest: { flex: 1, color: color.textMuted, fontSize: font.label },
});
