import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

/**
 * CircularGauge
 * -----------------------------------------------------------------------
 * Anillo de progreso circular con SVG puro. Muestra el porcentaje en el
 * centro. Genérico, reutilizable para cualquier métrica 0-100.
 * -----------------------------------------------------------------------
 */

interface CircularGaugeProps {
  percentage: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string; // texto pequeño debajo del %, opcional
}

export default function CircularGauge({
  percentage,
  size = 64,
  strokeWidth = 6,
  color = '#2ECC71',
  trackColor = 'rgba(26,26,46,0.1)',
  label,
}: CircularGaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const strokeDashoffset = circumference * (1 - clamped / 100);

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          // rota el inicio del trazo hacia arriba (12 en punto) en vez del 3 en punto por defecto
          originX={size / 2}
          originY={size / 2}
          rotation={-90}
        />
      </Svg>
      <View style={styles.centerContent} pointerEvents="none">
        <Text style={styles.percentText}>{Math.round(clamped)}%</Text>
        {label && <Text style={styles.label}>{label}</Text>}
      </View>
    </View>
  );
}

type Styles = {
  wrapper: ViewStyle;
  centerContent: ViewStyle;
  percentText: TextStyle;
  label: TextStyle;
};

const styles = StyleSheet.create<Styles>({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1A1A2E',
  },
  label: {
    fontSize: 8,
    color: 'rgba(26,26,46,0.5)',
  },
});
