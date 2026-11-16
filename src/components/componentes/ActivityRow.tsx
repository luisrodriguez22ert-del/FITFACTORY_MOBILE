import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * ActivityRow
 * -----------------------------------------------------------------------
 * Fila de "Próximas Sesiones Disponibles": punto de color + título +
 * subtítulo, con un botón "Reservar" opcional a la derecha.
 * -----------------------------------------------------------------------
 */

interface ActivityRowProps {
  dotColor: string;
  title: string;
  subtitle: string;
  buttonLabel?: string;
  onPressButton?: () => void;
}

export default function ActivityRow({
  dotColor,
  title,
  subtitle,
  buttonLabel,
  onPressButton,
}: ActivityRowProps) {
  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: dotColor }]} />

      <View style={styles.textWrapper}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      {buttonLabel && (
        <TouchableOpacity style={styles.button} onPress={onPressButton} activeOpacity={0.8}>
          <Text style={styles.buttonText}>{buttonLabel}</Text>
          <Ionicons name="chevron-forward" size={13} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </View>
  );
}

type Styles = {
  row: ViewStyle;
  dot: ViewStyle;
  textWrapper: ViewStyle;
  title: TextStyle;
  subtitle: TextStyle;
  button: ViewStyle;
  buttonText: TextStyle;
};

const styles = StyleSheet.create<Styles>({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  textWrapper: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(26,26,46,0.5)',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1A1A2E',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
