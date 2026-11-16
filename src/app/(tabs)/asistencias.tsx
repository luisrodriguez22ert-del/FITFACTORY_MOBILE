import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Dimensions, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';

import SegmentedControl from '../../components/componentes/SegmentedControl';
import BarChart, { BarPoint } from '../../components/componentes/BarChart';
import CircularGauge from '../../components/componentes/CircularGauge';
import MiniMetricCard from '../../components/componentes/MiniMetricCard';
import { obtenerHistorialAsistencias, obtenerEstadisticasAsistencias } from '../../services/accesoService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SCREEN_HORIZONTAL_PADDING = 20;
const CARD_HORIZONTAL_PADDING = 20;
const CHART_WIDTH = SCREEN_WIDTH - SCREEN_HORIZONTAL_PADDING * 2 - CARD_HORIZONTAL_PADDING * 2 - 90; // deja espacio al gauge

const PERIODOS = ['Day', 'Week', 'Month'];
const PERIODOS_API_MAP = ['day', 'week', 'month'];

export default function AsistenciasScreen() {
  const [periodoIndex, setPeriodoIndex] = useState(1); // default 'Week'

  const periodoActual = PERIODOS_API_MAP[periodoIndex] || 'week';

  // Query de estadísticas
  const {
    data: stats,
    isLoading: loadingStats,
    isError: errorStats,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['asistencias', 'stats', periodoActual],
    queryFn: () => obtenerEstadisticasAsistencias(periodoActual),
  });

  // Query de historial de accesos
  const {
    data: historial,
    isLoading: loadingHistorial,
    isError: errorHistorial,
    refetch: refetchHistorial,
  } = useQuery({
    queryKey: ['asistencias', 'historial'],
    queryFn: () => obtenerHistorialAsistencias(),
  });

  const isLoading = loadingStats || loadingHistorial;
  const isError = errorStats || errorHistorial;

  // Fecha actual formateada
  const fechaHoyLabel = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString('es-ES', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    });
  }, []);

  // Gráfico de barras semanal
  const { chartData, highlightIndex } = useMemo(() => {
    if (!stats?.distribucionSemanal || stats.distribucionSemanal.length === 0) {
      const defaultBars: BarPoint[] = [
        { label: 'Mon', value: 0 },
        { label: 'Tue', value: 0 },
        { label: 'Wed', value: 0 },
        { label: 'Thurs', value: 0 },
        { label: 'Fri', value: 0 },
        { label: 'Sat', value: 0 },
        { label: 'Sun', value: 0 },
      ];
      return { chartData: defaultBars, highlightIndex: -1 };
    }

    // Día de hoy para resaltar
    const hoyIso = new Date().toISOString().slice(0, 10);
    let todayIdx = -1;

    const bars: BarPoint[] = stats.distribucionSemanal.map((d, idx) => {
      if (d.fecha === hoyIso) todayIdx = idx;
      // Escalar valor para el BarChart (100% si asistió al menos 1 vez)
      const val = d.asistencias > 0 ? Math.min(100, d.asistencias * 50) : 0;
      return {
        label: d.dia,
        value: val,
      };
    });

    return { chartData: bars, highlightIndex: todayIdx >= 0 ? todayIdx : undefined };
  }, [stats]);

  const tasaCumplimiento = stats ? stats.tasaAsistenciaSemanal : 0;

  const handleRetry = () => {
    refetchStats();
    refetchHistorial();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header: título + fecha + resumen accesos */}
        <View style={styles.headerRow}>
          <View style={styles.headerTextWrapper}>
            <Text style={styles.dateLabel}>{fechaHoyLabel.toUpperCase()}</Text>
            <Text style={styles.title}>Control de Asistencia y Métricas</Text>
          </View>

          <View style={styles.ausentismoBadge}>
            <View style={styles.ausentismoTextWrapper}>
              <Text style={styles.ausentismoAntes}>
                {stats ? `${stats.totalPermitidos} accesos` : '—'}
              </Text>
              <Text style={styles.ausentismoLabel}>Asistencias</Text>
            </View>
            <Ionicons name="checkmark-circle" size={16} color="#4ADE80" />
          </View>
        </View>

        {/* Segmented control: Day / Week / Month */}
        <View style={styles.segmentedWrapper}>
          <SegmentedControl
            options={PERIODOS}
            selectedIndex={periodoIndex}
            onChangeIndex={setPeriodoIndex}
          />
        </View>

        {/* Estado de carga */}
        {isLoading && (
          <View style={styles.centerState}>
            <ActivityIndicator size="small" color="#FF2D55" />
            <Text style={styles.stateText}>Cargando asistencias reales...</Text>
          </View>
        )}

        {/* Estado de error con reintento */}
        {isError && !isLoading && (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={24} color="#EF4444" />
            <Text style={styles.errorText}>No se pudieron cargar las asistencias.</Text>
            <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
              <Text style={styles.retryButtonText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Card: Asistencia Semanal */}
        {!isLoading && !isError && (
          <>
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Asistencia Semanal (%)</Text>
              <Text style={styles.chartSubtitle}>
                Tasa de cumplimiento: {tasaCumplimiento}%
              </Text>

              <View style={styles.chartRow}>
                <BarChart
                  data={chartData}
                  width={CHART_WIDTH}
                  highlightIndex={highlightIndex}
                />
                <CircularGauge percentage={tasaCumplimiento} size={72} strokeWidth={7} color="#2ECC71" />
              </View>
            </View>

            {/* Mini-cards: Estadísticas del período */}
            <View style={styles.metricsRow}>
              <MiniMetricCard
                icon="shield-checkmark-outline"
                title={`Accesos permitidos (${PERIODOS[periodoIndex]})`}
                value={String(stats?.totalPermitidos ?? 0)}
                description="Ingresos validados al gym"
              />
              <MiniMetricCard
                icon="time-outline"
                title={`Rechazados / Expirados`}
                value={String(stats?.totalDenegados ?? 0)}
                description="Accesos no concedidos"
              />
            </View>

            {/* Historial reciente de asistencias / validaciones QR */}
            <View style={styles.historialSection}>
              <Text style={styles.sectionTitle}>Historial de Accesos Recientes</Text>

              {(!historial || historial.length === 0) ? (
                <View style={styles.emptyHistorial}>
                  <Ionicons name="calendar-outline" size={32} color="rgba(255,255,255,0.2)" />
                  <Text style={styles.emptyText}>Aún no tienes asistencias registradas</Text>
                  <Text style={styles.emptySubtext}>Escanea tu código QR en el acceso para registrar ingresos.</Text>
                </View>
              ) : (
                historial.slice(0, 10).map((item) => {
                  const fechaObj = new Date(item.fechaHoraAcceso);
                  const fechaLegible = fechaObj.toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  });
                  const horaLegible = fechaObj.toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <View key={item.id} style={styles.historialItem}>
                      <View style={[styles.statusIcon, { backgroundColor: item.accesoPermitido ? 'rgba(74, 222, 128, 0.15)' : 'rgba(239, 68, 68, 0.15)' }]}>
                        <Ionicons
                          name={item.accesoPermitido ? "checkmark" : "close"}
                          size={18}
                          color={item.accesoPermitido ? "#4ADE80" : "#EF4444"}
                        />
                      </View>
                      <View style={styles.itemInfo}>
                        <Text style={styles.itemTitle}>
                          {item.accesoPermitido ? 'Ingreso Exitoso' : 'Acceso Denegado'}
                        </Text>
                        <Text style={styles.itemObservacion}>
                          {item.observacion || (item.accesoPermitido ? 'Validación QR' : 'No permitido')}
                        </Text>
                      </View>
                      <View style={styles.itemTime}>
                        <Text style={styles.itemDateText}>{fechaLegible}</Text>
                        <Text style={styles.itemHourText}>{horaLegible}</Text>
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type Styles = {
  container: ViewStyle;
  content: ViewStyle;
  headerRow: ViewStyle;
  headerTextWrapper: ViewStyle;
  dateLabel: TextStyle;
  title: TextStyle;
  ausentismoBadge: ViewStyle;
  ausentismoTextWrapper: ViewStyle;
  ausentismoAntes: TextStyle;
  ausentismoLabel: TextStyle;
  segmentedWrapper: ViewStyle;
  chartCard: ViewStyle;
  chartTitle: TextStyle;
  chartSubtitle: TextStyle;
  chartRow: ViewStyle;
  metricsRow: ViewStyle;
  centerState: ViewStyle;
  stateText: TextStyle;
  errorCard: ViewStyle;
  errorText: TextStyle;
  retryButton: ViewStyle;
  retryButtonText: TextStyle;
  historialSection: ViewStyle;
  sectionTitle: TextStyle;
  emptyHistorial: ViewStyle;
  emptyText: TextStyle;
  emptySubtext: TextStyle;
  historialItem: ViewStyle;
  statusIcon: ViewStyle;
  itemInfo: ViewStyle;
  itemTitle: TextStyle;
  itemObservacion: TextStyle;
  itemTime: ViewStyle;
  itemDateText: TextStyle;
  itemHourText: TextStyle;
};

const styles = StyleSheet.create<Styles>({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  content: {
    paddingHorizontal: SCREEN_HORIZONTAL_PADDING,
    paddingTop: 12,
    paddingBottom: 120, // deja espacio para el CustomTabBar flotante
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerTextWrapper: {
    flex: 1,
    paddingRight: 12,
  },
  dateLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 24,
  },
  ausentismoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ausentismoTextWrapper: {
    alignItems: 'flex-end',
  },
  ausentismoAntes: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
  },
  ausentismoLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  segmentedWrapper: {
    marginBottom: 20,
  },
  chartCard: {
    backgroundColor: '#F5F3EF',
    borderRadius: 24,
    padding: CARD_HORIZONTAL_PADDING,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 2,
  },
  chartSubtitle: {
    fontSize: 12,
    color: 'rgba(26,26,46,0.5)',
    marginBottom: 16,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  centerState: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateText: {
    color: 'rgba(255,255,255,0.6)',
    marginTop: 8,
    fontSize: 13,
  },
  errorCard: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    marginVertical: 8,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12,
  },
  historialSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  emptyHistorial: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  emptyText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  emptySubtext: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  historialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  statusIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  itemObservacion: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11,
    marginTop: 2,
  },
  itemTime: {
    alignItems: 'flex-end',
  },
  itemDateText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '500',
  },
  itemHourText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    marginTop: 2,
  },
});
