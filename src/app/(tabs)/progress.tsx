import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BodyMap } from '@/components/body/BodyMap';
import { Card } from '@/components/Card';
import { ExerciseThumb } from '@/components/ExerciseThumb';
import { LevelBar } from '@/components/progress/LevelBar';
import { LineChart, Sparkline } from '@/components/progress/LineChart';
import { SectionHeader } from '@/components/SectionHeader';
import { Segmented } from '@/components/Segmented';
import { StatTile } from '@/components/StatTile';
import { db } from '@/db/client';
import { formatShortDate } from '@/domain/dates';
import type { WeightUnit } from '@/domain/enums';
import { formatWeight, isWeightPerDumbbell, toDisplayWeight } from '@/domain/units';
import { useFocusData } from '@/hooks/useFocusData';
import { getProgressData, type ExerciseProgress } from '@/services/progress';
import { color, font, radius, space } from '@/theme';

type Period = 'months3' | 'months6' | 'all';

const PERIODS: { value: Period; label: string; days: number }[] = [
  { value: 'months3', label: '3 meses', days: 91 },
  { value: 'months6', label: '6 meses', days: 182 },
  { value: 'all', label: 'Todo', days: Infinity },
];

const TREND_ROWS = 5;
const THUMB = 64;
const DAY_MS = 24 * 60 * 60 * 1000;

const loadProgress = () => {
  const now = new Date();
  return { ...getProgressData(db, now), now: now.getTime() };
};

