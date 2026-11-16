import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Alert } from '../../lib/alert';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getMiRutina } from '../../services/rutinaService';
import type { RutinaDTO, EjercicioDTO } from '../../types/rutinas.types';
import {
  iniciarSesionService,
  getSesionActivaService,
  getHistorialSesionesService,
} from '../../services/entrenamientoService';
import type { SesionEntrenamientoDTO } from '../../types/entrenamiento.types';
import { useLiveWorkoutStore } from '../../store/liveWorkoutStore';
import LiveWorkoutModal from '../../components/training/LiveWorkoutModal';
import WorkoutRestTimer from '../../components/training/WorkoutRestTimer';
import ExerciseDetailModal from '../../components/training/ExerciseDetailModal';

export default function RutinasScreen() {
  const insets = useSafeAreaInsets();

  const sesionActiva = useLiveWorkoutStore((s) => s.sesionActiva);
  const setSesionActiva = useLiveWorkoutStore((s) => s.setSesionActiva);
  const segundosTranscurridos = useLiveWorkoutStore((s) => s.segundosTranscurridos);

  const [rutinas, setRutinas] = useState<RutinaDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rutinaActiva, setRutinaActiva] = useState<RutinaDTO | null>(null);

  // Pestaña principal: Rutina vs Historial
  const [tabSeccion, setTabSeccion] = useState<'RUTINA' | 'HISTORIAL'>('RUTINA');
  const [historialSesiones, setHistorialSesiones] = useState<SesionEntrenamientoDTO[]>([]);
  const [sesionExpandidaId, setSesionExpandidaId] = useState<number | null>(null);

  // Modales
  const [isLiveWorkoutOpen, setIsLiveWorkoutOpen] = useState(false);
  const [iniciandoSesion, setIniciandoSesion] = useState(false);
  const [selectedExerciseModal, setSelectedExerciseModal] = useState<any | null>(null);

  const fetchData = async () => {
    try {
      const [rutinasData, activaData, historialData] = await Promise.all([
        getMiRutina(),
        getSesionActivaService(),
        getHistorialSesionesService().catch(() => []),
      ]);

      setRutinas(rutinasData);
      if (rutinasData.length > 0) {
        setRutinaActiva(rutinasData[0]);
      } else {
        setRutinaActiva(null);
      }

      if (activaData) {
        setSesionActiva(activaData);
      }

      setHistorialSesiones(historialData);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const formatearTiempo = (totalSegs: number) => {
    const mins = Math.floor(totalSegs / 60);
    const secs = totalSegs % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleIniciarEntrenamiento = async () => {
    if (!rutinaActiva) return;

    // Si ya hay una sesión activa, simplemente abrimos el modal
    if (sesionActiva) {
      setIsLiveWorkoutOpen(true);
      return;
    }

    try {
      setIniciandoSesion(true);
      const sesion = await iniciarSesionService({ rutinaId: rutinaActiva.id });
      setSesionActiva(sesion);
      setIsLiveWorkoutOpen(true);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo iniciar la sesión de entrenamiento');
    } finally {
      setIniciandoSesion(false);
    }
  };

  const renderEjercicio = (ejercicio: EjercicioDTO, index: number) => {
    return (
      <TouchableOpacity
        key={ejercicio.id}
        style={styles.ejercicioCard}
        activeOpacity={0.8}
        onPress={() => {
          setSelectedExerciseModal({
            id: ejercicio.id,
            nombre: ejercicio.nombre,
            grupoMuscular: ejercicio.grupoMuscular,
            detalles: {
              series: ejercicio.series,
              repeticiones: ejercicio.repeticiones,
              descansoSegundos: ejercicio.descansoSegundos,
            },
            instrucciones: ejercicio.instrucciones
              ? [ejercicio.instrucciones]
              : ['Mantén la espalda recta y controla la fase excéntrica.'],
          });
        }}
      >
        <View style={styles.ejercicioHeader}>
          <View style={styles.ejercicioLeft}>
            <View style={styles.ejercicioNumberBox}>
              <Text style={styles.ejercicioNumber}>{index + 1}</Text>
            </View>
            <View>
              <Text style={styles.ejercicioName}>{ejercicio.nombre}</Text>
              <Text style={styles.ejercicioGroup}>{ejercicio.grupoMuscular || 'General'}</Text>
            </View>
          </View>

          <Ionicons name="information-circle-outline" size={22} color="rgba(255,255,255,0.4)" />
        </View>

        <View style={styles.ejercicioStats}>
          <View style={styles.statBox}>
            <Ionicons name="repeat" size={14} color="rgba(255,255,255,0.5)" />
            <Text style={styles.statText}>
              {ejercicio.series} x {ejercicio.repeticiones}
            </Text>
          </View>

          {ejercicio.descansoSegundos && (
            <View style={styles.statBox}>
              <Ionicons name="timer-outline" size={14} color="rgba(255,255,255,0.5)" />
              <Text style={styles.statText}>{ejercicio.descansoSegundos}s</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#1a4aff" />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Encabezado Principal */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Text style={styles.headerTitle}>Mi Entrenamiento</Text>
        <Text style={styles.headerSubtitle}>
          {rutinaActiva ? 'Sigue tu plan asignado' : 'Sin plan activo'}
        </Text>
      </View>

      {/* Selector de Sección: Rutina Asignada vs Historial */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentBtn, tabSeccion === 'RUTINA' && styles.segmentBtnActive]}
          onPress={() => setTabSeccion('RUTINA')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="barbell-outline"
            size={16}
            color={tabSeccion === 'RUTINA' ? '#ffffff' : 'rgba(255,255,255,0.5)'}
          />
          <Text
            style={[
              styles.segmentText,
              tabSeccion === 'RUTINA' && styles.segmentTextActive,
            ]}
          >
            Mi Rutina
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentBtn, tabSeccion === 'HISTORIAL' && styles.segmentBtnActive]}
          onPress={() => setTabSeccion('HISTORIAL')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="time-outline"
            size={16}
            color={tabSeccion === 'HISTORIAL' ? '#ffffff' : 'rgba(255,255,255,0.5)'}
          />
          <Text
            style={[
              styles.segmentText,
              tabSeccion === 'HISTORIAL' && styles.segmentTextActive,
            ]}
          >
            Historial ({historialSesiones.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Banner de Sesión Activa si está en curso */}
      {sesionActiva && (
        <TouchableOpacity
          style={styles.activeSessionBanner}
          onPress={() => setIsLiveWorkoutOpen(true)}
          activeOpacity={0.85}
        >
          <View style={styles.pulseDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.activeBannerTitle}>
              Sesión en Curso • {formatearTiempo(segundosTranscurridos)}
            </Text>
            <Text style={styles.activeBannerSubtitle}>
              {sesionActiva.rutinaTitulo || 'Entrenamiento Libre'} •{' '}
              {sesionActiva.volumenTotalKg} kg levantados
            </Text>
          </View>
          <View style={styles.activeBannerBtn}>
            <Text style={styles.activeBannerBtnText}>Reanudar</Text>
            <Ionicons name="chevron-forward" size={16} color="#ffffff" />
          </View>
        </TouchableOpacity>
      )}

      {tabSeccion === 'RUTINA' ? (
        <>
          {/* Selector de días/rutinas */}
          {rutinas.length > 1 && (
            <View style={styles.tabsContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
              >
                {rutinas.map((rutina, idx) => {
                  const isActive = rutinaActiva?.id === rutina.id;
                  return (
                    <TouchableOpacity
                      key={rutina.id}
                      style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                      onPress={() => setRutinaActiva(rutina)}
                    >
                      <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                        {rutina.diaSemana || `Día ${idx + 1}`}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          <ScrollView
            contentContainerStyle={styles.scroll}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#1a4aff"
              />
            }
          >
            {rutinaActiva ? (
              <>
                {/* Tarjeta de Rutina con botón Iniciar */}
                <View style={styles.rutinaCard}>
                  <View style={styles.rutinaInfo}>
                    <Text style={styles.rutinaTitle}>{rutinaActiva.titulo}</Text>
                    <Text style={styles.rutinaObj}>
                      {rutinaActiva.objetivo || 'Rutina General'}
                    </Text>
                    <View style={styles.entrenadorBadge}>
                      <Ionicons name="person" size={12} color="#60a5fa" />
                      <Text style={styles.entrenadorText}>
                        Asignado por {rutinaActiva.nombreEntrenador}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.btnStartWorkout,
                      iniciandoSesion && { opacity: 0.7 },
                    ]}
                    onPress={handleIniciarEntrenamiento}
                    disabled={iniciandoSesion}
                    activeOpacity={0.85}
                  >
                    {iniciandoSesion ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <>
                        <Ionicons
                          name={sesionActiva ? 'play' : 'flame'}
                          size={20}
                          color="#ffffff"
                        />
                        <Text style={styles.btnStartText}>
                          {sesionActiva ? 'Continuar Entrenamiento' : 'Comenzar Entrenamiento'}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>

                {/* Lista de ejercicios para consultar técnica */}
                <View style={styles.ejerciciosHeader}>
                  <Text style={styles.ejerciciosTitle}>Ejercicios de la sesión</Text>
                  <Text style={styles.ejerciciosCount}>
                    {rutinaActiva.ejercicios.length} ejercicios
                  </Text>
                </View>

                <View style={styles.ejerciciosList}>
                  {rutinaActiva.ejercicios.map((ej, idx) => renderEjercicio(ej, idx))}
                </View>
              </>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="barbell-outline" size={64} color="rgba(255,255,255,0.1)" />
                <Text style={styles.emptyTitle}>Sin rutina asignada</Text>
                <Text style={styles.emptySubtitle}>
                  Consulta con tu entrenador para que te asigne un plan de entrenamiento.
                </Text>
              </View>
            )}
          </ScrollView>
        </>
      ) : (
        /* Vista de Historial de Sesiones */
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#1a4aff"
            />
          }
        >
          {historialSesiones.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="time-outline" size={64} color="rgba(255,255,255,0.1)" />
              <Text style={styles.emptyTitle}>Sin historial registrado</Text>
              <Text style={styles.emptySubtitle}>
                Tus sesiones completadas aparecerán aquí con el volumen levantado y duración real.
              </Text>
            </View>
          ) : (
            <View style={{ paddingHorizontal: 20, gap: 14 }}>
              {historialSesiones.map((ses) => {
                const isExpanded = sesionExpandidaId === ses.id;
                const durMinutos = ses.duracionSegundos
                  ? Math.round(ses.duracionSegundos / 60)
                  : 0;

                const fechaFormateada = new Date(ses.fechaInicio).toLocaleDateString(
                  'es-ES',
                  {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }
                );

                return (
                  <View key={ses.id} style={styles.historialCard}>
                    <TouchableOpacity
                      style={styles.historialHeader}
                      onPress={() =>
                        setSesionExpandidaId(isExpanded ? null : ses.id)
                      }
                      activeOpacity={0.7}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.historialFecha}>{fechaFormateada}</Text>
                        <Text style={styles.historialTitulo}>
                          {ses.rutinaTitulo || 'Entrenamiento Libre'}
                        </Text>
                      </View>
                      <View style={styles.historialBadgeFinalizada}>
                        <Ionicons name="checkmark-circle" size={14} color="#4ade80" />
                        <Text style={styles.historialBadgeText}>Finalizada</Text>
                      </View>
                    </TouchableOpacity>

                    {/* Métricas clave */}
                    <View style={styles.historialMetrics}>
                      <View style={styles.historialMetricBox}>
                        <Ionicons name="time-outline" size={14} color="#60a5fa" />
                        <Text style={styles.historialMetricVal}>{durMinutos} min</Text>
                      </View>

                      <View style={styles.historialMetricBox}>
                        <Ionicons name="barbell-outline" size={14} color="#4ade80" />
                        <Text style={styles.historialMetricVal}>
                          {ses.volumenTotalKg.toLocaleString('es-ES')} kg
                        </Text>
                      </View>

                      <View style={styles.historialMetricBox}>
                        <Ionicons name="layers-outline" size={14} color="#a78bfa" />
                        <Text style={styles.historialMetricVal}>
                          {ses.totalSeries} series
                        </Text>
                      </View>
                    </View>

                    {/* Desglose de series si está expandida */}
                    {isExpanded && ses.series && ses.series.length > 0 && (
                      <View style={styles.seriesDesglose}>
                        <Text style={styles.desgloseTitulo}>Desglose de Series:</Text>
                        {ses.series.map((s, idx) => (
                          <View key={s.id || idx} style={styles.desgloseRow}>
                            <Text style={styles.desgloseNombre}>
                              {s.nombreEjercicio} (S{s.numeroSerie})
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                              <Text style={styles.desgloseVal}>
                                {s.pesoKg}kg × {s.repeticiones}
                              </Text>
                              {s.esRecordPersonal && (
                                <Ionicons name="ribbon" size={14} color="#f59e0b" />
                              )}
                            </View>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}

      {/* Modal de Entrenamiento en Vivo */}
      <LiveWorkoutModal
        visible={isLiveWorkoutOpen}
        rutina={rutinaActiva}
        onClose={() => setIsLiveWorkoutOpen(false)}
        onSesionTerminada={() => {
          setIsLiveWorkoutOpen(false);
          fetchData();
        }}
      />

      {/* Modal de Detalle de Ejercicio */}
      <ExerciseDetailModal
        visible={!!selectedExerciseModal}
        ejercicio={selectedExerciseModal}
        onClose={() => setSelectedExerciseModal(null)}
      />

      {/* Temporizador de Descanso flotante */}
      <WorkoutRestTimer />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0a101d' },
  header: { paddingHorizontal: 24, paddingBottom: 16 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#ffffff' },
  headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 4 },

  segmentContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: '#1a4aff',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.5)',
  },
  segmentTextActive: {
    color: '#ffffff',
    fontWeight: 'bold',
  },

  activeSessionBanner: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: 'rgba(26, 74, 255, 0.15)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1a4aff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pulseDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4ade80',
  },
  activeBannerTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  activeBannerSubtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginTop: 2,
  },
  activeBannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a4aff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  activeBannerBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },

  tabsContainer: { marginBottom: 15 },
  tabBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  tabBtnActive: { backgroundColor: '#1a4aff', borderColor: '#1a4aff' },
  tabText: { color: 'rgba(255,255,255,0.6)', fontWeight: '600' },
  tabTextActive: { color: '#ffffff', fontWeight: 'bold' },

  scroll: { paddingBottom: 110 },

  rutinaCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#111827',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  rutinaInfo: { marginBottom: 16 },
  rutinaTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  rutinaObj: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginBottom: 12 },
  entrenadorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(96, 165, 250, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  entrenadorText: { color: '#60a5fa', fontSize: 12, fontWeight: 'bold', marginLeft: 6 },

  btnStartWorkout: {
    backgroundColor: '#1a4aff',
    borderRadius: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#1a4aff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  btnStartText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  ejerciciosHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  ejerciciosTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  ejerciciosCount: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
  },

  ejerciciosList: { paddingHorizontal: 20, gap: 14 },
  ejercicioCard: {
    backgroundColor: '#111827',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  ejercicioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  ejercicioLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  ejercicioNumberBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  ejercicioNumber: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  ejercicioName: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  ejercicioGroup: { color: 'rgba(255,255,255,0.5)', fontSize: 12 },

  ejercicioStats: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: 'rgba(0,0,0,0.2)',
    padding: 10,
    borderRadius: 12,
  },
  statBox: { flexDirection: 'row', alignItems: 'center' },
  statText: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600', marginLeft: 6 },

  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
  emptySubtitle: { color: 'rgba(255,255,255,0.5)', fontSize: 14, textAlign: 'center', lineHeight: 20 },

  historialCard: {
    backgroundColor: '#111827',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  historialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  historialFecha: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 2,
  },
  historialTitulo: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  historialBadgeFinalizada: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  historialBadgeText: {
    color: '#4ade80',
    fontSize: 11,
    fontWeight: 'bold',
  },
  historialMetrics: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 14,
    padding: 12,
  },
  historialMetricBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  historialMetricVal: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
    fontWeight: '600',
  },
  seriesDesglose: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  desgloseTitulo: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  desgloseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  desgloseNombre: {
    color: '#ffffff',
    fontSize: 13,
  },
  desgloseVal: {
    color: '#60a5fa',
    fontSize: 13,
    fontWeight: '600',
  },
});
