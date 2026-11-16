import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

import SessionCard from '../../components/componentes/SessionCard';
import { getClases, getMisReservas, cancelarReserva } from '../../services/reservaService';
import { cancelarRecordatorioClase } from '../../services/notificationService';
import { Alert } from '../../lib/alert';
import { getErrorMessage } from '../../lib/apiError';
import type { ClaseDTO, ReservaDTO } from '../../types/reservas.types';

/**
 * CalendarioScreen
 * -----------------------------------------------------------------------
 * Conectado a la base de datos: muestra las clases que el usuario reservó
 * (GET /api/clases + GET /api/reservas/mis-reservas), filtradas por el día
 * seleccionado en la tira semanal. Las flechas del mes cambian de semana y
 * el botón "Cancelar" libera el cupo (DELETE /api/reservas/{id}).
 * -----------------------------------------------------------------------
 */

interface DiaSemana {
  numero: number;
  letra: string; // 'Mo', 'Tu', 'We'...
  isToday: boolean;
  date: Date;
}

const LETRAS_DIA = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

function mismoDia(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

/** Genera los 7 días (lunes a domingo) de la semana que contiene `referencia`. */
function getWeekDays(referencia: Date, hoy: Date): DiaSemana[] {
  const dayOfWeek = referencia.getDay(); // 0 = domingo
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(referencia);
  monday.setDate(referencia.getDate() + mondayOffset);

  return LETRAS_DIA.map((letra, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return { numero: date.getDate(), letra, isToday: mismoDia(date, hoy), date };
  });
}

function etiquetaFecha(fecha: Date, hoy: Date): string {
  const hora = fecha.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  const dia = mismoDia(fecha, hoy) ? 'Hoy' : DIAS[fecha.getDay()];
  return `${dia}, ${hora}`;
}

export default function CalendarioScreen() {
  const today = useMemo(() => new Date(), []);
  const [weekOffset, setWeekOffset] = useState(0);

  const referencia = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [today, weekOffset]);

  const weekDays = useMemo(() => getWeekDays(referencia, today), [referencia, today]);

  const todayIndex = weekDays.findIndex((d) => d.isToday);
  const [selectedIndex, setSelectedIndex] = useState(
    getWeekDays(today, today).findIndex((d) => d.isToday)
  );

  const diaSeleccionado = weekDays[selectedIndex] ?? weekDays[0];
  const mesActual = MESES[diaSeleccionado.date.getMonth()];

  const cambiarSemana = (delta: number) => {
    const nuevo = weekOffset + delta;
    setWeekOffset(nuevo);
    // En la semana actual se selecciona hoy; en otras, el lunes
    setSelectedIndex(nuevo === 0 ? Math.max(getWeekDays(today, today).findIndex((d) => d.isToday), 0) : 0);
  };

  // ── Datos reales ──────────────────────────────────────────────────────────
  const [clases, setClases] = useState<ClaseDTO[]>([]);
  const [reservas, setReservas] = useState<ReservaDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [clasesData, reservasData] = await Promise.all([getClases(), getMisReservas()]);
      setClases(clasesData);
      setReservas(reservasData);
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error, 'No se pudieron cargar tus reservas.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Recarga cada vez que se entra a la pestaña (por si reservó/canceló en otra)
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const reservasDelDia = useMemo(
    () =>
      clases
        .filter((c) => c.reservadaPorMi && mismoDia(new Date(c.fechaHoraInicio), diaSeleccionado.date))
        .sort((a, b) => new Date(a.fechaHoraInicio).getTime() - new Date(b.fechaHoraInicio).getTime()),
    [clases, diaSeleccionado]
  );

  const handleCancelar = (clase: ClaseDTO) => {
    const reserva = reservas.find((r) => r.claseId === clase.id && r.estado === 'CONFIRMADA');
    if (!reserva) {
      Alert.alert('Error', 'No se encontró la reserva. Desliza para actualizar.');
      return;
    }
    Alert.alert('Cancelar reserva', '¿Seguro que deseas cancelar tu asistencia a esta clase?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Sí, cancelar',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancelarReserva(reserva.id);
            await cancelarRecordatorioClase(reserva.id);
            Alert.alert('Reserva cancelada', 'Se ha liberado tu cupo.');
            cargar();
          } catch (error) {
            Alert.alert('Error', getErrorMessage(error, 'No se pudo cancelar la reserva.'));
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              cargar();
            }}
            tintColor="#FFFFFF"
          />
        }
      >
        <Text style={styles.quote}>
          “CREA UNA MENTALIDAD FUERTE, EL CUERPO SEGUIRÁ”
        </Text>

        {/* Header de mes con navegación de semanas */}
        <View style={styles.monthRow}>
          <Text style={styles.monthTitle}>{mesActual}</Text>
          <View style={styles.monthNav}>
            <TouchableOpacity
              style={styles.monthNavButton}
              activeOpacity={0.7}
              onPress={() => cambiarSemana(-1)}
            >
              <Ionicons name="chevron-back" size={18} color="#1A1A2E" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.monthNavButton}
              activeOpacity={0.7}
              onPress={() => cambiarSemana(1)}
            >
              <Ionicons name="chevron-forward" size={18} color="#1A1A2E" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Tira de días de la semana */}
        <View style={styles.weekRow}>
          {weekDays.map((day, index) => {
            const isSelected = index === selectedIndex;
            return (
              <TouchableOpacity
                key={`${day.letra}-${day.numero}`}
                style={styles.dayColumn}
                onPress={() => setSelectedIndex(index)}
                activeOpacity={0.7}
              >
                <Text style={styles.dayLetter}>{day.letra}</Text>
                <View style={[styles.dayCircle, isSelected && styles.dayCircleActive]}>
                  <Text style={[styles.dayNumber, isSelected && styles.dayNumberActive]}>
                    {day.numero}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Lista de reservas confirmadas del día seleccionado */}
        <Text style={styles.sectionTitle}>Mis Reservas Confirmadas</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#60a5fa" style={styles.loader} />
        ) : reservasDelDia.length === 0 ? (
          <Text style={styles.emptyText}>No tienes reservas para este día.</Text>
        ) : (
          reservasDelDia.map((clase) => (
            <SessionCard
              key={clase.id}
              dateTimeLabel={etiquetaFecha(new Date(clase.fechaHoraInicio), today)}
              title={clase.titulo}
              subtitle={`${clase.nombreEntrenador} • ${clase.sala}`}
              status="confirmada"
              buttonLabel="Cancelar"
              onPressButton={() => handleCancelar(clase)}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type Styles = {
  container: ViewStyle;
  content: ViewStyle;
  quote: TextStyle;
  monthRow: ViewStyle;
  monthTitle: TextStyle;
  monthNav: ViewStyle;
  monthNavButton: ViewStyle;
  weekRow: ViewStyle;
  dayColumn: ViewStyle;
  dayLetter: TextStyle;
  dayCircle: ViewStyle;
  dayCircleActive: ViewStyle;
  dayNumber: TextStyle;
  dayNumberActive: TextStyle;
  sectionTitle: TextStyle;
  emptyText: TextStyle;
  loader: ViewStyle;
};

const styles = StyleSheet.create<Styles>({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120, // deja espacio para el CustomTabBar flotante
  },
  quote: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.45)',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  monthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  monthNav: {
    flexDirection: 'row',
    gap: 8,
  },
  monthNavButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  dayColumn: {
    alignItems: 'center',
  },
  dayLetter: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    marginBottom: 8,
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleActive: {
    backgroundColor: '#2ECC71',
  },
  dayNumber: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  dayNumberActive: {
    color: '#1A1A2E',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 14,
  },
  emptyText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    marginTop: 8,
  },
  loader: {
    marginTop: 24,
  },
});
