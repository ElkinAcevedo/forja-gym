import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { GradientCard } from '@/components/GradientCard';
import { ProgramCard } from '@/components/routines/ProgramCard';
import { SchedulePicker } from '@/components/routines/SchedulePicker';
import { StepBar } from '@/components/routines/StepBar';
import { WeekStrip } from '@/components/WeekStrip';
import { db } from '@/db/client';
import { newId } from '@/db/ids';
import {
  createRoutineFromOption,
  getAssistantDays,
  getAssistantOptions,
  type AssistantOptionView,
} from '@/services/assistant';
import { listProgramDetails } from '@/services/programs';
import { getActiveRoutine } from '@/services/routines';
import { color, font, radius, space } from '@/theme';

const STEPS = ['Estilo', 'Días', 'Rutina', 'Horario'] as const;
const TITLES = [
  'Elige un estilo',
  '¿Cuántos días por semana?',
  'Elige tu rutina',
  '¿Qué días entrenas?',
] as const;

type Choice = { programId: string; days: number | null };

/** Qué rutina es: sus sesiones distintas ("Push · Pull · Legs") o, si son muchas, su nombre. */
function optionTitle(option: AssistantOptionView, programName: string): string {
  const names = [...new Set(option.sessions)];
  return names.length <= 4 ? names.join(' · ') : `${programName} · ${option.sessions.length} días`;
}

/**
 * Asistente: estilo, días por semana, rutina y, al final, los días concretos de la semana.
 * Con el parámetro `program` (desde el detalle de una rutina) arranca ya en el paso 2.
 */
export default function AssistantScreen() {
  const params = useLocalSearchParams<{ program?: string }>();
  const [programs] = useState(() => listProgramDetails(db));
  const [choice, setChoice] = useState<Choice>({ programId: params.program ?? '', days: null });
  // Rutina elegida y días en que se entrena (empieza con los de la fuente).
  const [option, setOption] = useState<AssistantOptionView | null>(null);
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [confirming, setConfirming] = useState(false);

  const step = !choice.programId ? 1 : choice.days === null ? 2 : !option ? 3 : 4;
  const program = programs.find((p) => p.id === choice.programId);

  const back = () => {
    if (step === 4) setOption(null);
    else if (step === 3) setChoice({ ...choice, days: null });
    else if (step === 2) setChoice({ programId: '', days: null });
    else router.back();
  };

  const pick = (chosen: AssistantOptionView) => {
    setOption(chosen);
    setWeekdays(chosen.weekdays);
  };

  const toggleDay = (weekday: number) =>
    setWeekdays((current) =>
      current.includes(weekday)
        ? current.filter((d) => d !== weekday)
        : // Al llegar al máximo no se añaden más: hay que quitar uno antes.
          current.length < (option?.sessions.length ?? 0)
          ? [...current, weekday]
          : current,
    );

  const create = () => {
    if (!option) return;
    createRoutineFromOption(
      db,
      { programId: choice.programId, days: choice.days ?? 0, position: option.position, weekdays },
      new Date(),
      newId,
    );
    setConfirming(false);
    // A la rutina recién activada (Mis rutinas), no a la pantalla desde la que se abrió el asistente.
    // `at` cambia cada vez: así Rutinas se entera aunque ya estuviera en esa pestaña.
    router.dismissTo({
      pathname: '/(tabs)/routines',
      params: { tab: 'mine', at: String(Date.now()) },
    });
  };

  const active = getActiveRoutine(db);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          onPress={back}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          hitSlop={12}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <StepBar step={step} labels={STEPS} />
        <Text style={styles.title}>{TITLES[step - 1]}</Text>

        {step === 1 &&
          programs.map((p) => (
            <ProgramCard
              key={p.id}
              program={p}
              onPress={() => setChoice({ programId: p.id, days: null })}
            />
          ))}

        {step === 2 && program && (
          <>
            <Text style={styles.muted}>
              {program.name}: solo aparecen los días que su fuente describe.
            </Text>
            <View style={styles.tiles}>
              {getAssistantDays(db, program.id).map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setChoice({ ...choice, days: d })}
                  accessibilityRole="button"
                  accessibilityLabel={`${d} días por semana`}
                  style={({ pressed }) => [styles.tileWrap, pressed && styles.pressed]}>
                  <GradientCard glow={0.3} style={styles.tile}>
                    <Text style={styles.tileNumber}>{d}</Text>
                    <Text style={styles.tileLabel}>días</Text>
                  </GradientCard>
                </Pressable>
              ))}
            </View>
          </>
        )}

        {step === 3 &&
          program &&
          choice.days !== null &&
          getAssistantOptions(db, program.id, choice.days).map((o) => (
            <GradientCard key={o.position} style={styles.option}>
              <Text style={styles.optionName}>{optionTitle(o, program.name)}</Text>
              <WeekStrip days={o.week} />
              <View style={styles.chips}>
                {o.frequency.map((f) => (
                  <Chip key={f.group} label={`${f.group} ${f.times}×`} variant="primaryMuscle" />
                ))}
              </View>
              <Text style={styles.muted}>{o.explanation}</Text>
              <Pressable
                onPress={() => Linking.openURL(o.source.url)}
                accessibilityRole="link"
                accessibilityLabel={`Abrir la fuente: ${o.source.name}`}>
                <Text style={styles.link}>
                  Fuente: {o.source.name} · {o.source.author}
                </Text>
              </Pressable>
              <Button title="Elegir esta rutina" onPress={() => pick(o)} />
            </GradientCard>
          ))}

        {step === 4 && option && (
          <>
            <Text style={styles.muted}>
              Son {option.sessions.length} sesiones. Toca los días que prefieres: se reparten en
              orden, y el resto de la semana es descanso.
            </Text>
            <SchedulePicker sessions={option.sessions} selected={weekdays} onToggle={toggleDay} />
            <Button
              title="Usar esta rutina"
              disabled={weekdays.length !== option.sessions.length}
              onPress={() => setConfirming(true)}
            />
          </>
        )}
      </ScrollView>

      <ConfirmDialog
        visible={confirming}
        title="¿Usar esta rutina?"
        message={`Será tu rutina activa${
          active ? ` en lugar de «${active.name}», que no se borra` : ''
        }. Después puedes editar cada día.`}
        confirmTitle="Usar rutina"
        onConfirm={create}
        onCancel={() => setConfirming(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.screen, gap: space.gap + 2, paddingBottom: space.screen * 2 },
  back: { color: color.text, fontSize: 34, lineHeight: 34 },
  title: { color: color.text, fontSize: font.title, fontWeight: '800', letterSpacing: -0.5 },
  muted: { color: color.textMuted, fontSize: font.caption, lineHeight: 17 },
  pressed: { opacity: 0.85 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tileWrap: { width: '30%' },
  tile: { alignItems: 'center', paddingVertical: space.lg, borderRadius: radius.card },
  tileNumber: { color: color.accent, fontSize: 44, fontWeight: '800', lineHeight: 50 },
  tileLabel: { color: color.text, fontSize: font.label },
  option: { gap: space.md },
  optionName: { color: color.text, fontSize: font.heading, fontWeight: '800', letterSpacing: -0.3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  link: { color: color.accent, fontSize: font.caption, lineHeight: 17 },
});
