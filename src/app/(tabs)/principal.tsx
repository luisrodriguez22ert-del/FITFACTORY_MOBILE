import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  StatusBar,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import AccessQRModal from '../../components/access/AccessQRModal';
import { useAuthStore } from '../../store/authStore';
import { getStatsSemanalesService } from '../../services/entrenamientoService';
import { getProximaClaseService } from '../../services/reservaService';
import type { StatsSemanalesDTO } from '../../types/entrenamiento.types';
import type { ProximaClaseDTO } from '../../types/reservas.types';

const { width } = Dimensions.get('window');

/** Formatea una fecha ISO a "HH:mm" */
function formatHora(fechaIso: string): string {
  try {
    const d = new Date(fechaIso);
    const h = d.getHours().toString().padStart(2, '0');
    const m = d.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  } catch {
    return '';
  }
}

export default function PrincipalScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [qrModalVisible, setQrModalVisible] = useState(false);

  const authUser = useAuthStore((s) => s.user);

  // Estadísticas semanales reales (null = cargando)
  const [stats, setStats] = useState<StatsSemanalesDTO | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Próxima clase real (undefined = cargando, null = sin reservas)
  const [proximaClase, setProximaClase] = useState<ProximaClaseDTO | null | undefined>(undefined);

  const userName = authUser?.nombre ?? 'Usuario';
  const membershipStatus = authUser?.membresiaActiva ? 'ACTIVO' : 'INACTIVO';
  const userAvatar = authUser?.fotoUrl
    ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=1a4aff&color=fff&size=100`;

  const fetchHomeData = useCallback(async () => {
    try {
      const [statsData, proximaData] = await Promise.all([
        getStatsSemanalesService(),
        getProximaClaseService(),
      ]);
      setStats(statsData);
      setProximaClase(proximaData);
    } catch {
      setStats({ sesionesFinalizadas: 0, totalSeries: 0, volumenTotalKg: 0, recordsPersonales: 0, minutosTotales: 0 });
      setProximaClase(null);
    } finally {
      setStatsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchHomeData();
  }, [fetchHomeData]);



  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      {/* Modal QR */}
      <AccessQRModal 
        visible={qrModalVisible} 
        onClose={() => setQrModalVisible(false)} 
        user={{ 
          id: authUser?.id || 0,
          name: userName, 
          membershipStatus: authUser?.membresiaActiva || false
        }} 
      />

      {/* Fondo Global */}
      <Svg style={StyleSheet.absoluteFill} width={width} height="100%">
        <Defs>
          <LinearGradient id="bgMain" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#111827" stopOpacity="1" />
            <Stop offset="1" stopColor="#05080f" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height="100%" fill="url(#bgMain)" />
      </Svg>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#ffffff"
            colors={['#1a4aff']} // Android
          />
        }
      >
        {/* ENCABEZADO (Header) */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hola, {userName} 👋</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <View style={styles.membershipBadge}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: membershipStatus === 'ACTIVO' ? '#4ade80' : '#f87171' },
                  ]}
                />
                <Text style={styles.membershipText}>Membresía {membershipStatus}</Text>
              </View>
              {authUser?.objetivoFitness && (
                <View style={[styles.membershipBadge, { marginLeft: 8, backgroundColor: 'rgba(26, 74, 255, 0.15)' }]}>
                  <Text style={[styles.membershipText, { color: '#60a5fa' }]}>🎯 {authUser.objetivoFitness}</Text>
                </View>
              )}
            </View>
          </View>
          <Image source={{ uri: userAvatar }} style={styles.avatar} />
        </View>

        {/* ACCESO RÁPIDO: Código QR */}
        <TouchableOpacity 
          style={styles.qrCard} 
          activeOpacity={0.85}
          onPress={() => setQrModalVisible(true)}
        >
          {/* Degradado para la tarjeta QR */}
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
              <LinearGradient id="qrGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#0d2a6e" stopOpacity="1" />
                <Stop offset="1" stopColor="#06122d" stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#qrGrad)" rx={20} ry={20} />
          </Svg>

          <View style={styles.qrContent}>
            <View style={{ flex: 1 }}>
              <Text style={styles.qrTitle}>Tu Acceso QR</Text>
              <Text style={styles.qrSubtitle}>Toca para mostrar en el torniquete</Text>
            </View>
            <View style={styles.qrIconWrapper}>
              <Ionicons name="qr-code-outline" size={36} color="#ffffff" />
            </View>
          </View>
        </TouchableOpacity>

        {/* MÉTRICAS DE LA SEMANA — datos reales del backend */}
        <Text style={styles.sectionTitle}>Métricas de la Semana</Text>
        <View style={styles.metricsRow}>
          {/* Card: Minutos activos */}
          <View style={styles.metricCard}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(96,165,250,0.15)' }]}>
              <Ionicons name="time" size={20} color="#60a5fa" />
            </View>
            {statsLoading ? (
              <ActivityIndicator size="small" color="#60a5fa" style={{ marginVertical: 4 }} />
            ) : (
              <Text style={styles.metricValue}>{stats?.minutosTotales ?? 0}</Text>
            )}
            <Text style={styles.metricLabel}>Minutos</Text>
          </View>

          {/* Card: Sesiones finalizadas */}
          <View style={styles.metricCard}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(74,222,128,0.15)' }]}>
              <Ionicons name="fitness" size={20} color="#4ade80" />
            </View>
            {statsLoading ? (
              <ActivityIndicator size="small" color="#4ade80" style={{ marginVertical: 4 }} />
            ) : (
              <Text style={styles.metricValue}>{stats?.sesionesFinalizadas ?? 0}</Text>
            )}
            <Text style={styles.metricLabel}>Sesiones</Text>
          </View>

          {/* Card: Récords personales */}
          <View style={styles.metricCard}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(251,191,36,0.15)' }]}>
              <Ionicons name="trophy" size={20} color="#fbbf24" />
            </View>
            {statsLoading ? (
              <ActivityIndicator size="small" color="#fbbf24" style={{ marginVertical: 4 }} />
            ) : (
              <Text style={styles.metricValue}>{stats?.recordsPersonales ?? 0}</Text>
            )}
            <Text style={styles.metricLabel}>PRs</Text>
          </View>
        </View>

        {/* PRÓXIMA CLASE — dato real del backend */}
        <Text style={styles.sectionTitle}>Próxima Clase</Text>
        {proximaClase === undefined ? (
          /* Cargando */
          <View style={[styles.classCard, { justifyContent: 'center', alignItems: 'center', paddingVertical: 28 }]}>
            <ActivityIndicator color="#1a4aff" />
          </View>
        ) : proximaClase === null ? (
          /* Sin reservas futuras */
          <View style={[styles.classCard, { justifyContent: 'center', alignItems: 'center', paddingVertical: 28 }]}>
            <Ionicons name="calendar-outline" size={28} color="rgba(255,255,255,0.2)" />
            <Text style={[styles.classDetailText, { marginTop: 8, textAlign: 'center' }]}>
              No tienes clases reservadas{'\n'}
              <Text style={{ color: '#1a4aff' }}>Reserva una en la sección Clases</Text>
            </Text>
          </View>
        ) : (
          /* Próxima clase real */
          <View style={styles.classCard}>
            <View style={styles.classInfo}>
              <Text style={styles.className}>{proximaClase.tituloClase}</Text>
              <View style={styles.classDetailRow}>
                <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.6)" />
                <Text style={styles.classDetailText}>{formatHora(proximaClase.fechaHoraInicio)}</Text>
              </View>
              <View style={styles.classDetailRow}>
                <Ionicons name="location-outline" size={16} color="rgba(255,255,255,0.6)" />
                <Text style={styles.classDetailText}>{proximaClase.sala ?? 'Sala por confirmar'}</Text>
              </View>
              <View style={styles.classDetailRow}>
                <Ionicons name="pricetag-outline" size={16} color="rgba(255,255,255,0.6)" />
                <Text style={styles.classDetailText}>{proximaClase.categoria}</Text>
              </View>
            </View>
            <View style={styles.classButton}>
              <Ionicons name="chevron-forward" size={20} color="#111" />
            </View>
          </View>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#111827',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100, // Espacio para el Tab Bar
  },

  /* Header */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  greeting: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  membershipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  membershipText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
  },

  /* QR Card */
  qrCard: {
    height: 100,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  qrContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    zIndex: 10, // Por encima del degradado svg
  },
  qrTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  qrSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  qrIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Section Title */
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
    letterSpacing: 0.5,
  },

  /* Metrics Row */
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  metricCard: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    width: '31%',
    paddingVertical: 20,
    alignItems: 'center',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
  },

  /* Class Card */
  classCard: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 12,
  },
  classDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  classDetailText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    marginLeft: 8,
  },
  classButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
});
