import { useId, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { color, radius, space } from '@/theme';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Cuánto lima entra desde la esquina superior (0 a 1). Por defecto, un brillo suave. */
  glow?: number;
};

/**
 * Tarjeta con un degradado lima que nace en la esquina superior izquierda y se apaga hacia
 * el centro, como la tarjeta destacada del mockup: da luz sin competir con el contenido.
 */
export function GradientCard({ children, style, glow = 0.22 }: Props) {
  // Los ids de SVG no admiten los ":" que genera useId.
  const id = `glow${useId().replace(/\W/g, '')}`;
  return (
    <View style={[styles.card, style]}>
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0.9" y2="0.9">
            <Stop offset="0" stopColor={color.accent} stopOpacity={glow} />
            <Stop offset="0.65" stopColor={color.accent} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: color.surface1,
    borderColor: color.heroBorder,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: space.lg,
    overflow: 'hidden',
  },
});
