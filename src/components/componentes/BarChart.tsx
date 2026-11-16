import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

/**
 * BarChart
 * -----------------------------------------------------------------------
 * Gráfico de barras simple con react-native-svg puro. Pensado para pocas
 * barras (7-10, ej. días de la semana), con una barra resaltada.
 * -----------------------------------------------------------------------
 */

export interface BarPoint {
  label: string;
  value: number; // 0-100
}

interface BarChartProps {
  data: BarPoint[];
  width: number;
  height?: number;
  barColor?: string;
  highlightColor?: string;
  highlightIndex?: number;
  labelColor?: string;
}

export default function BarChart({
  data,
  width,
  height = 110,
  barColor = 'rgba(26,26,46,0.15)',
  highlightColor = '#1A1A2E',
  highlightIndex,
  labelColor = 'rgba(26,26,46,0.4)',
}: BarChartProps) {
  const GAP = 8;
  const barWidth = (width - GAP * (data.length - 1)) / data.length;
  const maxValue = 100;

  return (
    <View>
      <Svg width={width} height={height}>
        {data.map((d, i) => {
          const barHeight = (d.value / maxValue) * height;
          const x = i * (barWidth + GAP);
          const y = height - barHeight;
          const isActive = i === highlightIndex;
          return (
            <Rect
              key={d.label + i}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx={barWidth / 2}
              fill={isActive ? highlightColor : barColor}
            />
          );
        })}
      </Svg>
      <View style={styles.labelsRow}>
        {data.map((d, i) => (
          <Text
            key={d.label + i}
            style={[styles.label, { color: labelColor, width: barWidth + GAP }]}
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
};

const styles = StyleSheet.create<Styles>({
  labelsRow: {
    flexDirection: 'row',
    marginTop: 6,
  },
  label: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
  },
});
