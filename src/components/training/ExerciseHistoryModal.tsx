import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { EvolucionEjercicioResponseDTO } from '../../types/entrenamiento.types';
import { getEvolucionEjercicioService } from '../../services/entrenamientoService';

interface Props {
  visible: boolean;
  ejercicioId?: number | null;
  nombreEjercicio: string;
  onClose: () => void;
}

export default function ExerciseHistoryModal({
  visible,
  ejercicioId,
  nombreEjercicio,
  onClose,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<EvolucionEjercicioResponseDTO | null>(null);

  useEffect(() => {
    if (!visible || !nombreEjercicio) return;

    let isMounted = true;
    setLoading(true);
    getEvolucionEjercicioService(ejercicioId, nombreEjercicio)
      .then((res) => {
        if (isMounted) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [visible, ejercicioId, nombreEjercicio]);

  const formatearFecha = (fechaStr: string) => {
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{nombreEjercicio}</Text>
              <Text style={styles.subtitle}>Historial de Cargas y Evolución</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <Ionicons name="close" size={22} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1a4aff" />
            </View>
          ) : !data || data.series.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="stats-chart-outline" size={48} color="rgba(255,255,255,0.2)" />
              <Text style={styles.emptyTitle}>Sin registros previos</Text>
              <Text style={styles.emptySubtitle}>
                Completa tus primeras series de este ejercicio para ver tu evolución aquí.
              </Text>
            </View>
          ) : (
            <>
              {/* Tarjetas resumen */}
              <View style={styles.summaryRow}>
                <View style={styles.summaryCard}>
                  <Ionicons name="trophy" size={20} color="#f59e0b" />
                  <Text style={styles.summaryVal}>
                    {data.maxPesoHistorico ? `${data.maxPesoHistorico} kg` : '-'}
                  </Text>
                  <Text style={styles.summaryLabel}>Récord Personal (PR)</Text>
                </View>

                <View style={styles.summaryCard}>
                  <Ionicons name="barbell-outline" size={20} color="#60a5fa" />
                  <Text style={styles.summaryVal}>{data.totalSeriesCompletadas}</Text>
                  <Text style={styles.summaryLabel}>Series Válidas</Text>
                </View>
              </View>

              {/* Lista cronológica */}
              <Text style={styles.sectionTitle}>Evolución Serie por Serie</Text>
              <ScrollView style={styles.scrollList} contentContainerStyle={{ paddingBottom: 20 }}>
                {data.series.map((s, idx) => (
                  <View
                    key={s.id || idx}
                    style={[styles.serieCard, s.esRecordPersonal && styles.serieCardPR]}
                  >
                    <View style={styles.serieLeft}>
                      <View style={styles.dateRow}>
                        <Ionicons name="calendar-outline" size={12} color="rgba(255,255,255,0.4)" />
                        <Text style={styles.dateText}>{formatearFecha(s.fechaHora)}</Text>
                      </View>
                      <Text style={styles.serieText}>
                        Serie {s.numeroSerie} •{' '}
                        <Text style={styles.tipoText}>{s.tipoSerie}</Text>
                      </Text>
                    </View>

                    <View style={styles.serieRight}>
                      <Text style={styles.metricsText}>
                        {s.pesoKg} kg × {s.repeticiones}
                      </Text>
                      {s.esRecordPersonal && (
                        <View style={styles.prBadge}>
                          <Ionicons name="ribbon" size={12} color="#f59e0b" />
                          <Text style={styles.prText}>PR</Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </ScrollView>
            </>
          )}

          <TouchableOpacity style={styles.btnCloseModal} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.btnCloseText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 15, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#111827',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.5)',
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  summaryVal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 6,
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 12,
  },
  scrollList: {
    maxHeight: 320,
  },
  serieCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  serieCardPR: {
    borderColor: 'rgba(245, 158, 11, 0.4)',
    backgroundColor: 'rgba(245, 158, 11, 0.06)',
  },
  serieLeft: {},
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  dateText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.4)',
  },
  serieText: {
    fontSize: 13,
    color: '#ffffff',
    fontWeight: '600',
  },
  tipoText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  serieRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  metricsText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  prBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 2,
  },
  prText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#f59e0b',
  },
  btnCloseModal: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  btnCloseText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
