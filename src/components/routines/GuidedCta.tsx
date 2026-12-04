import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { GradientCard } from '@/components/GradientCard';
import { StrokeIcon } from '@/components/icons/StrokeIcon';
import { color, font, radius, space } from '@/theme';

const SPARKS = [
  {
    kind: 'path',
    d: 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1',
  },
] as const;

const STEPS = ['Estilo', 'Días', 'Semana'];

/** Invitación a crear una rutina con el asistente: explica los 3 pasos y tiene su propio botón. */
export function GuidedCta({ onStart }: { onStart: () => void }) {
  return (
    <GradientCard glow={0.32} style={styles.card}>
      <View style={styles.top}>
        <View style={styles.icon}>
          <StrokeIcon shapes={SPARKS} size={26} color={color.bg} />
        </View>
        <View style={styles.fill}>
          <Text style={styles.overline}>ASISTENTE</Text>
          <Text style={styles.title}>Crea tu rutina en 3 pasos</Text>
        </View>
      </View>

      <Text style={styles.body}>
        Elige un estilo y los días que puedes entrenar. Te propongo semanas ya armadas, con la
        fuente de cada una.
      </Text>

      <View style={styles.steps}>
        {STEPS.map((step, i) => (
          <View key={step} style={styles.step}>
            <View style={styles.dot}>
              <Text style={styles.dotText}>{i + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>

      <Button title="Empezar" onPress={onStart} />
    </GradientCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  icon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
    backgroundColor: color.accent,
  },
  fill: { flex: 1, gap: 2 },
  overline: { color: color.accent, fontSize: font.tiny, fontWeight: '700', letterSpacing: 1.1 },
  title: { color: color.text, fontSize: font.heading, fontWeight: '800', letterSpacing: -0.3 },
  body: { color: color.textMuted, fontSize: font.label, lineHeight: 20 },
  steps: { flexDirection: 'row', gap: space.lg },
  step: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  dot: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: color.heroBorder,
  },
  dotText: { color: color.accent, fontSize: font.caption, fontWeight: '700' },
  stepText: { color: color.text, fontSize: font.label },
});
