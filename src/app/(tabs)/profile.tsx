import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { SETTING_ICONS } from '@/components/icons/settingIcons';
import { StrokeIcon } from '@/components/icons/StrokeIcon';
import { AchievementGrid } from '@/components/profile/AchievementGrid';
import { AttendanceGrid } from '@/components/profile/AttendanceGrid';
import { BodyWeightCard } from '@/components/profile/BodyWeightCard';
import { EditProfileSheet } from '@/components/profile/EditProfileSheet';
import { GoalsCard } from '@/components/profile/GoalsCard';
import { NewGoalSheet } from '@/components/profile/NewGoalSheet';
import { StreakCard } from '@/components/profile/StreakCard';
import { SectionHeader } from '@/components/SectionHeader';
import { Segmented } from '@/components/Segmented';
import { SettingRow } from '@/components/SettingRow';
import { StatTile } from '@/components/StatTile';
import { Toast } from '@/components/Toast';
import { db } from '@/db/client';
import { newId } from '@/db/ids';
import { shareCsv } from '@/device/exportFile';
import { formatMonthYear, toDateKey } from '@/domain/dates';
import type { TrainingGoal, WeightUnit } from '@/domain/enums';
import { LEVEL_NAMES } from '@/domain/levels';
import { formatScheme, suggestedScheme } from '@/domain/training';
import { formatVolume, INCREMENT_OPTIONS } from '@/domain/units';
import { useFocusData } from '@/hooks/useFocusData';
import { useToast } from '@/hooks/useToast';
import {
  getBodyWeights,
  getProfile,
  getRepSchemes,
  logBodyWeight,
  updatePersonalData,
  updateSettings,
  type PersonalData,
  type SettingsPatch,
} from '@/services/profile';
import { getAchievements, getStreak, unlockAchievements } from '@/services/achievements';
import { buildHistoryCsv } from '@/services/export';
import { createGoal, currentGoalValue, deleteGoal, getGoals, type NewGoal } from '@/services/goals';
import { getProgressData } from '@/services/progress';
import { getAttendance, getTotals } from '@/services/stats';
import { color, font, radius, space } from '@/theme';

const ATTENDANCE_WEEKS = 12;

const GOALS: { value: TrainingGoal; label: string; description: string }[] = [
  {
    value: 'strength',
    label: 'Fuerza',
    description: 'Pocas repeticiones y mucho peso. Descansos largos.',
  },
  {
    value: 'hypertrophy',
    label: 'Hipertrofia',
    description: 'Rango medio de repeticiones para ganar músculo.',
  },
  {
    value: 'endurance',
    label: 'Resistencia',
    description: 'Muchas repeticiones con cargas moderadas. Descansos cortos.',
  },
];

const UNITS: { value: WeightUnit; label: string }[] = [
  { value: 'kg', label: 'kg' },
  { value: 'lb', label: 'lb' },
];

const loadProfile = () => {
  const now = new Date();
  // Nivel general: el más alto alcanzado en los básicos con tabla de niveles.
  const progress = getProgressData(db, now).exercises;
  const levels = progress.flatMap((e) => e.level?.current.level ?? []);
  // Al abrir el perfil se guardan los logros que ya se cumplen.
  unlockAchievements(db, now);
  return {
    now,
    achievements: getAchievements(db),
    streak: getStreak(db, now),
    profile: getProfile(db),
    rules: getRepSchemes(db),
    totals: getTotals(db),
    attendance: getAttendance(db, now, ATTENDANCE_WEEKS),
    weights: getBodyWeights(db),
    level: levels.length > 0 ? LEVEL_NAMES[Math.max(...levels)] : null,
    goals: getGoals(db),
    trained: progress.map((e) => e.exercise),
  };
};

