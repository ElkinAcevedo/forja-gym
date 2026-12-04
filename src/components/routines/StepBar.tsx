import { StyleSheet, Text, View } from 'react-native';

import { color, font, space } from '@/theme';

type Props = { step: number; labels: readonly string[] };

/** Avance de un asistente: una barra por paso (las hechas en lima) y el nombre del actual. */
export function StepBar({ step, labels }: Props) {
  return (
    <View
      accessible
      accessibilityLabel={`Paso ${step} de ${labels.length}: ${labels[step - 1]}`}
      style={styles.wrap}>
      <View style={styles.bars}>
        {labels.map((label, i) => (
          <View key={label} style={[styles.bar, i < step && styles.barDone]} />
        ))}
      </View>
      <Text style={styles.text}>
        Paso {step} de {labels.length} · {labels[step - 1]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  bars: { flexDirection: 'row', gap: space.xs + 2 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: color.line },
  barDone: { backgroundColor: color.accent },
  text: { color: color.textMuted, fontSize: font.caption },
});
