import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Alert } from '../../lib/alert';
import { describirError } from '../../lib/apiError';
import {
  listarUsuariosAdmin,
  toggleEstadoUsuario,
  toggleMembresiaUsuario,
  UsuarioAdminDTO
} from '../../services/adminService';

export default function AdminUsuariosScreen() {
  const insets = useSafeAreaInsets();
  const [usuarios, setUsuarios] = useState<UsuarioAdminDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsuarios = async () => {
    try {
      const data = await listarUsuariosAdmin();
      setUsuarios(data);
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar la lista de usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const handleToggleEstado = async (id: number, estadoActual: boolean) => {
    try {
      // Optimistic update
      setUsuarios(prev => 
        prev.map(u => u.id === id ? { ...u, estadoActivo: !estadoActual } : u)
      );
      
      await toggleEstadoUsuario(id);
    } catch (error) {
      // Revert on error
      setUsuarios(prev => 
        prev.map(u => u.id === id ? { ...u, estadoActivo: estadoActual } : u)
      );
      Alert.alert('No se pudo cambiar el estado', describirError(error));
    }
  };

  const handleToggleMembresia = async (id: number, actual: boolean) => {
    try {
      setUsuarios(prev => prev.map(u => u.id === id ? { ...u, membresiaActiva: !actual } : u));
      await toggleMembresiaUsuario(id);
    } catch (error) {
      setUsuarios(prev => prev.map(u => u.id === id ? { ...u, membresiaActiva: actual } : u));
      Alert.alert('No se pudo cambiar la membresía', describirError(error));
    }
  };

  const renderUsuario = ({ item }: { item: UsuarioAdminDTO }) => (
    <View style={styles.card}>
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{item.nombre}</Text>
        <Text style={styles.email}>{item.email}</Text>
        <View style={styles.roleContainer}>
          {item.roles.map(rol => (
            <View key={rol} style={styles.roleBadge}>
              <Text style={styles.roleText}>{rol.replace('ROLE_', '')}</Text>
            </View>
          ))}
        </View>
        <View style={styles.membresiaRow}>
          <Ionicons name="card-outline" size={14} color="rgba(255,255,255,0.6)" />
          <Text style={[styles.membresiaText, { color: item.membresiaActiva ? '#4ade80' : '#f87171' }]}>
            Membresía {item.membresiaActiva ? 'activa' : 'inactiva'}
          </Text>
          <Switch
            trackColor={{ false: '#374151', true: '#22c55e' }}
            thumbColor={item.membresiaActiva ? '#ffffff' : '#9ca3af'}
            value={!!item.membresiaActiva}
            onValueChange={() => handleToggleMembresia(item.id, !!item.membresiaActiva)}
          />
        </View>
      </View>
      <View style={styles.actionContainer}>
        <Text style={[styles.statusText, { color: item.estadoActivo ? '#4ade80' : '#f87171' }]}>
          {item.estadoActivo ? 'Activo' : 'Inactivo'}
        </Text>
        <Switch
          trackColor={{ false: '#374151', true: '#22c55e' }}
          thumbColor={item.estadoActivo ? '#ffffff' : '#9ca3af'}
          value={item.estadoActivo}
          onValueChange={() => handleToggleEstado(item.id, item.estadoActivo)}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Ionicons name="people" size={28} color="#fff" />
        <Text style={styles.headerTitle}>Gestión de Usuarios</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#1a4aff" style={styles.loader} />
      ) : (
        <FlatList
          data={usuarios}
          keyExtractor={item => item.id.toString()}
          renderItem={renderUsuario}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0a101d' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: '#111827',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
  },
  loader: { flex: 1, justifyContent: 'center' },
  listContent: { padding: 24, paddingBottom: 100 },
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  infoContainer: { flex: 1, marginRight: 16 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  email: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 8 },
  roleContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  roleBadge: {
    backgroundColor: 'rgba(26, 74, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(26, 74, 255, 0.4)',
  },
  membresiaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  membresiaText: { fontSize: 12, fontWeight: '600', flex: 1 },
  roleText: { color: '#60a5fa', fontSize: 11, fontWeight: 'bold' },
  actionContainer: { alignItems: 'flex-end' },
  statusText: { fontSize: 12, fontWeight: 'bold', marginBottom: 8 },
});
