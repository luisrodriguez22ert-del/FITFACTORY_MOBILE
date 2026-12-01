import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/authStore';

/**
- Guard de roles dentro del grupo (tabs).
- Bloquea el acceso directo a rutas administrativas para usuarios sin permisos.
- Las tabs ya se ocultan via `href: null`, pero este guard impide
- la navegación directa por URL o deep link.
 */
function RoleGuard() {
  const router = useRouter();
  const segments = useSegments();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const roles = user.roles || [];
    const isAdmin = roles.includes('ROLE_ADMIN');
    const isEntrenador = roles.includes('ROLE_ENTRENADOR');
    const currentTab = segments[1]; // e.g. 'admin-scanner', 'admin-usuarios'

    // Ruta admin-usuarios: solo ROLE_ADMIN
    if (currentTab === 'admin-usuarios' && !isAdmin) {
      router.replace('/(tabs)/principal');
      return;
    }

    // Ruta admin-scanner: ROLE_ADMIN o ROLE_ENTRENADOR
    if (currentTab === 'admin-scanner' && !isAdmin && !isEntrenador) {
      router.replace('/(tabs)/principal');
      return;
    }

    // Ruta reservas: solo ROLE_CLIENTE
    if (currentTab === 'reservas' && !roles.includes('ROLE_CLIENTE')) {
      router.replace('/(tabs)/principal');
      return;
    }
  }, [segments, user, isAuthenticated]);

  return null;
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const roles = user?.roles || [];

  const isAdmin = roles.includes('ROLE_ADMIN');
  const isEntrenador = roles.includes('ROLE_ENTRENADOR');
  const isCliente = roles.includes('ROLE_CLIENTE');

  const bottomInset =
    Platform.OS === 'ios'
      ? Math.max(insets.bottom, 20)
      : Math.max(insets.bottom, 12);
  const barHeight = (Platform.OS === 'ios' ? 64 : 62) + bottomInset;

  return (
    <>
      {/* Guard de roles: bloquea acceso directo a rutas admin via deep link */}
      <RoleGuard />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: true,
          tabBarActiveTintColor: '#ffffff',
          tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.45)',
          tabBarStyle: [
            styles.tabBar,
            {
              height: barHeight,
              paddingBottom: bottomInset,
            },
          ],
          tabBarLabelStyle: styles.tabBarLabel,
        }}
      >
        <Tabs.Screen
          name="principal"
          options={{
            title: 'Inicio',
            tabBarIcon: ({ color, size, focused }) => (
              <View style={focused ? styles.iconActive : styles.iconInactive}>
                <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="reservas"
          options={{
            title: 'Reservas',
            href: isCliente ? '/(tabs)/reservas' : null,
            tabBarIcon: ({ color, size, focused }) => (
              <View style={focused ? styles.iconActive : styles.iconInactive}>
                <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={size} color={color} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="calendario"
          options={{
            title: 'Calendario',
            href: isCliente ? '/(tabs)/calendario' : null,
            tabBarIcon: ({ color, size, focused }) => (
              <View style={focused ? styles.iconActive : styles.iconInactive}>
                <Ionicons name={focused ? 'today' : 'today-outline'} size={size} color={color} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="rutinas"
          options={{
            title: 'Rutinas',
            href: isCliente || isEntrenador ? '/(tabs)/rutinas' : null,
            tabBarIcon: ({ color, size, focused }) => (
              <View style={focused ? styles.iconActive : styles.iconInactive}>
                <Ionicons name={focused ? 'barbell' : 'barbell-outline'} size={size} color={color} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="asistencias"
          options={{
            title: 'Asistencias',
            href: isCliente ? '/(tabs)/asistencias' : null,
            tabBarIcon: ({ color, size, focused }) => (
              <View style={focused ? styles.iconActive : styles.iconInactive}>
                <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} size={size} color={color} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="admin-usuarios"
          options={{
            title: 'Usuarios',
            href: isAdmin ? '/(tabs)/admin-usuarios' : null,
            tabBarIcon: ({ color, size, focused }) => (
              <View style={focused ? styles.iconActive : styles.iconInactive}>
                <Ionicons name={focused ? 'people' : 'people-outline'} size={size} color={color} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="admin-scanner"
          options={{
            title: 'Escáner',
            href: isAdmin || isEntrenador ? '/(tabs)/admin-scanner' : null,
            tabBarIcon: ({ color, size, focused }) => (
              <View style={focused ? styles.iconActive : styles.iconInactive}>
                <Ionicons name={focused ? 'qr-code' : 'qr-code-outline'} size={size} color={color} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="perfil"
          options={{
            title: 'Perfil',
            tabBarIcon: ({ color, size, focused }) => (
              <View style={focused ? styles.iconActive : styles.iconInactive}>
                <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />
              </View>
            ),
          }}
        />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#0a101d', // Tema oscuro de la app
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingTop: 6,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    lineHeight: 14,
  },
  iconActive: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInactive: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});