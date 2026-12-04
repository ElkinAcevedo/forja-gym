import { StyleSheet, Text, View } from 'react-native';

import { color, radius } from '@/theme';

type Props = { abbr: string; size?: number };

/** Insignia con las siglas de una rutina (PPL, U/L…): su "logo" dentro de la app. */
export function ProgramBadge({ abbr, size = 52 }: Props) {
  return (
    <View style={[styles.box, { width: size, height: size }]} accessibilityElementsHidden>
      <Text style={[styles.text, { fontSize: size * 0.3 }]} numberOfLines={1} adjustsFontSizeToFit>
        {abbr}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.accentSoft,
    borderRadius: radius.control,
    paddingHorizontal: 4,
  },
  text: { color: color.accent, fontWeight: '800', letterSpacing: -0.3 },
});