/** Progreso: evolución de un ejercicio, su nivel, tendencias y los músculos de cada semana. */
export default function ProgressScreen() {
  const [data] = useFocusData(loadProgress);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>('months3');
  const scroll = useRef<ScrollViewInstance>(null);
  if (!data) return null;

  const { unit, exercises } = data;
  const selected = exercises.find((e) => e.exercise.id === selectedId) ?? exercises[0];
  const select = (id: string) => {
    setSelectedId(id);
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView ref={scroll} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Progreso</Text>

        {!selected ? (
          <Card>
            <Text style={styles.heading}>Aún no hay nada que mostrar</Text>
            <Text style={styles.muted}>
              Registra tu primer entrenamiento y aquí verás cómo sube cada ejercicio.
            </Text>
          </Card>
        ) : (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.picker}>
              {exercises.map(({ exercise }) => (
                <Pressable
                  key={exercise.id}
                  style={styles.pickerItem}
                  accessibilityRole="button"
                  accessibilityState={{ selected: exercise.id === selected.exercise.id }}
                  onPress={() => select(exercise.id)}>
                  <ExerciseThumb
                    primary={exercise.primary}
                    secondary={exercise.secondary}
                    equipment={exercise.equipmentId}
                    size={THUMB}
                    active={exercise.id === selected.exercise.id}
                  />
                  <Text style={styles.pickerName} numberOfLines={2}>
                    {exercise.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <Segmented
              label="Periodo"
              variant="full"
              options={PERIODS}
              value={period}
              onChange={setPeriod}
            />
            <ExerciseDetail
              progress={selected}
              unit={unit}
              days={PERIODS.find((p) => p.value === period)?.days ?? Infinity}
              bodyWeightKg={data.bodyWeightKg}
              now={data.now}
            />

            <TrendList exercises={exercises} unit={unit} onSelect={select} />
          </>
        )}

        <SectionHeader title="Músculos que entrenas por semana" />
        <Card style={styles.heatCard}>
          <View style={styles.bodies}>
            <BodyMap view="front" height={172} heat={data.muscleHeat} />
            <BodyMap view="back" height={172} heat={data.muscleHeat} />
          </View>
          <Text style={[styles.muted, styles.center]}>
            Últimas 4 semanas · más intenso = más sesiones por semana
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

type DetailProps = {
  progress: ExerciseProgress;
  unit: WeightUnit;
  days: number;
  bodyWeightKg: number | null;
  /** Momento de la carga (ms): el periodo se cuenta desde aquí. */
  now: number;
};

function ExerciseDetail({ progress, unit, days, bodyWeightKg, now }: DetailProps) {
  const { exercise, level } = progress;
  const each = isWeightPerDumbbell(exercise.equipmentId);
  const show = (kg: number) => formatWeight(kg, unit, each);

  // "Todo" (Infinity) no tiene fecha de corte: '' es anterior a cualquier fecha ISO.
  const cutoff = Number.isFinite(days) ? new Date(now - days * DAY_MS).toISOString() : '';
  const inRange = progress.points.filter((p) => p.date >= cutoff);
  // Sin sesiones en el periodo, al menos la última: así la tarjeta nunca queda vacía.
  const points = inRange.length > 0 ? inRange : progress.points.slice(-1);
  const first = points[0];
  const last = points[points.length - 1];
  const change = toDisplayWeight(last.value, unit) - toDisplayWeight(first.value, unit);

  return (
    <>
      <Card>
        <View style={styles.headRow}>
          <View style={styles.fill}>
            <Text style={styles.muted}>{exercise.name} · peso máximo</Text>
            <Text style={styles.big}>{show(last.value)}</Text>
          </View>
          {points.length > 1 && (
            <View>
              <Text style={[styles.delta, change < 0 && styles.down]}>
                {change >= 0 ? '▲' : '▼'} {Math.abs(change)} {unit}
              </Text>
              <Text style={[styles.muted, styles.right]}>
                vs. {formatShortDate(new Date(first.date))}
              </Text>
            </View>
          )}
        </View>
        {points.length > 1 ? (
          <LineChart
            values={points.map((p) => toDisplayWeight(p.value, unit))}
            labels={points.map((p) => formatShortDate(new Date(p.date)))}
            format={String}
          />
        ) : (
          <Text style={[styles.muted, styles.chartHint]}>
            Con dos sesiones de este ejercicio verás aquí su gráfica.
          </Text>
        )}
      </Card>

      <View style={styles.stats}>
        <StatTile label="Récord" value={show(progress.recordKg)} compact />
        <StatTile
          label={each ? '1RM est. (las dos)' : '1RM est.'}
          value={progress.oneRepMaxKg === null ? '—' : formatWeight(progress.oneRepMaxKg, unit)}
          compact
        />
        <StatTile label="Sesiones" value={String(progress.points.length)} compact />
      </View>

      {level && (
        <Card>
          <View style={styles.headRow}>
            <View style={styles.fill}>
              <Text style={styles.muted}>Tu categoría en {exercise.name}</Text>
              <Text style={styles.levelName}>{level.current.name}</Text>
            </View>
            <Pressable
              style={styles.chip}
              accessibilityRole="button"
              accessibilityHint="Abre tu perfil para cambiar el peso corporal"
              onPress={() => router.push('/profile')}>
              <Text style={styles.chipText}>
                {bodyWeightKg === null
                  ? 'Registra tu peso'
                  : `${formatWeight(bodyWeightKg, unit)} corporal`}
              </Text>
            </Pressable>
          </View>
          <LevelBar
            level={level.current.level}
            thresholds={level.thresholds.map((kg) => String(toDisplayWeight(kg, unit)))}
          />
          {level.current.next && (
            <Text style={[styles.muted, styles.levelHint]}>
              Te faltan{' '}
              <Text style={styles.strong}>{formatWeight(level.current.next.kgToGo, unit)}</Text>{' '}
              para llegar a {level.current.next.name}.
            </Text>
          )}
          {bodyWeightKg === null && (
            <Text style={styles.muted}>
              Calculado para 75 kg de peso corporal. Registra el tuyo en Perfil.
            </Text>
          )}
        </Card>
      )}
    </>
  );
}

type TrendProps = {
  exercises: readonly ExerciseProgress[];
  unit: WeightUnit;
  onSelect: (id: string) => void;
};

/** Ejercicios con cambio en 4 semanas: primero los que bajan o se estancan. */
function TrendList({ exercises, unit, onSelect }: TrendProps) {
  const rows = exercises
    .filter((e) => e.trendKg !== null)
    .sort((a, b) => (a.trendKg ?? 0) - (b.trendKg ?? 0))
    .slice(0, TREND_ROWS);
  if (rows.length === 0) return null;

  return (
    <>
      <SectionHeader title="Tendencia (últimas 4 semanas)" />
      <Card style={styles.trendCard}>
        {rows.map(({ exercise, points, trendKg }) => {
          const trend = toDisplayWeight(trendKg ?? 0, unit);
          const last = points[points.length - 1].value;
          return (
            <Pressable
              key={exercise.id}
              style={styles.trendRow}
              accessibilityRole="button"
              onPress={() => onSelect(exercise.id)}>
              <ExerciseThumb
                primary={exercise.primary}
                secondary={exercise.secondary}
                equipment={exercise.equipmentId}
                size={44}
              />
              <View style={styles.fill}>
                <Text style={styles.trendName} numberOfLines={1}>
                  {exercise.name}
                </Text>
                <View style={styles.trendSub}>
                  <Text style={styles.muted}>
                    {formatWeight(last, unit, isWeightPerDumbbell(exercise.equipmentId))}
                  </Text>
                  <Sparkline values={points.slice(-8).map((p) => p.value)} up={trend >= 0} />
                </View>
              </View>
              <Text
                style={[styles.trendValue, trend < 0 && styles.down, trend === 0 && styles.flat]}>
                {trend > 0 ? `▲ +${trend}` : trend < 0 ? `▼ ${trend}` : '= 0'} {unit}
              </Text>
            </Pressable>
          );
        })}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.screen, gap: space.gap, paddingBottom: space.screen * 2 },
  title: { color: color.text, fontSize: font.title, fontWeight: '800', letterSpacing: -0.5 },
  heading: { color: color.text, fontSize: font.body, fontWeight: '700', marginBottom: space.xs },
  muted: { color: color.textMuted, fontSize: font.caption },
  strong: { color: color.text, fontWeight: '700' },
  center: { textAlign: 'center' },
  right: { textAlign: 'right' },
  fill: { flex: 1 },
  picker: { gap: space.sm, paddingVertical: space.xs },
  pickerItem: { width: THUMB + 8, gap: 6, alignItems: 'center' },
  pickerName: { color: color.textMuted, fontSize: font.tiny, textAlign: 'center' },
  headRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  big: { color: color.text, fontSize: font.display, fontWeight: '800', marginTop: 2 },
  delta: { color: color.accent, fontSize: 17, fontWeight: '800', textAlign: 'right' },
  down: { color: color.down },
  flat: { color: color.textMuted },
  chartHint: { marginTop: space.md },
  stats: { flexDirection: 'row', gap: space.sm },
  levelName: { color: color.accent, fontSize: font.heading, fontWeight: '800', marginTop: 2 },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.surface2,
  },
  chipText: { color: color.text, fontSize: font.caption },
  levelHint: { marginTop: space.md },
  trendCard: { paddingVertical: space.sm, gap: 2 },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 6 },
  trendName: { color: color.text, fontSize: 15, fontWeight: '700' },
  trendSub: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: 2 },
  trendValue: { color: color.accent, fontWeight: '700' },
  heatCard: { gap: space.sm },
  bodies: { flexDirection: 'row', justifyContent: 'center', gap: space.lg },
});
