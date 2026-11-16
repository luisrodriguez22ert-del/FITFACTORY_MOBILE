import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ResumenSesionDTO } from '../../types/entrenamiento.types';

interface Props {
  visible: boolean;
  resumen: ResumenSesionDTO | null;
  onClose: () => void;
}

export default function WorkoutSummaryModal({ visible, resumen, onClose }: Props) {
  if (!resumen) return null;

  const minutos = Math.floor(resumen.duracionSegundos / 60);
  const segundos = resumen.duracionSegundos % 60;
  const tiempoFormateado = `${minutos}m ${segundos}s`;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.content}>
          {/* Header Icon */}
          <View style={styles.trophyCircle}>
            <Ionicons name="trophy" size={40} color="#f59e0b" />
          </View>

          <Text style={styles.title}>¡Sesión Completada!</Text>
          <Text style={styles.subtitle}>
            Excelente esfuerzo hoy. Tus marcas han sido guardadas.
          </Text>

          {/* Estadísticas clave */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="time-outline" size={20} color="#60a5fa" />
              <Text style={styles.statVal}>{tiempoFormateado}</Text>
              <Text style={styles.statLabel}>Duración</Text>
            </View>

            <View style={styles.statCard}>
              <Ionicons name="barbell-outline" size={20} color="#4ade80" />
              <Text style={styles.statVal}>
                {resumen.volumenTotalKg.toLocaleString('es-ES')} kg
              </Text>
              <Text style={styles.statLabel}>Volumen Total</Text>
            </View>

            <View style={styles.statCard}>
              <Ionicons name="checkmark-done" size={20} color="#a78bfa" />
              <Text style={styles.statVal}>{resumen.totalSeries}</Text>
              <Text style={styles.statLabel}>Series Realizadas</Text>
            </View>

            <View style={styles.statCard}>
              <Ionicons name="fitness-outline" size={20} color="#f472b6" />
              <Text style={styles.statVal}>{resumen.totalEjercicios}</Text>
              <Text style={styles.statLabel}>Ejercicios</Text>
            </View>
          </View>

          {/* Sección de Récords Personales (PRs) */}
          {resumen.recordsPersonales > 0 && (
            <View style={styles.prContainer}>
              <View style={styles.prHeader}>
                <Ionicons name="flame" size={18} color="#f59e0b" />
                <Text style={styles.prTitle}>
                  {resumen.recordsPersonales}{' '}
                  {resumen.recordsPersonales === 1 ? 'Nuevo Récord' : 'Nuevos Récords'}{' '}
                  (PR)
                </Text>
              </View>
              <ScrollView style={{ maxHeight: 110 }}>
                {resumen.detallesRecords.map((detalle, idx) => (
                  <View key={idx} style={styles.prItem}>
                    <Ionicons name="ribbon-outline" size={14} color="#f59e0b" />
                    <Text style={styles.prItemText}>{detalle}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Botón de cierre */}
          <TouchableOpacity style={styles.btnPrimary} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.btnPrimaryText}>Guardar y Salir</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 15, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    width: '100%',
    backgroundColor: '#111827',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  trophyCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 10,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    width: '100%',
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  statVal: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 6,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '500',
  },
  prContainer: {
    width: '100%',
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.25)',
  },
  prHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  prTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#f59e0b',
  },
  prItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
  },
  prItemText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
  },
  btnPrimary: {
    width: '100%',
    backgroundColor: '#1a4aff',
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: 'center',
  },
  btnPrimaryText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
