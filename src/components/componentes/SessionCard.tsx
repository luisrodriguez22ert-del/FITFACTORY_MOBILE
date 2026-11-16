import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * SessionCard
 * -----------------------------------------------------------------------
 * Tarjeta de clase/sesión reutilizable. Usada en Calendario ("Mis
 * Reservas Confirmadas") y luego en Principal ("Próximas Sesiones
 * Disponibles").
 *
 * El color de fondo y el ícono cambian según `status`:
 * - 'confirmada': fondo verde claro, ícono de check, botón claro ("Cancelar")
 * - 'en_espera': fondo crema/amarillo, ícono de reloj, botón oscuro ("Reservar")
 * -----------------------------------------------------------------------
 */

export type SessionStatus = 'confirmada' | 'en_espera';

interface SessionCardProps {
  dateTimeLabel: string; // p.ej. "Hoy, 07:00 PM"
  title: string; // p.ej. "Spinning Pro"
  subtitle: string; // p.ej. "Confirmado vía WhatsApp" o "En Espera"
  status: SessionStatus;
  buttonLabel: string; // p.ej. "Cancelar" o "Reservar"
  onPressButton?: () => void;
}

const STATUS_CONFIG: Record<
  SessionStatus,
  { bg: string; icon: keyof typeof Ionicons.glyphMap; iconColor: string; buttonBg: string; buttonTextColor: string }
> = {
  confirmada: {
    bg: '#DCF5E3',
    icon: 'checkmark-circle',
    iconColor: '#2ECC71',
    buttonBg: '#FFFFFF',
    buttonTextColor: '#1A1A2E',
  },
  en_espera: {
    bg: '#FDF3D7',
    icon: 'time',
    iconColor: '#E8B93A',
    buttonBg: '#1A1A2E',
    buttonTextColor: '#FFFFFF',
  },
};

export default function SessionCard({
  dateTimeLabel,
  title,
  subtitle,
  status,
  buttonLabel,
  onPressButton,
}: SessionCardProps) {
  const config = STATUS_CONFIG[status];

  return (
    <View style={[styles.card, { backgroundColor: config.bg }]}>
      <View style={styles.iconWrapper}>
        <Ionicons name={config.icon} size={20} color={config.iconColor} />
      </View>

      <View style={styles.textWrapper}>
        <Text style={styles.dateTime}>{dateTimeLabel}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: config.buttonBg }]}
        onPress={onPressButton}
        activeOpacity={0.8}
      >
        <Text style={[styles.buttonText, { color: config.buttonTextColor }]}>{buttonLabel}</Text>
        <Ionicons name="chevron-forward" size={14} color={config.buttonTextColor} />
      </TouchableOpacity>
    </View>
  );
}

type Styles = {
  card: ViewStyle;
  iconWrapper: ViewStyle;
  textWrapper: ViewStyle;
  dateTime: TextStyle;
  title: TextStyle;
  subtitle: TextStyle;
  button: ViewStyle;
  buttonText: TextStyle;
};

const styles = StyleSheet.create<Styles>({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  iconWrapper: {
    marginRight: 12,
  },
  textWrapper: {
    flex: 1,
  },
  dateTime: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(26,26,46,0.6)',
    marginBottom: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(26,26,46,0.55)',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
