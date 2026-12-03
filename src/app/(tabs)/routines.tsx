import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BodyMap } from '@/components/body/BodyMap';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ExerciseThumb } from '@/components/ExerciseThumb';
import { MuscleChips } from '@/components/MuscleChips';
import { SectionHeader } from '@/components/SectionHeader';
import { Segmented } from '@/components/Segmented';
import { WeekStrip } from '@/components/WeekStrip';
import { db } from '@/db/client';
import { WEEKDAY_NAMES, weekdayIndex } from '@/domain/dates';
import { useFocusData } from '@/hooks/useFocusData';
import { listPrograms } from '@/services/programs';
import { activateRoutine, getRoutinesOverview, type RoutineDayDetail } from '@/services/routines';
import { color, font, space } from '@/theme';

const THUMBS_SHOWN = 4;
const TABS = [
  { value: 'mine', label: 'Mis rutinas' },
  { value: 'popular', label: 'Populares' },
] as const;

const loadOverview = () => getRoutinesOverview(db);

/** Pantalla Rutinas: la rutina activa día por día y las demás para activarlas. */
export default function RoutinesScreen() {
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('mine');
  const [data, reload] = useFocusData(loadOverview);
  // El catálogo no cambia con la app abierta: se lee una vez, ya con la base lista.
  const [programs] = useState(() => listPrograms(db));
  if (!data) return null;

  const { active, others } = data;
  const todayIndex = weekdayIndex(new Date());
  const openDay = (weekday: number) =>
    router.push({ pathname: '/routine-day', params: { weekday: String(weekday) } });

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Rutinas</Text>
        <Segmented
          options={TABS}
          value={tab}
          onChange={setTab}
          label="Tipo de rutinas"
          variant="full"
        />

        <Pressable
          onPress={() => router.push('/assistant')}
          accessibilityRole="button"
          accessibilityLabel="Diseñar rutina guiada">
          <Card hero>
            <Text style={styles.dayName}>Diseñar rutina guiada</Text>
            <Text style={styles.muted}>
              Elige un estilo y tus días por semana: te propongo configuraciones de fuentes reales.
            </Text>
          </Card>
        </Pressable>

        {tab === 'popular' ? (
          programs.map((program) => (
            <Pressable
              key={program.id}
              onPress={() => router.push({ pathname: '/program', params: { id: program.id } })}
              accessibilityRole="button"
              accessibilityLabel={`Ver ${program.name}`}>
              <Card style={styles.program}>
                <Text style={styles.dayName}>{program.name}</Text>
                <Text style={styles.muted}>{program.tag}</Text>
                <Text style={styles.muted}>
                  {program.daysLabel} · {program.level}
                </Text>
              </Card>
            </Pressable>
          ))
        ) : (
          <>
            {active && (
              <>
                <SectionHeader title={active.name} />
                <WeekStrip days={active.days.map((d) => ({ name: d.name }))} onPressDay={openDay} />
                {active.days.map((day) =>
                  day.name ? (
                    <DayCard
                      key={day.id}
                      day={day}
                      isToday={day.weekday === todayIndex}
                      onPress={() => openDay(day.weekday)}
                    />
                  ) : null,
                )}
              </>
            )}

            {others.length > 0 && (
              <>
                <SectionHeader title="Otras rutinas" />
                {others.map((routine) => (
                  <Card key={routine.id} style={styles.otherRow}>
                    <View style={styles.fill}>
                      <Text style={styles.dayName}>{routine.name}</Text>
                      <Text style={styles.muted}>{routine.trainingDays} días de entrenamiento</Text>
                    </View>
                    <Button
                      title="Activar"
                      variant="secondary"
                      size="small"
                      onPress={() => {
                        activateRoutine(db, routine.id, new Date());
                        reload();
                      }}
                    />
                  </Card>
                ))}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/** Un día de entrenamiento: nombre, músculos, mapa y los primeros ejercicios. */
function DayCard({
  day,
  isToday,
  onPress,
}: {
  day: RoutineDayDetail;
  isToday: boolean;
  onPress: () => void;
}) {
  const extra = day.exercises.length - THUMBS_SHOWN;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Editar ${day.name}`}>
      <Card style={styles.dayCard}>
        <View style={styles.fill}>
          <Text style={styles.muted}>
            {WEEKDAY_NAMES[day.weekday]}
            {isToday ? ' · Hoy' : ''}
          </Text>
          <Text style={styles.dayName}>{day.name}</Text>
          <MuscleChips primary={day.muscles.primary} secondary={[]} />
          <View style={styles.thumbs}>
            {day.exercises.slice(0, THUMBS_SHOWN).map((e) => (
              <ExerciseThumb
                key={e.id}
                primary={e.primary}
                secondary={e.secondary}
                equipment={e.equipmentId}
                size={42}
              />
            ))}
            {extra > 0 && <Text style={styles.muted}>+{extra}</Text>}
          </View>
        </View>
        <View style={styles.bodies}>
          <BodyMap view="front" height={108} {...day.muscles} />
          <BodyMap view="back" height={108} {...day.muscles} />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.screen, gap: space.gap, paddingBottom: space.screen * 2 },
  title: { color: color.text, fontSize: font.title, fontWeight: '800', letterSpacing: -0.5 },
  muted: { color: color.textMuted, fontSize: font.caption },
  fill: { flex: 1, gap: space.xs + 2 },
  dayCard: { flexDirection: 'row', gap: space.sm },
  dayName: { color: color.text, fontSize: font.display, fontWeight: '800' },
  thumbs: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  bodies: { flexDirection: 'row', gap: 2 },
  program: { gap: space.xs },
  otherRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
