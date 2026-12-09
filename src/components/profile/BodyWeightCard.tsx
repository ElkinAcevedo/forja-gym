import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { LineChart } from '@/components/progress/LineChart';
import { StatTile } from '@/components/StatTile';
import { Stepper } from '@/components/Stepper';
import { bodyMassIndex } from '@/domain/body';
import { ageOn, formatShortDate, parseDateKey } from '@/domain/dates';
import type { WeightUnit } from '@/domain/enums';
import { LIMITS } from '@/domain/limits';
import { BODY_WEIGHT_PRECISION, fromDisplayWeight, toDisplayBodyWeight } from '@/domain/units';
import { color, font, space } from '@/theme';

/** Cuántos registros muestra la gráfica: los últimos, para que se lea. */
const CHART_POINTS = 12;

type Props = {
  weights: readonly { date: string; kg: number }[];
  unit: WeightUnit;
  heightCm: number | null;
  birthDate: string | null;
  /** Guarda el peso de hoy, en kg. */
  onLog: (kg: number) => void;
  now: Date;
};

/** Peso corporal (evolución y registro de hoy), altura, edad e IMC. */
export function BodyWeightCard({ weights, unit, heightCm, birthDate, onLog, now }: Props) {
  const latest = weights[weights.length - 1];
  const show = (kg: number) => toDisplayBodyWeight(kg, unit);
  // El valor del control empieza en el último peso (o 75 kg, la referencia de los niveles).
  const [draft, setDraft] = useState(show(latest?.kg ?? 75));

  const recent = weights.slice(-CHART_POINTS);
  const first = recent[0];
  const change = latest && first ? Number((show(latest.kg) - show(first.kg)).toFixed(1)) : 0;
  const birth = birthDate ? parseDateKey(birthDate) : null;
  const toDisplayLimit = (kg: number) => Math.round(show(kg));

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <View style={styles.fill}>
          <Text style={styles.muted}>Peso corporal</Text>
          <Text style={styles.big}>{latest ? `${show(latest.kg)} ${unit}` : 'Sin registrar'}</Text>
        </View>
        {recent.length > 1 && (
          <View>
            <Text style={styles.delta}>
              {change <= 0 ? '▼' : '▲'} {Math.abs(change)} {unit}
            </Text>
            <Text style={[styles.muted, styles.right]}>
              desde el {formatShortDate(new Date(`${first.date}T12:00:00`))}
            </Text>
          </View>
        )}
      </View>

      {recent.length > 1 && (
        <LineChart
          tone="accent"
          values={recent.map((w) => show(w.kg))}
          labels={recent.map((w) => formatShortDate(new Date(`${w.date}T12:00:00`)))}
          format={String}
        />
      )}

      <View style={styles.logRow}>
        <View style={styles.fill}>
          <Stepper
            label="Peso corporal"
            value={draft}
            onChange={setDraft}
            step={BODY_WEIGHT_PRECISION}
            precision={BODY_WEIGHT_PRECISION}
            min={toDisplayLimit(LIMITS.bodyWeightKg.min)}
            max={toDisplayLimit(LIMITS.bodyWeightKg.max)}
            unit={unit}
          />
        </View>
        <View style={styles.fill}>
          <Button title="Registrar hoy" onPress={() => onLog(fromDisplayWeight(draft, unit))} />
        </View>
      </View>

      <View style={styles.stats}>
        <StatTile label="Altura" value={heightCm ? `${heightCm} cm` : '—'} compact />
        <StatTile label="Edad" value={birth ? String(ageOn(birth, now)) : '—'} compact />
        <StatTile
          label="IMC"
          value={latest && heightCm ? String(bodyMassIndex(latest.kg, heightCm)) : '—'}
          compact
        />
      </View>
      <Text style={styles.muted}>
        Tu peso corporal se usa para calcular tu categoría en cada ejercicio (pestaña Progreso).
        {!heightCm || !birth
          ? ' Añade tu altura y fecha de nacimiento con el lápiz de arriba.'
          : ''}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.md },
  head: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  fill: { flex: 1 },
  muted: { color: color.textMuted, fontSize: font.caption, lineHeight: 18 },
  big: { color: color.text, fontSize: font.display, fontWeight: '800', marginTop: 2 },
  delta: { color: color.text, fontSize: 15, fontWeight: '800', textAlign: 'right' },
  right: { textAlign: 'right' },
  logRow: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  stats: { flexDirection: 'row', gap: space.sm },
});
