import { StyleSheet, Text, View } from 'react-native';

import { BodyMap, preferredView } from '@/components/body/BodyMap';
import type { MuscleId } from '@/db/seed/muscles';
import type { MuscleSet } from '@/domain/muscles';
import { color, font, radius } from '@/theme';

type Props = MuscleSet<MuscleId> & {
  /** Nombre del día, debajo de la miniatura. */
  label: string;
  size: number;
};

/** Miniatura de un día de entrenamiento: el mapa muscular de lo que trabaja y su nombre. */
export function DayMuscleThumb({ primary, secondary, label, size }: Props) {
  return (
    <View style={{ width: size }}>
      <View style={[styles.box, { width: size, height: size }]}>
        <BodyMap
          view={preferredView(primary)}
          height={size * 0.92}
          primary={primary}
          secondary={secondary}
        />
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.thumbBg,
    borderRadius: radius.small,
    borderWidth: 1,
    borderColor: color.heroBorder,
  },
  label: { color: color.textMuted, fontSize: font.tiny, textAlign: 'center', marginTop: 4 },
});
