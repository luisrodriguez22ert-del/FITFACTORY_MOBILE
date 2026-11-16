import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import Svg, { Path, Circle, Rect, Text as SvgText, Line } from 'react-native-svg';

/**
 * LineChart
 * -----------------------------------------------------------------------
 * Gráfico de línea simple hecho con react-native-svg puro (sin Victory,
 * sin Skia) — corre bien en Expo Snack. Curva suavizada con Beziers
 * cúbicas simples (punto medio entre cada par de puntos como control).
 *
 * Uso pensado para pocos puntos (7-10, ej. días de la semana), no para
 * series de datos grandes.
 * -----------------------------------------------------------------------
 */

export interface ChartPoint {
  label: string;
  value: number;
}

interface LineChartProps {
  data: ChartPoint[];
  width: number;
  height?: number;
  highlightIndex?: number;
  tooltipSuffix?: string; // p.ej. ' cal'
  lineColor?: string;
  activeLabelColor?: string;
  labelColor?: string;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export default function LineChart({
  data,
  width,
  height = 140,
  highlightIndex,
  tooltipSuffix = '',
  lineColor = '#1A1A2E',
  activeLabelColor = '#1A1A2E',
  labelColor = 'rgba(26,26,46,0.35)',
}: LineChartProps) {
  const PADDING_TOP = 36; // deja espacio arriba para el tooltip
  const PADDING_BOTTOM = 6;
  const usableHeight = height - PADDING_TOP - PADDING_BOTTOM;

  const values = data.map((d) => d.value);
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values);
  const range = maxValue - minValue || 1;

  const stepX = data.length > 1 ? width / (data.length - 1) : width;

  const points = data.map((d, i) => ({
    x: i * stepX,
    y: PADDING_TOP + usableHeight - ((d.value - minValue) / range) * usableHeight,
  }));

  const pathD = buildSmoothPath(points);
  const activeIndex = highlightIndex ?? points.length - 1;
  const activePoint = points[activeIndex];

  // Tooltip: centrado sobre el punto activo, clampeado para no salirse del ancho
  const tooltipWidth = 64;
  const tooltipHeight = 26;
  const tooltipX = Math.min(Math.max(activePoint.x - tooltipWidth / 2, 0), width - tooltipWidth);
  const tooltipY = 0;

  return (
    <View>
      <Svg width={width} height={height}>
        {/* Línea vertical punteada desde el tooltip hasta el punto activo */}
        <Line
          x1={activePoint.x}
          y1={tooltipY + tooltipHeight + 4}
          x2={activePoint.x}
          y2={activePoint.y - 8}
          stroke="rgba(26,26,46,0.2)"
          strokeWidth={1}
          strokeDasharray="2,3"
        />

        <Path d={pathD} stroke={lineColor} strokeWidth={2.5} fill="none" />

        {data.map((_, i) => (
          <Circle
            key={i}
            cx={points[i].x}
            cy={points[i].y}
            r={i === activeIndex ? 4 : 0}
            fill={lineColor}
          />
        ))}

        {/* Tooltip */}
        <Rect
          x={tooltipX}
          y={tooltipY}
          width={tooltipWidth}
          height={tooltipHeight}
          rx={13}
          fill="#1A1A2E"
        />
        <SvgText
          x={tooltipX + tooltipWidth / 2}
          y={tooltipY + tooltipHeight / 2 + 4}
          fontSize={11}
          fontWeight="700"
          fill="#FFFFFF"
          textAnchor="middle"
        >
          {`${data[activeIndex].value}${tooltipSuffix}`}
        </SvgText>
      </Svg>

      {/* Labels de eje X (días) */}
      <View style={styles.labelsRow}>
        {data.map((d, i) => (
          <Text
            key={d.label + i}
            style={[
              styles.label,
              { color: i === activeIndex ? activeLabelColor : labelColor },
              i === activeIndex && styles.labelActive,
            ]}
          >
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

type Styles = {
  labelsRow: ViewStyle;
  label: TextStyle;
  labelActive: TextStyle;
};

const styles = StyleSheet.create<Styles>({
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  label: {
    fontSize: 10,
    fontWeight: '500',
  },
  labelActive: {
    fontWeight: '800',
  },
});
