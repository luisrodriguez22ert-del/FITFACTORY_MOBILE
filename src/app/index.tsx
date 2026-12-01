import { Redirect } from 'expo-router';
import { useAuthStore } from '../store/authStore';

/**
 * Pantalla de entrada ("/").
 * Sin este archivo, al abrir el APK la ruta "/" no coincide con ninguna pantalla
 * y Expo Router muestra "Unmatched Route".
 * El _layout.tsx ya espera a que la sesión se cargue antes de mostrar nada.
 */
export default function Index() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return <Redirect href={isAuthenticated ? '/(tabs)/principal' : '/presentacion'} />;
}
