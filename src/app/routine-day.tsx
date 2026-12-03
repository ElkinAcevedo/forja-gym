import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BodyMap } from '@/components/body/BodyMap';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CreateExerciseSheet } from '@/components/CreateExerciseSheet';
import { ExercisePicker } from '@/components/ExercisePicker';
import { ExerciseThumb } from '@/components/ExerciseThumb';
import { MuscleChips } from '@/components/MuscleChips';
import { SectionHeader } from '@/components/SectionHeader';
import { TextField } from '@/components/TextField';
import { WeekStrip } from '@/components/WeekStrip';
import { db } from '@/db/client';
import { newId } from '@/db/ids';
import { WEEKDAY_NAMES } from '@/domain/dates';
import { useFocusData } from '@/hooks/useFocusData';
import { createExercise, exerciseNameTaken, getExerciseCards } from '@/services/catalog';
import {
  addExerciseToDay,
  DEFAULT_DAY_NAME,
  getRoutinesOverview,
  removeExerciseFromDay,
  setDayName,
} from '@/services/routines';
import { color, font, space } from '@/theme';

const loadOverview = () => getRoutinesOverview(db);

/** Editor de un día de la rutina activa: nombre, ejercicios y el mapa muscular al instante. */
export default function RoutineDayScreen() {
  const params = useLocalSearchParams<{ weekday?: string }>();
  const [weekday, setWeekday] = useState(Number(params.weekday ?? 0));
  const [data, reload] = useFocusData(loadOverview);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  // Se lee una vez y se vuelve a leer solo al crear un ejercicio propio.
  const [catalog, setCatalog] = useState(() => getExerciseCards(db));

  if (!data?.active) return null;
  const day = data.active.days[weekday];

  /** Aplica un cambio en la base de datos y refresca la pantalla. */
  const edit = (change: () => void) => {
    change();
    reload();
  };
  const addExercise = (exerciseId: string) =>
    edit(() => addExerciseToDay(db, day.id, exerciseId, new Date(), newId));

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            hitSlop={12}>
            <Text style={styles.back}>‹</Text>
          </Pressable>
          <Text style={styles.title}>Editar día</Text>
        </View>

        <WeekStrip days={data.active.days.map((d) => ({ name: d.name }))} onPressDay={setWeekday} />

        {day.name === null ? (
          <Card style={styles.rest}>
            <Text style={styles.dayName}>Día de descanso</Text>
            <Text style={styles.muted}>La recuperación también cuenta.</Text>
            <Button
              title="Convertir en día de entrenamiento"
              size="small"
              onPress={() => edit(() => setDayName(db, day.id, DEFAULT_DAY_NAME, new Date()))}
            />
          </Card>
        ) : (
          <>
            {/* `key`: al cambiar de día el campo arranca con el nombre de ese día. */}
            <TextField
              key={day.id}
              defaultValue={day.name}
              placeholder="Nombre del día"
              accessibilityLabel="Nombre del día"
              maxLength={30}
              onEndEditing={(e) => {
                const name = e.nativeEvent.text.trim();
                // Un nombre vacío volvería el día descanso sin querer: se ignora.
                if (name && name !== day.name) edit(() => setDayName(db, day.id, name, new Date()));
              }}
            />

            <Card style={styles.muscles}>
              <Text style={styles.muted}>
                Músculos que trabajas el {WEEKDAY_NAMES[weekday].toLowerCase()}
              </Text>
              {day.exercises.length === 0 ? (
                <Text style={styles.empty}>Añade ejercicios para ver los músculos</Text>
              ) : (
                <>
                  <View style={styles.bodies}>
                    <BodyMap view="front" height={190} {...day.muscles} />
                    <BodyMap view="back" height={190} {...day.muscles} />
                  </View>
                  <MuscleChips {...day.muscles} />
                </>
              )}
            </Card>

            <SectionHeader title={`Ejercicios (${day.exercises.length})`} />
            <Card>
              {day.exercises.length === 0 && <Text style={styles.muted}>Sin ejercicios</Text>}
              {day.exercises.map((e) => (
                <View key={e.id} style={styles.exerciseRow}>
                  <ExerciseThumb
                    primary={e.primary}
                    secondary={e.secondary}
                    equipment={e.equipmentId}
                    size={58}
                  />
                  <Text style={styles.exerciseName}>{e.name}</Text>
                  <Pressable
                    onPress={() => edit(() => removeExerciseFromDay(db, day.id, e.id, new Date()))}
                    accessibilityRole="button"
                    accessibilityLabel={`Quitar ${e.name}`}
                    hitSlop={12}
                    style={styles.remove}>
                    <Text style={styles.removeMark}>✕</Text>
                  </Pressable>
                </View>
              ))}
            </Card>

            <Button title="+ Añadir ejercicio" onPress={() => setPickerOpen(true)} />
            <Button
              title="Marcar descanso"
              variant="secondary"
              onPress={() => edit(() => setDayName(db, day.id, null, new Date()))}
            />
          </>
        )}
      </ScrollView>

      <ExercisePicker
        visible={pickerOpen}
        exercises={catalog}
        onClose={() => setPickerOpen(false)}
        onPick={(exercise) => {
          setPickerOpen(false);
          addExercise(exercise.id);
        }}
        onCreate={() => {
          setPickerOpen(false);
          setCreateOpen(true);
        }}
      />
      <CreateExerciseSheet
        visible={createOpen}
        isNameTaken={(name) => exerciseNameTaken(db, name)}
        onClose={() => setCreateOpen(false)}
        onSave={(input) => {
          const card = createExercise(db, input, newId);
          setCatalog(getExerciseCards(db));
          addExercise(card.id);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.screen, gap: space.gap, paddingBottom: space.screen * 2 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  back: { color: color.text, fontSize: 34, lineHeight: 34 },
  title: { color: color.text, fontSize: font.title, fontWeight: '800', letterSpacing: -0.5 },
  muted: { color: color.textMuted, fontSize: font.caption },
  rest: { alignItems: 'center', gap: space.sm, paddingVertical: space.screen },
  dayName: { color: color.text, fontSize: font.display, fontWeight: '800' },
  muscles: { gap: space.md },
  bodies: { flexDirection: 'row', justifyContent: 'center', gap: space.lg },
  empty: { color: color.textMuted, textAlign: 'center', paddingVertical: space.screen },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 4 },
  exerciseName: { flex: 1, color: color.text, fontWeight: '700' },
  remove: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  removeMark: { color: color.textMuted, fontSize: 18 },
});
