import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * MiniMetricCard
 * -----------------------------------------------------------------------
 * Tarjeta pequeña con ícono + título + valor destacado + descripción.
 * Usada en pares (Incidencias mensuales / Cupos Reasignados por IA).
 * -----------------------------------------------------------------------
 */

interface MiniMetricCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value: string;
  description: string;
}

export default function MiniMetricCard({ icon, title, value, description }: MiniMetricCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconWrapper}>
        <Ionicons name={icon} size={16} color="#1A1A2E" />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {description}
      </Text>
    </View>
  );
}

type Styles = {
  card: ViewStyle;
  iconWrapper: ViewStyle;
  title: TextStyle;
  value: TextStyle;
  description: TextStyle;
};

const styles = StyleSheet.create<Styles>({
  card: {
    flex: 1,
    backgroundColor: '#F5F3EF',
    borderRadius: 18,
    padding: 14,
  },
  iconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(26,26,46,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(26,26,46,0.5)',
    marginBottom: 6,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  description: {
    fontSize: 11,
    color: 'rgba(26,26,46,0.5)',
  },
});
