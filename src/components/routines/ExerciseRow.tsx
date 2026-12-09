import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ExerciseThumb } from '@/components/ExerciseThumb';
import { EQUIPMENT } from '@/db/seed/equipment';
import { MUSCLES } from '@/db/seed/muscles';
import type { ExerciseCard } from '@/services/catalog';
import { color, font, space } from '@/theme';

type Props = {
  exercise: ExerciseCard;
  /** Algo a la derecha, p. ej. el botón de quitar. */
  trailing?: ReactNode;
};

/** "Equipo · músculo principal", p. ej. "Barra · Pecho". */
export function exerciseSubtitle(card: ExerciseCard): string {
  const equipment = EQUIPMENT.find((e) => e.id === card.equipmentId)?.name ?? card.equipmentId;
  const muscle = MUSCLES.find((m) => m.id === card.primary[0])?.name;
  return muscle ? `${equipment} · ${muscle}` : equipment;
}

/** Fila de un ejercicio: miniatura, nombre y su equipo y músculo. */
export function ExerciseRow({ exercise, trailing }: Props) {
  return (
    <View style={styles.row}>
      <ExerciseThumb
        primary={exercise.primary}
        secondary={exercise.secondary}
        equipment={exercise.equipmentId}
        size={52}
      />
      <View style={styles.fill}>
        <Text style={styles.name}>{exercise.name}</Text>
        <Text style={styles.muted}>{exerciseSubtitle(exercise)}</Text>
      </View>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  fill: { flex: 1, gap: 2 },
  name: { color: color.text, fontSize: font.body, fontWeight: '700' },
  muted: { color: color.textMuted, fontSize: font.caption },
});
