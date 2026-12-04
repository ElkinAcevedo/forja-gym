import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BodyMap } from '@/components/body/BodyMap';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { GradientCard } from '@/components/GradientCard';
import { MuscleChips } from '@/components/MuscleChips';
import { ExerciseRow } from '@/components/routines/ExerciseRow';
import { ProgramBadge } from '@/components/routines/ProgramBadge';
import { SectionHeader } from '@/components/SectionHeader';
import { db } from '@/db/client';
import { getProgram } from '@/services/programs';
import { color, font, radius, space } from '@/theme';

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

        <GradientCard glow={0.32} style={styles.hero}>
          <View style={styles.heroTop}>
            <ProgramBadge abbr={program.abbr} size={64} />
            <View style={styles.fill}>
              <Text style={styles.overline}>{program.tag.toUpperCase()}</Text>
              <Text style={styles.title}>{program.name}</Text>
            </View>
          </View>
          <View style={styles.chips}>
            <Chip label={program.daysLabel} variant="primaryMuscle" />
          </View>
          <Text style={styles.muted}>{program.level}</Text>
          <Text style={styles.body}>{program.description}</Text>
          <Button
            title={`Armar mi ${program.abbr}`}
            onPress={() => router.push({ pathname: '/assistant', params: { program: program.id } })}
          />
        </GradientCard>

        <SectionHeader title="Qué se hace cada día" />
        {program.days.map((day, i) => (
          <GradientCard key={day.name} glow={0.12} style={styles.day}>
            <View style={styles.dayHead}>
              <View style={styles.number}>
                <Text style={styles.numberText}>{i + 1}</Text>
              </View>
              <Text style={styles.dayName}>{day.name}</Text>
              <Text style={styles.muted}>{day.exercises.length} ejercicios</Text>
            </View>
            <View style={styles.dayMuscles}>
              <View style={styles.fill}>
                <MuscleChips primary={day.muscles.primary} secondary={[]} />
              </View>
              <View style={styles.bodies}>
                <BodyMap view="front" height={110} {...day.muscles} />
                <BodyMap view="back" height={110} {...day.muscles} />
              </View>
            </View>
            <View style={styles.divider} />
            {day.exercises.map((e) => (
              <ExerciseRow key={e.id} exercise={e} />
            ))}
          </GradientCard>
        ))}

        <SectionHeader title="Consejos" />
        <Card>
          <Text style={styles.body}>{program.tips}</Text>
        </Card>

        {program.notes !== '' && (
          <>
            <SectionHeader title="Cambios respecto a la fuente" />
            <Card>
              <Text style={styles.muted}>{program.notes}</Text>
            </Card>
          </>
        )}

        <SectionHeader title="Fuente" />
        <Pressable
          onPress={() => Linking.openURL(program.source.url)}
          accessibilityRole="link"
          accessibilityLabel={`Abrir la fuente: ${program.source.name}`}>
          <Card style={styles.source}>
            <View style={styles.fill}>
              <Text style={styles.sourceName}>{program.source.name}</Text>
              <Text style={styles.muted}>{program.source.author}</Text>
            </View>
            <Text style={styles.open}>Abrir</Text>
          </Card>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.screen, gap: space.gap, paddingBottom: space.screen * 2 },
  back: { color: color.text, fontSize: 34, lineHeight: 34 },
  hero: { gap: space.md },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  fill: { flex: 1, gap: 2 },
  overline: { color: color.accent, fontSize: font.tiny, fontWeight: '700', letterSpacing: 1.1 },
  title: { color: color.text, fontSize: font.display, fontWeight: '800', letterSpacing: -0.5 },
  chips: { flexDirection: 'row' },
  body: { color: color.text, fontSize: font.label, lineHeight: 21 },
  muted: { color: color.textMuted, fontSize: font.caption, lineHeight: 17 },
  day: { gap: space.md },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  number: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: color.accent,
  },
  numberText: { color: color.bg, fontWeight: '800' },
  dayName: { flex: 1, color: color.text, fontSize: font.heading, fontWeight: '800' },
  dayMuscles: { flexDirection: 'row', gap: space.sm },
  bodies: { flexDirection: 'row', gap: 2 },
  divider: { height: 1, backgroundColor: color.line },
  source: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  sourceName: { color: color.text, fontWeight: '700' },
  open: { color: color.accent, fontWeight: '700' },
});