/** Perfil: quién eres, cuánto entrenas, tu cuerpo, tu objetivo y los ajustes. */
export default function ProfileScreen() {
  const [data, reload] = useFocusData(loadProfile);
  const [editing, setEditing] = useState(false);
  const [newGoal, setNewGoal] = useState(false);
  const toast = useToast();
  if (!data) return null;
  const { profile, rules, totals, attendance, now } = data;

  const save = (patch: SettingsPatch) => {
    updateSettings(db, patch, new Date());
    reload();
  };
  const savePersonal = (personal: PersonalData) => {
    updatePersonalData(db, personal, new Date());
    setEditing(false);
    reload();
  };
  const saveGoal = (goal: NewGoal) => {
    createGoal(db, goal, new Date(), newId);
    setNewGoal(false);
    reload();
  };
  const removeGoal = (id: string) => {
    deleteGoal(db, id, new Date());
    reload();
  };
  const exportHistory = async () => {
    try {
      const shared = await shareCsv(
        `forja-historial-${toDateKey(new Date())}.csv`,
        buildHistoryCsv(db),
      );
      if (!shared) toast.show('Este móvil no permite compartir archivos');
    } catch {
      toast.show('No se pudo exportar el historial');
    }
  };
  const logWeight = (kg: number) => {
    logBodyWeight(db, kg, new Date(), newId);
    reload();
  };

  const goal = GOALS.find((g) => g.value === profile.goal) ?? GOALS[1];
  const compound = formatScheme(suggestedScheme(rules, profile.goal, true));
  const accessory = formatScheme(suggestedScheme(rules, profile.goal, false));
  const unit = profile.unit;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Perfil</Text>
          <Pressable
            style={styles.editButton}
            accessibilityRole="button"
            accessibilityLabel="Editar perfil"
            onPress={() => setEditing(true)}>
            <StrokeIcon shapes={SETTING_ICONS.edit} size={18} color={color.text} />
          </Pressable>
        </View>

        <Card hero style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.displayName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.fill}>
            <Text style={styles.name}>{profile.displayName}</Text>
            <Text style={styles.muted}>
              Miembro desde {formatMonthYear(new Date(profile.createdAt))}
            </Text>
            <View style={styles.chips}>
              {data.level && <Chip label={data.level} variant="selected" />}
              <Chip label={goal.label} />
            </View>
          </View>
        </Card>

        <View style={styles.stats}>
          <StatTile label="Entrenos" value={String(totals.workouts)} />
          <StatTile label="Volumen total" value={formatVolume(totals.volumeKg, unit)} />
          <StatTile label="Récords" value={String(totals.records)} highlight={totals.records > 0} />
        </View>

        <StreakCard streak={data.streak} />

        <SectionHeader
          title={`Asistencia · ${ATTENDANCE_WEEKS} semanas · ${attendance.perWeek} días/sem`}
        />
        <Card>
          <AttendanceGrid days={attendance.days} />
        </Card>

        <SectionHeader title="Datos corporales" />
        <BodyWeightCard
          key={unit}
          weights={data.weights}
          unit={unit}
          heightCm={profile.heightCm}
          birthDate={profile.birthDate}
          onLog={logWeight}
          now={now}
        />

        <SectionHeader title="Objetivo de entrenamiento" />
        <Card style={styles.goalCard}>
          <Segmented
            label="Objetivo de entrenamiento"
            variant="full"
            options={GOALS}
            value={profile.goal}
            onChange={(value) => save({ goal: value })}
          />
          <Text style={styles.muted}>
            {goal.description} Las series se ajustan solas: compuestos{' '}
            <Text style={styles.strong}>{compound}</Text>, accesorios{' '}
            <Text style={styles.strong}>{accessory}</Text>.
          </Text>
        </Card>

        <SectionHeader
          title="Mis metas"
          action={{ label: '+ Nueva', onPress: () => setNewGoal(true) }}
        />
        <GoalsCard goals={data.goals} unit={unit} onDelete={removeGoal} />

        <SectionHeader
          title={`Logros · ${data.achievements.filter((a) => a.unlockedAt).length} de ${data.achievements.length}`}
        />
        <Card>
          <AchievementGrid achievements={data.achievements} />
        </Card>

        <SectionHeader title="Ajustes" />
        <Card style={styles.settings}>
          <SettingRow
            icon={SETTING_ICONS.units}
            title="Unidades"
            description="Todos los pesos de la app">
            <Segmented
              label="Unidades"
              options={UNITS}
              value={unit}
              onChange={(value) => save({ unit: value })}
            />
          </SettingRow>

          <SettingRow
            icon={SETTING_ICONS.increment}
            title="Incremento de peso"
            description={`Lo que suman los botones + / − (${unit})`}>
            <Segmented
              label="Incremento de peso"
              // La opción se guarda como su equivalente en kg (1 / 2.5 / 5).
              options={INCREMENT_OPTIONS.kg.map((kg, i) => ({
                value: kg,
                label: String(INCREMENT_OPTIONS[unit][i]),
              }))}
              value={profile.incrementKg}
              onChange={(value) => save({ incrementKg: value })}
            />
          </SettingRow>

          <SettingRow
            icon={SETTING_ICONS.autofill}
            title="Autollenar series"
            description="Precargar con tu última sesión">
            <Switch
              accessibilityLabel="Autollenar series"
              value={profile.autofill}
              onValueChange={(value) => save({ autofill: value })}
              trackColor={{ false: color.surface2, true: color.accent }}
              thumbColor={profile.autofill ? color.bg : color.textMuted}
            />
          </SettingRow>

          <SettingRow
            icon={SETTING_ICONS.export}
            title="Exportar mis datos"
            description="Historial completo en CSV"
            last>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Exportar historial en CSV"
              onPress={exportHistory}
              hitSlop={10}
              style={styles.exportButton}>
              <Text style={styles.exportText}>Exportar</Text>
            </Pressable>
          </SettingRow>
        </Card>
      </ScrollView>

      <Toast message={toast.message} />
      {newGoal && (
        <NewGoalSheet
          exercises={data.trained}
          unit={unit}
          incrementKg={profile.incrementKg}
          currentOf={(kind, exerciseId) => currentGoalValue(db, kind, exerciseId)}
          onSave={saveGoal}
          onClose={() => setNewGoal(false)}
        />
      )}
      {editing && (
        <EditProfileSheet
          visible
          initial={profile}
          now={now}
          onSave={savePersonal}
          onClose={() => setEditing(false)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.screen, gap: space.gap, paddingBottom: space.screen * 2 },
  title: { color: color.text, fontSize: font.title, fontWeight: '800', letterSpacing: -0.5 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  editButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.small,
    backgroundColor: color.surface2,
  },
  exportButton: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.small,
    backgroundColor: color.surface2,
  },
  exportText: { color: color.accent, fontWeight: '700' },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.accent,
  },
  avatarText: { color: color.bg, fontSize: 28, fontWeight: '800' },
  fill: { flex: 1 },
  name: { color: color.text, fontSize: font.heading, fontWeight: '800' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space.sm },
  stats: { flexDirection: 'row', gap: space.sm },
  muted: { color: color.textMuted, fontSize: font.caption, lineHeight: 18 },
  strong: { color: color.text, fontWeight: '700' },
  goalCard: { gap: space.md },
  settings: { paddingVertical: space.xs },
});
