import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { CreateExerciseSheet } from '@/components/CreateExerciseSheet';
import { ExercisePicker } from '@/components/ExercisePicker';
import { ExerciseThumb } from '@/components/ExerciseThumb';
import { Toast } from '@/components/Toast';
import { ExerciseSummary } from '@/components/workout/ExerciseSummary';
import { RestBar } from '@/components/workout/RestBar';
import { SetRow } from '@/components/workout/SetRow';
import { WorkoutDone } from '@/components/workout/WorkoutDone';
import { db } from '@/db/client';
import { newId } from '@/db/ids';
import { formatClock } from '@/domain/format';
import { formatWeight, incrementFor, isWeightPerDumbbell } from '@/domain/units';
import { fieldsFor, isExerciseDone } from '@/domain/workout';
import { useNow } from '@/hooks/useNow';
import { useToast } from '@/hooks/useToast';
import { useWorkout } from '@/hooks/useWorkout';
import { createExercise, exerciseNameTaken, getExerciseCards } from '@/services/catalog';
import type { WorkoutPlan } from '@/services/session';
import { color, font, space } from '@/theme';

/** Cómo se cuenta el peso según el equipo (ver `isWeightPerDumbbell`). */
const WEIGHT_HINT: Partial<Record<string, string>> = {
  mancuernas: 'Peso de una mancuerna',
  barra: 'Peso total, con la barra',
  corporal: 'Lastre extra (opcional): déjalo en 0 si no usas peso',
};

const THUMB_SIZE = 74;

/**
 * Tiempo de entrenamiento. Va aparte porque cambia cada segundo: así solo se redibuja este
 * chip y no la pantalla entera (con el selector abierto, eso eran decenas de miniaturas).
 */
function SessionClock({ startedAt }: { startedAt: string | null }) {
  const now = useNow(startedAt !== null);
  const elapsed = startedAt ? (now - new Date(startedAt).getTime()) / 1000 : 0;
  return <Chip label={`● ${formatClock(elapsed)}`} />;
}

