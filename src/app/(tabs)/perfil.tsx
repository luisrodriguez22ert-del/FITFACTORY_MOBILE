import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, ScrollView, Image } from 'react-native';
import { Alert } from '../../lib/alert';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuthStore } from '../../store/authStore';

export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  // Datos reales del store (provenientes del backend via JWT)
  const nombreCompleto = user?.nombre ?? 'Usuario';
  const correo = user?.email ?? '—';
  const avatar = user?.fotoUrl ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(nombreCompleto)}&background=1a4aff&color=fff&size=150`;
  const plan = user?.planMembresia ?? 'BASICO';
  const membresiaActiva = user?.membresiaActiva ?? false;

  // Badge de estado basado en dato real del backend
  const badgeLabel = membresiaActiva ? 'Al día' : 'Inactiva';
  const badgeColor = membresiaActiva ? '#4ade80' : '#f87171';
  const badgeBg = membresiaActiva ? 'rgba(74, 222, 128, 0.15)' : 'rgba(248, 113, 113, 0.15)';
  const badgeBorder = membresiaActiva ? 'rgba(74, 222, 128, 0.3)' : 'rgba(248, 113, 113, 0.3)';

  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que deseas salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const handleEditProfile = () => {
    router.push('/editar-perfil');
  };

  const renderOption = (icon: keyof typeof Ionicons.glyphMap, title: string, onPress?: () => void, color = '#fff') => (
    <TouchableOpacity style={styles.optionRow} activeOpacity={0.7} onPress={onPress}>
      <View style={styles.optionIcon}><Ionicons name={icon} size={20} color={color} /></View>
      <Text style={[styles.optionText, { color }]}>{title}</Text>
      <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.2)" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 10 }]} showsVerticalScrollIndicator={false}>
        
        {/* Header (Avatar & Info) */}
        <View style={styles.header}>
          <Image source={{ uri: avatar }} style={styles.avatar} />
          <Text style={styles.name}>{nombreCompleto}</Text>
          <Text style={styles.email}>{correo}</Text>
          <View style={[styles.badge, { backgroundColor: badgeBg, borderColor: badgeBorder }]}>
            <Text style={[styles.badgeText, { color: badgeColor }]}>{badgeLabel}</Text>
          </View>
        </View>

        {/* Membresía */}
        <Text style={styles.sectionTitle}>Suscripción</Text>
        <View style={styles.membershipCard}>
          <View style={styles.memHeader}>
            <View>
              <Text style={styles.memPlan}>{plan}</Text>
              <Text style={styles.memStatus}>
                {membresiaActiva ? 'Membresía activa' : 'Sin membresía activa'}
              </Text>
            </View>
            <Ionicons name="card" size={32} color="#1a4aff" />
          </View>
        </View>

        {/* Métricas Físicas */}
        <Text style={styles.sectionTitle}>Métricas Corporales</Text>
        <View style={styles.metricsContainer}>
          <View style={styles.metricBox}>
            <Text style={styles.metricValue}>{user?.peso ? `${user.peso} kg` : '--'}</Text>
            <Text style={styles.metricLabel}>Peso</Text>
          </View>
          <View style={[styles.metricBox, styles.metricCenter]}>
            <Text style={styles.metricValue}>{user?.altura ? `${user.altura} cm` : '--'}</Text>
            <Text style={styles.metricLabel}>Altura</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricValue}>{user?.imc ? user.imc : '--'}</Text>
            <Text style={styles.metricLabel}>IMC</Text>
          </View>
        </View>

        {/* Opciones */}
        <Text style={styles.sectionTitle}>Cuenta</Text>
        <View style={styles.optionsBlock}>
          {renderOption('person-outline', 'Editar Datos', handleEditProfile)}
          {renderOption('notifications-outline', 'Notificaciones')}
          {renderOption('help-buoy-outline', 'Soporte')}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={20} color="#f87171" />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0a101d' },
  scroll: { paddingHorizontal: 24, paddingBottom: 120 },
  header: { alignItems: 'center', marginBottom: 30 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#1a4aff', marginBottom: 12 },
  name: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  email: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 12 },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  badgeText: { fontSize: 12, fontWeight: 'bold', letterSpacing: 1 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#fff', marginBottom: 12 },
  membershipCard: { backgroundColor: '#111827', borderRadius: 20, padding: 20, marginBottom: 30, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  memHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  memPlan: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  memStatus: { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  optionsBlock: { backgroundColor: '#111827', borderRadius: 20, padding: 8, marginBottom: 30, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  optionRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12 },
  optionIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  optionText: { flex: 1, fontSize: 15, fontWeight: '600' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(248, 113, 113, 0.1)', paddingVertical: 16, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(248, 113, 113, 0.2)' },
  logoutText: { color: '#f87171', fontSize: 15, fontWeight: 'bold', marginLeft: 8 },
  metricsContainer: { flexDirection: 'row', backgroundColor: '#111827', borderRadius: 20, paddingVertical: 20, marginBottom: 30, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  metricBox: { flex: 1, alignItems: 'center' },
  metricCenter: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  metricValue: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  metricLabel: { fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: '600' },
});

