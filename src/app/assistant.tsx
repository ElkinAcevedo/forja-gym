import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { SectionHeader } from '@/components/SectionHeader';
import { WeekStrip } from '@/components/WeekStrip';
import { db } from '@/db/client';
import { newId } from '@/db/ids';
import {
  createRoutineFromOption,
  getAssistantDays,
  getAssistantOptions,
  type AssistantOptionView,
} from '@/services/assistant';
import { listPrograms } from '@/services/programs';
import { getActiveRoutine } from '@/services/routines';
import { color, font, space } from '@/theme';

type Choice = { programId: string; days: number | null };

/** Asistente en 3 pasos: estilo de rutina, días por semana y configuración de la semana. */
export default function AssistantScreen() {
  const [programs] = useState(() => listPrograms(db));
  const [choice, setChoice] = useState<Choice>({ programId: '', days: null });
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

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable
            onPress={back}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            hitSlop={12}>
            <Text style={styles.back}>‹</Text>
          </Pressable>
          <Text style={styles.muted}>Paso {step} de 3</Text>
        </View>
        <Text style={styles.title}>Diseñar rutina guiada</Text>

        {step === 1 && (
          <>
            <Text style={styles.muted}>
              Elige un estilo. Cada uno sale de una fuente publicada.
            </Text>
            {programs.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => setChoice({ programId: p.id, days: null })}
                accessibilityRole="button"
                accessibilityLabel={p.name}>
                <Card style={styles.option}>
                  <Text style={styles.optionName}>{p.name}</Text>
                  <Text style={styles.muted}>{p.tag}</Text>
                  <Text style={styles.muted}>{p.level}</Text>
                </Card>
              </Pressable>
            ))}
          </>
        )}

        {step === 2 && program && (
          <DaysStep
            programName={program.name}
            days={getAssistantDays(db, program.id)}
            onPick={(days) => setChoice({ ...choice, days })}
          />
        )}

        {step === 3 && program && choice.days !== null && (
          <OptionsStep
            options={getAssistantOptions(db, program.id, choice.days)}
            onPick={setPending}
          />
        )}
      </ScrollView>

      <ConfirmDialog
        visible={pending !== null}
        title="¿Usar esta rutina?"
        message={`Será tu rutina activa${
          getActiveRoutine(db)
            ? ` en lugar de «${getActiveRoutine(db)?.name}», que no se borra`
            : ''
        }. Después puedes editar cada día.`}
        confirmTitle="Usar rutina"
        onConfirm={() => pending && create(pending)}
        onCancel={() => setPending(null)}
      />
    </SafeAreaView>
  );
}

/** Paso 2: solo los días por semana que la fuente de ese estilo describe. */
function DaysStep({
  programName,
  days,
  onPick,
}: {
  programName: string;
  days: number[];
  onPick: (days: number) => void;
}) {
  return (
    <>
      <Text style={styles.muted}>
        {programName}: estos son los días por semana que su fuente describe.
      </Text>
      <View style={styles.dayChips}>
        {days.map((d) => (
          <Chip key={d} label={`${d} días`} onPress={() => onPick(d)} />
        ))}
      </View>
    </>
  );
}

/** Paso 3: configuraciones de la semana, con la frecuencia que da cada una por músculo. */
function OptionsStep({
  options,
  onPick,
}: {
  options: AssistantOptionView[];
  onPick: (option: AssistantOptionView) => void;
}) {
  return (
    <>
      {options.map((option) => (
        <Card key={option.position} style={styles.optionCard}>
          <Text style={styles.optionName}>{option.name}</Text>
          <WeekStrip days={option.week} />
          <SectionHeader title="Veces por semana" />
          <View style={styles.dayChips}>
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
          <Button title="Usar esta rutina" onPress={() => onPick(option)} />
        </Card>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.screen, gap: space.gap, paddingBottom: space.screen * 2 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { color: color.text, fontSize: 34, lineHeight: 34 },
  title: { color: color.text, fontSize: font.title, fontWeight: '800', letterSpacing: -0.5 },
  muted: { color: color.textMuted, fontSize: font.caption },
  link: { color: color.accent, fontSize: font.caption },
  option: { gap: space.xs },
  optionName: { color: color.text, fontSize: font.display, fontWeight: '800' },
  optionCard: { gap: space.md },
  dayChips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
