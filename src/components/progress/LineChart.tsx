import { useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Polygon,
  Polyline,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

import { color, font } from '@/theme';

type Props = {
  values: readonly number[];
  /** Etiqueta bajo cada punto (se muestran algunas, para que no se amontonen). */
  labels: readonly string[];
  /** Texto sobre un punto: el último y el máximo. */
  format: (value: number) => string;
  /** Lima si sube, coral si baja; `accent` fuerza lima (p. ej. peso corporal). */
  tone?: 'auto' | 'accent';
  height?: number;
};

const PAD_X = 14;
const PAD_Y = 22;
const AXIS_H = 18;
const MAX_LABELS = 4;

/** Gráfica de línea con área degradada, como en el mockup. Ocupa todo el ancho disponible. */
export function LineChart({ values, labels, format, tone = 'auto', height = 150 }: Props) {
  const [width, setWidth] = useState(0);
  // Los ids de SVG no admiten los ":" que genera useId.
  const gradientId = `area${useId().replace(/\W/g, '')}`;

  const up = values[values.length - 1] >= values[0];
  const stroke = tone === 'accent' || up ? color.accent : color.down;
  const min = Math.min(...values) * 0.97;
  const max = Math.max(...values) * 1.02;
  const last = values.length - 1;
  const maxIndex = values.indexOf(Math.max(...values));
  const x = (i: number) =>
    PAD_X + (last === 0 ? (width - 2 * PAD_X) / 2 : (i * (width - 2 * PAD_X)) / last);
  const y = (v: number) => PAD_Y + (height - 2 * PAD_Y) * (1 - (v - min) / (max - min || 1));
  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  const labelEvery = Math.max(1, Math.ceil(values.length / MAX_LABELS));

  return (
    <View
      style={styles.box}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={`Gráfica: de ${format(values[0])} a ${format(values[last])}`}>
      {width > 0 && (
        <Svg width={width} height={height + AXIS_H}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={stroke} stopOpacity={0.35} />
              <Stop offset="1" stopColor={stroke} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          {[0, 1, 2].map((i) => {
            const lineY = PAD_Y + (i * (height - 2 * PAD_Y)) / 2;
            return (
              <Line
                key={i}
                x1={0}
                x2={width}
                y1={lineY}
                y2={lineY}
                stroke={color.line}
                strokeDasharray="3 4"
              />
            );
          })}
          <Polygon
            points={`${x(0)},${height} ${points} ${x(last)},${height}`}
            fill={`url(#${gradientId})`}
          />
          <Polyline
            points={points}
            fill="none"
            stroke={stroke}
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {values.map((v, i) => (
            <Circle
              key={i}
              cx={x(i)}
              cy={y(v)}
              r={i === last ? 5 : 3}
              fill={i === last ? stroke : color.bg}
              stroke={stroke}
              strokeWidth={2}
            />
          ))}
          {[...new Set([maxIndex, last])].map((i) => (
            <SvgText
              key={`v${i}`}
              x={x(i)}
              y={y(values[i]) - 10}
              fill={color.text}
              fontSize={font.tiny}
              fontWeight="700"
              textAnchor="middle">
              {format(values[i])}
            </SvgText>
          ))}
          {labels.map((label, i) =>
            (last - i) % labelEvery === 0 ? (
              <SvgText
                key={`l${i}`}
                x={x(i)}
                y={height + AXIS_H - 4}
                fill={color.textMuted}
                fontSize={10}
                textAnchor="middle">
                {label}
              </SvgText>
            ) : null,
          )}
        </Svg>
      )}
    </View>
  );
}

/** Mini gráfica de tendencia para una fila de lista. */
export function Sparkline({ values, up }: { values: readonly number[]; up: boolean }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = values.length > 1 ? 52 / (values.length - 1) : 0;
  const points = values.map(
    (v, i) => `${1 + i * step},${13 - (12 * (v - min)) / (max - min || 1)}`,
  );
  return (
    <Svg width={54} height={14}>
      <Polyline
        points={points.join(' ')}
        fill="none"
        stroke={up ? color.accent : color.down}
        strokeWidth={1.6}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({ box: { width: '100%', marginTop: 10 } });
