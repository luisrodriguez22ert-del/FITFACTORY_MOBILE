import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * ListRow
 * -----------------------------------------------------------------------
 * Fila reutilizable: ícono a la izquierda + label + chevron a la derecha.
 * Pensada para listas de ajustes/preferencias (Perfil) y también sirve
 * para las "Reservas Confirmadas" de Calendario si le pasas children
 * en vez de solo label.
 * -----------------------------------------------------------------------
 */

interface ListRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
  showChevron?: boolean;
}

export default function ListRow({ icon, label, onPress, showChevron = true }: ListRowProps) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      <View style={styles.iconWrapper}>
        <Ionicons name={icon} size={18} color="#FFFFFF" />
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      {showChevron && <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.35)" />}
    </TouchableOpacity>
  );
}

type Styles = {
  row: ViewStyle;
  iconWrapper: ViewStyle;
  label: TextStyle;
};

const styles = StyleSheet.create<Styles>({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  label: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
});
