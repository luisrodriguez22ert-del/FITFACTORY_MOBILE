import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { Alert } from '../../lib/alert';
import { Ionicons } from '@expo/vector-icons';
import type { RutinaDTO } from '../../types/rutinas.types';
import type { ResumenSesionDTO } from '../../types/entrenamiento.types';
import { useLiveWorkoutStore } from '../../store/liveWorkoutStore';
import { finalizarSesionService } from '../../services/entrenamientoService';
import LiveExerciseCard from './LiveExerciseCard';
import WorkoutRestTimer from './WorkoutRestTimer';
import WorkoutSummaryModal from './WorkoutSummaryModal';

interface Props {
  visible: boolean;
  rutina: RutinaDTO | null;
  onClose: () => void;
  onSesionTerminada: () => void;
}

export default function LiveWorkoutModal({
  visible,
  rutina,
  onClose,
  onSesionTerminada,
}: Props) {
  const sesionActiva = useLiveWorkoutStore((s) => s.sesionActiva);
  const segundosTranscurridos = useLiveWorkoutStore((s) => s.segundosTranscurridos);
  const incrementarSegundos = useLiveWorkoutStore((s) => s.incrementarSegundos);
  const limpiarSesion = useLiveWorkoutStore((s) => s.limpiarSesion);

  const [finalizando, setFinalizando] = useState(false);
  const [resumen, setResumen] = useState<ResumenSesionDTO | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  // Contador de tiempo de la sesión
  useEffect(() => {
    if (!visible || !sesionActiva) return;

    const timer = setInterval(() => {
      incrementarSegundos();
    }, 1000);

    return () => clearInterval(timer);
  }, [visible, sesionActiva, incrementarSegundos]);

  const formatearTiempo = (totalSegs: number) => {
    const horas = Math.floor(totalSegs / 3600);
    const minutos = Math.floor((totalSegs % 3600) / 60);
    const segundos = totalSegs % 60;

    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

    if (horas > 0) {
      return `${horas}:${pad(minutos)}:${pad(segundos)}`;
    }
    return `${pad(minutos)}:${pad(segundos)}`;
  };

  const handleFinalizar = () => {
    if (!sesionActiva) return;

    Alert.alert(
      'Finalizar Entrenamiento',
      '¿Estás seguro de que deseas terminar tu sesión y guardar tu rendimiento?',
      [
        { text: 'Continuar Entrenando', style: 'cancel' },
        {
          text: 'Sí, Finalizar',
          style: 'default',
          onPress: async () => {
            try {
              setFinalizando(true);
              const data = await finalizarSesionService(sesionActiva.id, {
                duracionSegundos: segundosTranscurridos,
              });
              setResumen(data);
              setShowSummaryModal(true);
              limpiarSesion();
              onSesionTerminada();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'No se pudo finalizar la sesión');
            } finally {
              setFinalizando(false);
            }
          },
        },
      ]
    );
  };

  if (!visible || !sesionActiva) {
    return (
      <WorkoutSummaryModal
        visible={showSummaryModal}
        resumen={resumen}
        onClose={() => {
          setShowSummaryModal(false);
          setResumen(null);
        }}
      />
    );
  }

  // Lista de ejercicios a mostrar
  const ejercicios = rutina?.ejercicios || [];

  return (
    <>
      <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
        <SafeAreaView style={styles.root}>
          <StatusBar barStyle="light-content" />

          {/* Encabezado fijo superior */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.btnMinimize} activeOpacity={0.7}>
              <Ionicons name="chevron-down" size={24} color="#ffffff" />
            </TouchableOpacity>

            <View style={styles.headerCenter}>
              <Text style={styles.rutinaTitle} numberOfLines={1}>
                {rutina?.titulo || 'Entrenamiento en Vivo'}
              </Text>
              <View style={styles.metricsRow}>
                <View style={styles.metricItem}>
                  <Ionicons name="time-outline" size={14} color="#60a5fa" />
                  <Text style={styles.metricText}>{formatearTiempo(segundosTranscurridos)}</Text>
                </View>
                <View style={styles.metricDot} />
                <View style={styles.metricItem}>
                  <Ionicons name="barbell-outline" size={14} color="#4ade80" />
                  <Text style={styles.metricText}>
                    {sesionActiva.volumenTotalKg.toLocaleString('es-ES')} kg
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              onPress={handleFinalizar}
              style={[styles.btnFinish, finalizando && { opacity: 0.6 }]}
              disabled={finalizando}
              activeOpacity={0.8}
            >
              {finalizando ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.btnFinishText}>Terminar</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Lista de Ejercicios */}
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {ejercicios.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No hay ejercicios asignados en esta rutina.</Text>
              </View>
            ) : (
              ejercicios.map((ej) => (
                <LiveExerciseCard
                  key={ej.id}
                  ejercicio={ej}
                  sesionId={sesionActiva.id}
                />
              ))
            )}
          </ScrollView>

          {/* Temporizador de descanso flotante */}
          <WorkoutRestTimer />
        </SafeAreaView>
      </Modal>

      {/* Modal de resumen post-entrenamiento */}
      <WorkoutSummaryModal
        visible={showSummaryModal}
        resumen={resumen}
        onClose={() => {
          setShowSummaryModal(false);
          setResumen(null);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0a101d',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  btnMinimize: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 12,
  },
  rutinaTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13,
    fontWeight: '600',
  },
  metricDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  btnFinish: {
    backgroundColor: '#1a4aff',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
  },
  btnFinishText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 120, // Espacio para el temporizador flotante
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
  },
});