/** Registro rápido: series precargadas, + / − y ✓ que guarda la serie y arranca el descanso. */
export default function TrainScreen() {
  const [chosenDayId, setChosenDayId] = useState<string>();
  const workout = useWorkout(chosenDayId);
  const toast = useToast();
  const { state } = workout;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  // Tras terminar se ve el resumen de hoy; "Entrenar otra vez" vuelve al registro.
  const [trainAgain, setTrainAgain] = useState(false);
  // Se lee una vez y se vuelve a leer solo al crear un ejercicio propio.
  const [catalog, setCatalog] = useState(() => getExerciseCards(db));

  if (!state) return null;
  const { plan, drafts, currentId } = state;

  if (plan.finished && !trainAgain) {
    return (
      <WorkoutDone
        workout={plan.finished}
        unit={plan.settings.unit}
        onTrainAgain={() => setTrainAgain(true)}
        onAdjustRoutine={workout.adjustRoutine}
      />
    );
  }

  const picker = (
    <ExercisePicker
      visible={pickerOpen}
      exercises={catalog}
      onClose={() => setPickerOpen(false)}
      onPick={(exercise) => {
        setPickerOpen(false);
        workout.addExercise(exercise.id);
      }}
      onCreate={() => {
        setPickerOpen(false);
        setCreateOpen(true);
      }}
    />
  );
  const createSheet = (
    <CreateExerciseSheet
      visible={createOpen}
      isNameTaken={(name) => exerciseNameTaken(db, name)}
      onClose={() => setCreateOpen(false)}
      onSave={(input) => {
        const card = createExercise(db, input, newId);
        setCatalog(getExerciseCards(db));
        workout.addExercise(card.id);
      }}
    />
  );

  if (plan.exercises.length === 0) {
    return (
      <>
        <RestDay
          days={plan.trainableDays}
          onChoose={setChosenDayId}
          onFreeWorkout={() => setPickerOpen(true)}
        />
        {picker}
        {createSheet}
      </>
    );
  }

  const index = Math.max(
    0,
    plan.exercises.findIndex((e) => e.card.id === currentId),
  );
  const exercise = plan.exercises[index];
  const sets = drafts[exercise.card.id];
  const { unit } = plan.settings;
  const fields = fieldsFor(exercise.card.tracking, unit);
  const isLast = index === plan.exercises.length - 1;

  const onToggle = (setIndex: number) => {
    const { isPr, missing } = workout.toggleSet(exercise.card.id, setIndex);
    if (missing) {
      toast.show(`${missing} en 0: ajústalo antes de marcar la serie`);
      return;
    }
    const weight = sets[setIndex].values.weightKg ?? 0;
    if (isPr)
      toast.show(
        `🏆 ¡Nuevo récord! ${formatWeight(weight, unit, isWeightPerDumbbell(exercise.card.equipmentId))} en ${exercise.card.name}`,
      );
  };

  const onNext = () => {
    if (!isLast) {
      workout.selectExercise(plan.exercises[index + 1].card.id);
      return;
    }
    setConfirmFinish(true);
  };

  const finish = () => {
    setConfirmFinish(false);
    workout.finish();
    setChosenDayId(undefined);
    setTrainAgain(false);
  };
  const savedCount = Object.values(drafts)
    .flat()
    .filter((d) => d.savedSetId !== null).length;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View>
            <Text style={styles.muted}>Entrenando · {plan.day?.name ?? 'Libre'}</Text>
            <Text style={styles.title}>Registro</Text>
          </View>
          <SessionClock startedAt={plan.session?.startedAt ?? null} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}>
          {plan.exercises.map((e) => {
            const done = isExerciseDone(drafts[e.card.id]);
            return (
              <Pressable
                key={e.card.id}
                onPress={() => workout.selectExercise(e.card.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: e.card.id === exercise.card.id }}
                accessibilityLabel={`${e.card.name}${done ? ', hecho' : ''}`}
                style={styles.carouselItem}>
                <ExerciseThumb
                  primary={e.card.primary}
                  secondary={e.card.secondary}
                  equipment={e.card.equipmentId}
                  size={THUMB_SIZE}
                  active={e.card.id === exercise.card.id}
                />
                {done && (
                  <View style={styles.doneBadge}>
                    <Text style={styles.doneMark}>✓</Text>
                  </View>
                )}
                <Text style={styles.carouselName} numberOfLines={2}>
                  {e.card.name}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setPickerOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Añadir otro ejercicio"
            style={styles.carouselItem}>
            <View style={styles.otherTile}>
              <Text style={styles.otherPlus}>+</Text>
            </View>
            <Text style={styles.carouselName}>Otro</Text>
          </Pressable>
        </ScrollView>

        <ExerciseSummary exercise={exercise} unit={unit} />

        <Card>
          <View style={styles.setsHeader}>
            <Text style={[styles.columnLabel, styles.numberColumn]}>#</Text>
            {fields.map((f) => (
              <Text key={f.field} style={[styles.columnLabel, styles.fill]}>
                {(f.unit ?? f.label).toUpperCase()}
              </Text>
            ))}
            <View style={styles.checkColumn} />
          </View>
          {exercise.card.tracking === 'weight_reps' && WEIGHT_HINT[exercise.card.equipmentId] && (
            <Text style={styles.weightHint}>{WEIGHT_HINT[exercise.card.equipmentId]}</Text>
          )}
          {sets.map((set, i) => (
            <SetRow
              key={i}
              number={i + 1}
              fields={fields}
              values={set.values}
              previous={exercise.lastSession[i] ?? exercise.lastSession.at(-1)}
              weightStep={incrementFor(plan.settings.incrementKg, unit)}
              saved={set.savedSetId !== null}
              onChange={(field, value) => workout.changeValue(exercise.card.id, i, field, value)}
              onToggleSaved={() => onToggle(i)}
              onDelete={
                sets.length > 1 ? () => workout.deleteDraftSet(exercise.card.id, i) : undefined
              }
            />
          ))}
          <View style={styles.addSet}>
            <Button
              title="+ Serie (copia la anterior)"
              variant="secondary"
              size="small"
              onPress={() => workout.addSet(exercise.card.id, exercise.card.tracking)}
            />
          </View>
        </Card>

        {workout.rest && (
          <RestBar
            endsAt={workout.rest.endsAt}
            totalSeconds={workout.rest.totalSeconds}
            autoSeconds={workout.rest.autoSeconds}
            onAdjust={workout.adjustRest}
            onReset={workout.resetRest}
            onSkip={workout.skipRest}
            onFinish={workout.finishRest}
          />
        )}

        <Button
          title={isLast ? 'Terminar entrenamiento' : 'Siguiente ejercicio →'}
          onPress={onNext}
        />
      </ScrollView>
      <ConfirmDialog
        visible={confirmFinish}
        title="¿Terminar el entrenamiento?"
        message={
          savedCount > 0
            ? `${savedCount} ${savedCount === 1 ? 'serie guardada' : 'series guardadas'}.`
            : 'No has guardado ninguna serie.'
        }
        confirmTitle="Terminar"
        onConfirm={finish}
        onCancel={() => setConfirmFinish(false)}
      />
      <Toast message={toast.message} />
      {picker}
      {createSheet}
    </SafeAreaView>
  );
}

type RestDayProps = {
  days: WorkoutPlan['trainableDays'];
  onChoose: (dayId: string) => void;
  /** Entrenar ejercicios sueltos elegidos en el selector. */
  onFreeWorkout: () => void;
};

/** Día de descanso: permite entrenar igualmente uno de los días de la rutina. */
function RestDay({ days, onChoose, onFreeWorkout }: RestDayProps) {
  // Si la rutina repite un día (p. ej. Legs dos veces), basta con ofrecerlo una vez.
  const unique = days.filter((d, i) => days.findIndex((o) => o.name === d.name) === i);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.content}>
        <Text style={styles.title}>Registro</Text>
        <Card style={styles.restCard}>
          <Text style={styles.restTitle}>Hoy toca descanso 😴</Text>
          <Text style={styles.muted}>
            La recuperación también cuenta. ¿Quieres entrenar igualmente?
          </Text>
          <View style={styles.dayChoices}>
            {unique.map((d) => (
              <Chip key={d.id} label={d.name} onPress={() => onChoose(d.id)} />
            ))}
          </View>
          <Button
            title="Elegir ejercicios sueltos"
            variant="secondary"
            size="small"
            onPress={onFreeWorkout}
          />
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.screen, gap: space.md, paddingBottom: space.screen * 2 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: color.text, fontSize: font.title, fontWeight: '800', letterSpacing: -0.5 },
  muted: { color: color.textMuted, fontSize: font.caption },
  fill: { flex: 1, textAlign: 'center' },
  carousel: { gap: space.gap },
  carouselItem: { width: THUMB_SIZE, gap: 6 },
  carouselName: { color: color.textMuted, fontSize: font.tiny, textAlign: 'center' },
  doneBadge: {
    position: 'absolute',
    top: 5,
    left: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.accent,
  },
  otherTile: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.thumbBg,
  },
  otherPlus: { color: color.accent, fontSize: 30 },
  doneMark: { color: color.bg, fontSize: 11, fontWeight: '900' },
  setsHeader: { flexDirection: 'row', gap: space.sm, paddingBottom: space.xs },
  columnLabel: { color: color.textMuted, fontSize: font.tiny },
  weightHint: { color: color.textMuted, fontSize: font.tiny },
  numberColumn: { width: 22, textAlign: 'center' },
  checkColumn: { width: 44 },
  addSet: { marginTop: space.gap },
  restCard: { gap: space.sm, alignItems: 'center', paddingVertical: space.screen * 2 },
  restTitle: { color: color.text, fontSize: font.heading, fontWeight: '800' },
  dayChoices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    justifyContent: 'center',
    marginTop: space.sm,
  },
});
