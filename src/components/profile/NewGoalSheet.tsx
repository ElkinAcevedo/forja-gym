import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { ExerciseThumb } from '@/components/ExerciseThumb';
import { Sheet } from '@/components/Sheet';
import { Stepper } from '@/components/Stepper';
import type { GoalKind, WeightUnit } from '@/domain/enums';
import { GOAL_KINDS } from '@/domain/enums';
import { BODY_WEIGHT_PRECISION, incrementFor, MAX_WEIGHT, WEIGHT_PRECISION } from '@/domain/units';
import { roundTo } from '@/domain/numbers';
import type { ExerciseCard } from '@/services/catalog';
import type { NewGoal } from '@/services/goals';
import { color, font, space } from '@/theme';

import {
  GOAL_KIND_HINT,
  GOAL_KIND_LABEL,
  goalFromDisplay,
  goalToDisplay,
  goalUnit,
} from './goalFormat';

type Props = {
  /** Ejercicios con peso ya entrenados: una meta parte de lo que haces hoy. */
  exercises: readonly ExerciseCard[];
  unit: WeightUnit;
  incrementKg: number;
  /** Valor actual (kg o reps) de lo que mediría la meta. */
  currentOf: (kind: GoalKind, exerciseId: string | null) => number;
  onSave: (goal: NewGoal) => void;
  onClose: () => void;
};

/** Paso del control y precisión de cada tipo, en la unidad de pantalla. */
function stepOf(kind: GoalKind, unit: WeightUnit, incrementKg: number) {
  if (kind === 'reps') return { step: 1, precision: 1, max: 100 };
  if (kind === 'volume') return { step: 50, precision: 1, max: 100000 };
  if (kind === 'body_weight') return { step: 0.5, precision: BODY_WEIGHT_PRECISION, max: 660 };
  return {
    step: incrementFor(incrementKg, unit),
    precision: WEIGHT_PRECISION,
    max: MAX_WEIGHT[unit],
  };
}

/** "Nueva meta": qué medir, de qué ejercicio y hasta dónde. */
export function NewGoalSheet({ exercises, unit, incrementKg, currentOf, onSave, onClose }: Props) {
  const kinds = exercises.length > 0 ? GOAL_KINDS : (['body_weight'] as const);
  const [kind, setKind] = useState<GoalKind>(kinds[0]);
  const [exerciseId, setExerciseId] = useState<string | null>(exercises[0]?.id ?? null);

  const { step, precision, max } = stepOf(kind, unit, incrementKg);
  const forExercise = kind === 'body_weight' ? null : exerciseId;
  const current = goalToDisplay(kind, currentOf(kind, forExercise), unit);
  // El objetivo propuesto: un paso por encima de lo actual. Se recalcula al cambiar de meta.
  const [target, setTarget] = useState<{ key: string; value: number } | null>(null);
  const key = `${kind}:${forExercise}`;
  const value = target?.key === key ? target.value : roundTo(current + step, precision);
  const noBodyWeight = kind === 'body_weight' && current === 0;

  const save = () =>
    onSave({ kind, exerciseId: forExercise, targetValue: goalFromDisplay(kind, value, unit) });

  return (
    <Sheet visible title="Nueva meta" onClose={onClose}>
      <View style={styles.form}>
        <View style={styles.chips}>
          {kinds.map((k) => (
            <Chip
              key={k}
              label={GOAL_KIND_LABEL[k]}
              variant={k === kind ? 'selected' : 'default'}
              onPress={() => setKind(k)}
            />
          ))}
        </View>
        <Text style={styles.muted}>{GOAL_KIND_HINT[kind]}</Text>

        {kind !== 'body_weight' && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.picker}>
            {exercises.map((e) => (
              <Pressable
                key={e.id}
                style={styles.pickerItem}
                accessibilityRole="button"
                accessibilityState={{ selected: e.id === exerciseId }}
                onPress={() => setExerciseId(e.id)}>
                <ExerciseThumb
                  primary={e.primary}
                  secondary={e.secondary}
                  equipment={e.equipmentId}
                  size={60}
                  active={e.id === exerciseId}
                />
                <Text style={styles.pickerName} numberOfLines={2}>
                  {e.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <Text style={styles.muted}>
          {noBodyWeight ? (
            'Registra antes tu peso de hoy en Datos corporales.'
          ) : (
            <>
              Ahora:{' '}
              <Text style={styles.strong}>
                {current} {goalUnit(kind, unit)}
              </Text>
            </>
          )}
        </Text>
        <Stepper
          label="Objetivo"
          value={value}
          onChange={(v) => setTarget({ key, value: v })}
          step={step}
          precision={precision}
          min={0}
          max={max}
          unit={goalUnit(kind, unit)}
        />
        <View style={styles.save}>
          <Button
            title="Guardar meta"
            onPress={save}
            disabled={noBodyWeight || value === current || value <= 0}
          />
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  muted: { color: color.textMuted, fontSize: font.caption },
  strong: { color: color.text, fontWeight: '700' },
  picker: { gap: space.sm },
  pickerItem: { width: 68, gap: 4, alignItems: 'center' },
  pickerName: { color: color.textMuted, fontSize: font.tiny, textAlign: 'center' },
  save: { marginTop: space.sm },
});
