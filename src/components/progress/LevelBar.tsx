import { StyleSheet, Text, View } from 'react-native';

import { LEVEL_NAMES } from '@/domain/levels';
import { color, space } from '@/theme';

type Props = {
  /** Nivel alcanzado: 0 = Principiante … 4 = Élite. */
  level: number;
  /** Peso de cada nivel, ya en la unidad de pantalla. */
  thresholds: readonly string[];
};

/** Barra de 5 tramos (Principiante → Élite) con el peso que pide cada nivel. */
export function LevelBar({ level, thresholds }: Props) {
  return (
    <View style={styles.box} accessible accessibilityLabel={`Nivel ${LEVEL_NAMES[level]}`}>
      <View style={styles.bar}>
        {LEVEL_NAMES.map((name, i) => (
          <View
            key={name}
            style={[styles.step, i < level && styles.passed, i === level && styles.current]}
          />
        ))}
      </View>
      <View style={styles.bar}>
        {LEVEL_NAMES.map((name, i) => (
          <Text key={name} style={[styles.label, i === level && styles.labelOn]}>
            {name}
            {'\n'}
            {thresholds[i]}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.sm, marginTop: space.md },
  bar: { flexDirection: 'row', gap: space.xs },
  step: { flex: 1, height: 8, borderRadius: 4, backgroundColor: color.surface2 },
  passed: { backgroundColor: color.muscleSecondary },
  current: { backgroundColor: color.accent },
  label: { flex: 1, color: color.textMuted, fontSize: 10, textAlign: 'center', lineHeight: 14 },
  labelOn: { color: color.accent, fontWeight: '700' },
});
