import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Alert } from '../../lib/alert';
import { describirError } from '../../lib/apiError';
import { cancelarRecordatorioClase, programarRecordatorioClase } from '../../services/notificationService';
import { cancelarReserva, getClases, getMisReservas, reservarClase } from '../../services/reservaService';
import type { ClaseDTO, ReservaDTO } from '../../types/reservas.types';

const { width } = Dimensions.get('window');

// El panel web guarda la categoría con estos valores; aquí se muestran con el mismo nombre que ve el admin.
const NOMBRE_CATEGORIA: Record<string, string> = {
  Funcional: 'Funcional / HIIT',
  Cardio: 'Cardio / Spinning',
  Fuerza: 'Fuerza / Cross',
  Mente: 'Yoga / Pilates',
};

export default function ReservasScreen() {
  const insets = useSafeAreaInsets();
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  
  const [clases, setClases] = useState<ClaseDTO[]>([]);

  // Las categorías salen de las clases que programa el panel web (Cardio, Fuerza, Mente...),
  // así los filtros siempre coinciden con los datos reales.
  const categorias = ['Todas', ...Array.from(new Set(clases.map((c) => c.categoria)))];
  const [misReservas, setMisReservas] = useState<ReservaDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [clasesData, reservasData] = await Promise.all([
        getClases(),
        getMisReservas()
      ]);
      setClases(clasesData);
      setMisReservas(reservasData);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar las clases');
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

  const clasesFiltradas = clases.filter((c) =>
    categoriaActiva === 'Todas' ? true : c.categoria === categoriaActiva
  );

  const handleReserva = async (clase: ClaseDTO) => {
    if (clase.reservadaPorMi) {
      // Buscar la reserva para obtener su ID
      const reserva = misReservas.find(r => r.claseId === clase.id && r.estado === 'CONFIRMADA');
      
      Alert.alert(
        'Cancelar Reserva',
        '¿Seguro que deseas cancelar tu asistencia a esta clase?',
        [
          { text: 'No', style: 'cancel' },
          {
            text: 'Sí, cancelar',
            onPress: async () => {
              if (reserva) {
                try {
                  await cancelarReserva(reserva.id);
                  await cancelarRecordatorioClase(reserva.id);
                  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                  Alert.alert('Reserva cancelada', 'Se ha liberado tu cupo.');
                  fetchData();
                } catch (e: any) {
                  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                  Alert.alert('Error', describirError(e));
                }
              }
            },
            style: 'destructive'
          },
        ]
      );
      return;
    }

    if (clase.cuposDisponibles <= 0) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    // Reservar
    try {
      const nuevaReserva = await reservarClase(clase.id);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await programarRecordatorioClase(nuevaReserva.id, clase.titulo, clase.fechaHoraInicio);
      Alert.alert('¡Cupo confirmado!', 'Has asegurado tu lugar en la clase y recibirás un recordatorio.');
      fetchData();
    } catch (e: any) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error', describirError(e));
    }
  };

  const renderClase = ({ item }: { item: ClaseDTO }) => {
    const isLleno = item.cuposDisponibles <= 0;
    const isReservado = item.reservadaPorMi;
    
    // Formatear hora (simplificado para el demo)
    const date = new Date(item.fechaHoraInicio);
    const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return (
      <View style={styles.claseCard}>
        <View style={styles.claseHeader}>
          <View style={styles.horaBadge}>
            <Ionicons name="time-outline" size={14} color="#60a5fa" />
            <Text style={styles.horaText}>{timeString}</Text>
          </View>
        </View>

        <Text style={styles.claseName}>{item.titulo}</Text>
        <View style={styles.claseInfoRow}>
          <Ionicons name="person" size={14} color="rgba(255,255,255,0.5)" />
          <Text style={styles.claseInfoText}>{item.nombreEntrenador}</Text>
          <Text style={styles.separator}>•</Text>
          <Ionicons name="location" size={14} color="rgba(255,255,255,0.5)" />
          <Text style={styles.claseInfoText}>{item.sala}</Text>
        </View>

        <View style={styles.claseFooter}>
          <View style={styles.cuposBox}>
            <Ionicons
              name={isLleno ? 'people' : 'people-outline'}
              size={16}
              color={isLleno ? '#f87171' : 'rgba(255,255,255,0.7)'}
            />
            <Text style={[styles.cuposText, isLleno && { color: '#f87171' }]}>
              {item.cuposOcupados}/{item.cuposTotales} cupos
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.btnReservar,
              isLleno && !isReservado && styles.btnLleno,
              isReservado && styles.btnReservado,
            ]}
            disabled={isLleno && !isReservado}
            onPress={() => handleReserva(item)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.btnReservarText,
                (isLleno || isReservado) && { color: '#ffffff' },
              ]}
            >
              {isReservado ? 'Mi Reserva' : isLleno ? 'Lleno' : 'Reservar'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Text style={styles.headerTitle}>Reservas</Text>
        <Text style={styles.headerSubtitle}>Asegura tu lugar en clase</Text>
      </View>

      <View style={styles.filtrosContainer}>
        <FlatList
          horizontal
          data={categorias}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
          renderItem={({ item }) => {
            const isActive = categoriaActiva === item;
            return (
              <TouchableOpacity
                style={[styles.chipFiltro, isActive && styles.chipActivo]}
                onPress={() => setCategoriaActiva(item)}
              >
                <Text style={[styles.chipText, isActive && styles.chipTextActivo]}>{NOMBRE_CATEGORIA[item] ?? item}</Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#1a4aff" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={clasesFiltradas}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderClase}
          contentContainerStyle={styles.listaClases}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1a4aff" />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="calendar-clear-outline" size={48} color="rgba(255,255,255,0.2)" />
              <Text style={styles.emptyText}>No hay clases disponibles.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0a101d' },
  header: { paddingHorizontal: 24, paddingBottom: 20 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#ffffff' },
  headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  filtrosContainer: { marginBottom: 15 },
  chipFiltro: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  chipActivo: { backgroundColor: '#ffffff', borderColor: '#ffffff' },
  chipText: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '600' },
  chipTextActivo: { color: '#111827', fontWeight: 'bold' },
  listaClases: { paddingHorizontal: 20, paddingBottom: 120, gap: 16 },
  claseCard: {
    backgroundColor: '#111827',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  claseHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  horaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(96, 165, 250, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  horaText: { color: '#60a5fa', fontSize: 12, fontWeight: 'bold', marginLeft: 6 },
  claseName: { fontSize: 18, fontWeight: 'bold', color: '#ffffff', marginBottom: 8 },
  claseInfoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  claseInfoText: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginLeft: 6 },
  separator: { color: 'rgba(255,255,255,0.3)', marginHorizontal: 10 },
  claseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    paddingTop: 16,
  },
  cuposBox: { flexDirection: 'row', alignItems: 'center' },
  cuposText: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600', marginLeft: 6 },
  btnReservar: { backgroundColor: '#ffffff', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  btnLleno: { backgroundColor: 'rgba(248, 113, 113, 0.15)' },
  btnReservado: { backgroundColor: 'rgba(248, 113, 113, 0.8)' },
  btnReservarText: { color: '#111827', fontSize: 13, fontWeight: 'bold' },
  emptyBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 50 },
  emptyText: { color: 'rgba(255,255,255,0.5)', marginTop: 12, fontSize: 15 },
});
