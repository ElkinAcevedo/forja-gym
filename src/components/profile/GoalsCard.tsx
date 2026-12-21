import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import type { WeightUnit } from '@/domain/enums';
import type { GoalView } from '@/services/goals';
import { color, font, space } from '@/theme';

import { GOAL_KIND_LABEL, goalToDisplay, goalUnit } from './goalFormat';

type Props = {
  goals: readonly GoalView[];
  unit: WeightUnit;
  onDelete: (id: string) => void;
};

/** Metas con su barra de avance. Mantener pulsada una meta permite quitarla. */
export function GoalsCard({ goals, unit, onDelete }: Props) {
  const [deleting, setDeleting] = useState<GoalView | null>(null);

  if (goals.length === 0) {
    return (
      <Card>
        <Text style={styles.muted}>
          Aún no tienes metas. Toca «+ Nueva» para ponerte una: un peso, unas reps, un volumen o tu
          peso corporal.
        </Text>
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      {goals.map((goal) => {
        const show = (v: number) => goalToDisplay(goal.kind, v, unit);
        const title = goal.exercise
          ? `${goal.exercise.name} · ${GOAL_KIND_LABEL[goal.kind].toLowerCase()}`
          : GOAL_KIND_LABEL[goal.kind];
        return (
          <Pressable
            key={goal.id}
            style={styles.goal}
            onLongPress={() => setDeleting(goal)}
            accessibilityRole="button"
            accessibilityHint="Mantén pulsado o abre las acciones para quitar la meta"
            // VoiceOver no ofrece la pulsación larga: la acción aparece en su menú (y en TalkBack).
            accessibilityActions={[{ name: 'delete', label: 'Quitar meta' }]}
            onAccessibilityAction={() => setDeleting(goal)}>
            <View style={styles.top}>
              <Text style={styles.name} numberOfLines={2}>
                {title}
              </Text>
              <Text style={styles.muted}>
                <Text style={styles.strong}>{show(goal.current)}</Text> / {show(goal.targetValue)}{' '}
                {goalUnit(goal.kind, unit)}
              </Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${goal.percent}%` }]} />
            </View>
            <Text style={[styles.small, goal.percent === 100 && styles.done]}>
              {goal.percent === 100 ? '¡Meta conseguida!' : `${goal.percent}% completado`}
            </Text>
          </Pressable>
        );
      })}

      <ConfirmDialog
        visible={deleting !== null}
        title="¿Quitar esta meta?"
        confirmTitle="Quitar"
        onConfirm={() => {
          if (deleting) onDelete(deleting.id);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.lg },
  goal: { gap: 6 },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
  name: { flex: 1, color: color.text, fontSize: 14.5, fontWeight: '700' },
  muted: { color: color.textMuted, fontSize: font.caption, lineHeight: 18 },
  strong: { color: color.text, fontWeight: '700' },
  track: { height: 8, borderRadius: 4, backgroundColor: color.surface2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: color.accent },
  small: { color: color.textMuted, fontSize: font.tiny },
  done: { color: color.accent, fontWeight: '700' },
});
