import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BodyMap } from '@/components/body/BodyMap';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ExerciseThumb } from '@/components/ExerciseThumb';
import { MuscleChips } from '@/components/MuscleChips';
import { SectionHeader } from '@/components/SectionHeader';
import { db } from '@/db/client';
import { getProgram } from '@/services/programs';
import { color, font, space } from '@/theme';

/** Detalle de una rutina popular: qué se hace cada día, consejos y de dónde sale. */
export default function ProgramScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [program] = useState(() => getProgram(db, id));
  if (!program) return null;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          hitSlop={12}>
          <Text style={styles.back}>‹</Text>
        </Pressable>

        <Text style={styles.title}>{program.name}</Text>
        <View style={styles.chips}>
          <Chip label={`📅 ${program.daysLabel}`} />
          <Chip label={`📈 ${program.level}`} />
        </View>
        <Text style={styles.body}>{program.description}</Text>

        <SectionHeader title="Qué se hace cada día" />
        {program.days.map((day, i) => (
          <Card key={day.name} style={styles.day}>
            <View style={styles.dayTop}>
              <View style={styles.fill}>
                <Text style={styles.muted}>Día {i + 1}</Text>
                <Text style={styles.dayName}>{day.name}</Text>
                <MuscleChips {...day.muscles} />
              </View>
              <View style={styles.bodies}>
                <BodyMap view="front" height={120} {...day.muscles} />
                <BodyMap view="back" height={120} {...day.muscles} />
              </View>
            </View>
            {day.exercises.map((e) => (
              <View key={e.id} style={styles.exerciseRow}>
                <ExerciseThumb
                  primary={e.primary}
                  secondary={e.secondary}
                  equipment={e.equipmentId}
                  size={52}
                />
                <Text style={styles.exerciseName}>{e.name}</Text>
              </View>
            ))}
          </Card>
        ))}

        <Card style={styles.note}>
          <Text style={styles.noteTitle}>Consejos</Text>
          <Text style={styles.body}>{program.tips}</Text>
        </Card>
        {program.notes !== '' && (
          <Card style={styles.note}>
            <Text style={styles.noteTitle}>Cambios respecto a la fuente</Text>
            <Text style={styles.body}>{program.notes}</Text>
          </Card>
        )}

        <Card style={styles.note}>
          <Text style={styles.noteTitle}>Fuente</Text>
          <Text style={styles.body}>
            {program.source.name} · {program.source.author}
          </Text>
          <Pressable
            onPress={() => Linking.openURL(program.source.url)}
            accessibilityRole="link"
            accessibilityLabel={`Abrir la fuente: ${program.source.name}`}>
            <Text style={styles.link}>{program.source.url}</Text>
          </Pressable>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.screen, gap: space.gap, paddingBottom: space.screen * 2 },
  back: { color: color.text, fontSize: 34, lineHeight: 34 },
  title: { color: color.text, fontSize: font.title, fontWeight: '800', letterSpacing: -0.5 },
  chips: { gap: space.xs + 2 },
  body: { color: color.text, fontSize: font.body, lineHeight: 22 },
  muted: { color: color.textMuted, fontSize: font.caption },
  fill: { flex: 1, gap: space.xs + 2 },
  day: { gap: space.md },
  dayTop: { flexDirection: 'row', gap: space.sm },
  dayName: { color: color.text, fontSize: font.display, fontWeight: '800' },
  bodies: { flexDirection: 'row', gap: 2 },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  exerciseName: { flex: 1, color: color.text, fontWeight: '700' },
  note: { gap: space.sm },
  noteTitle: { color: color.text, fontWeight: '700' },
  link: { color: color.accent, fontSize: font.caption },
});
