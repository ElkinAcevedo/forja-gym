import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ProgramCard } from '@/components/routines/ProgramCard';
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

const STEPS = ['Estilo', 'Días', 'Semana'] as const;
const TITLES = ['Elige un estilo', '¿Cuántos días por semana?', 'Elige tu semana'] as const;

type Choice = { programId: string; days: number | null };

/**
 * Asistente en 3 pasos: estilo de rutina, días por semana y configuración de la semana.
 * Con el parámetro `program` (desde el detalle de una rutina) arranca ya en el paso 2.
 */
export default function AssistantScreen() {
  const params = useLocalSearchParams<{ program?: string }>();
  const [programs] = useState(() => listProgramDetails(db));
  const [choice, setChoice] = useState<Choice>({ programId: params.program ?? '', days: null });
  const [pending, setPending] = useState<AssistantOptionView | null>(null);

  const step = !choice.programId ? 1 : choice.days === null ? 2 : 3;
  const program = programs.find((p) => p.id === choice.programId);

  const back = () => {
    if (step === 3) setChoice({ ...choice, days: null });
    else if (step === 2) setChoice({ programId: '', days: null });
    else router.back();
  };

  const create = (option: AssistantOptionView) => {
    createRoutineFromOption(
      db,
      { programId: choice.programId, days: choice.days ?? 0, position: option.position },
      new Date(),
      newId,
    );
    setPending(null);
    router.back();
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
                  style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
                  <Text style={styles.tileNumber}>{d}</Text>
                  <Text style={styles.muted}>días</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        {step === 3 &&
          program &&
          choice.days !== null &&
          getAssistantOptions(db, program.id, choice.days).map((option) => (
            <Card key={option.position} style={styles.option}>
              <Text style={styles.optionName}>{option.name}</Text>
              <WeekStrip days={option.week} />
              <View style={styles.chips}>
                {option.frequency.map((f) => (
                  <Chip key={f.group} label={`${f.group} ${f.times}×`} variant="primaryMuscle" />
                ))}
              </View>
              <Text style={styles.muted}>{option.explanation}</Text>
              <Pressable
                onPress={() => Linking.openURL(option.source.url)}
                accessibilityRole="link"
                accessibilityLabel={`Abrir la fuente: ${option.source.name}`}>
                <Text style={styles.link}>
                  Fuente: {option.source.name} · {option.source.author}
                </Text>
              </Pressable>
              <Button title="Usar esta rutina" onPress={() => setPending(option)} />
            </Card>
          ))}
      </ScrollView>

      <ConfirmDialog
        visible={pending !== null}
        title="¿Usar esta rutina?"
        message={`Será tu rutina activa${
          active ? ` en lugar de «${active.name}», que no se borra` : ''
        }. Después puedes editar cada día.`}
        confirmTitle="Usar rutina"
        onConfirm={() => pending && create(pending)}
        onCancel={() => setPending(null)}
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
  tile: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: space.lg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.heroBorder,
    backgroundColor: color.heroBg,
  },
  tileNumber: { color: color.accent, fontSize: 40, fontWeight: '800', lineHeight: 46 },
  option: { gap: space.md },
  optionName: { color: color.text, fontSize: font.heading, fontWeight: '800', letterSpacing: -0.3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  link: { color: color.accent, fontSize: font.caption, lineHeight: 17 },
});
