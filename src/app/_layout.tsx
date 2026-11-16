import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../store/authStore';
import AppProviders from '../providers/AppProviders';

/**
 * Hook de guard de sesión — patrón recomendado en Expo Router.
 *
 * Lógica:
 *  - Si isLoading=true  → esperar (splash visible, sin redirigir)
 *  - Si !isAuthenticated y el segmento es (tabs) → redirigir a /presentacion
 *  - Si isAuthenticated y el segmento es una ruta pública → redirigir a /(tabs)/principal
 *
 * Usar useSegments en lugar de la prop `redirect` evita el flickering
 * porque la redirección ocurre DESPUÉS de que el estado se hidrate.
 */
function SessionGuard() {
  const router = useRouter();
  const segments = useSegments();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    // Mientras se carga la sesión desde SecureStore, no hacer nada
    if (isLoading) return;

    const inTabsGroup = segments[0] === '(tabs)';
    const inPublicRoutes = [
      'presentacion', 'login', 'bienvenido', 'registro',
      'contrasena', 'verificacion', 'nuevaContrasena', 'actualizacionContrasena'
    ].includes(segments[0] as string);

    if (!isAuthenticated && inTabsGroup) {
      // Usuario no autenticado intentando acceder a rutas privadas
      router.replace('/presentacion');
    } else if (isAuthenticated && inPublicRoutes) {
      // Usuario autenticado intentando acceder a rutas públicas → al inicio
      router.replace('/(tabs)/principal');
    }
  }, [isAuthenticated, isLoading, segments]);

  return null;
}

/**
 * Root Layout — punto de entrada de Expo Router.
 *
 * Responsabilidades:
 *  1. Hidratar la sesión desde SecureStore al arrancar.
 *  2. Envolver la app con AppProviders (React Query, etc.).
 *  3. Activar SessionGuard como componente independiente para evitar
 *     bucles de re-render y flickering en pantalla.
 */
export default function RootLayout() {
  const checkAuth = useAuthStore((s) => s.checkAuth);
  const isLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Mientras se lee SecureStore no renderizamos nada (splash sigue visible)
  if (isLoading) return null;

  return (
    <AppProviders>
      <StatusBar style="light" />
      {/* Guard de sesión desacoplado: no causa re-renders del árbol de navegación */}
      <SessionGuard />
      <Stack screenOptions={{ headerShown: false }}>
        {/* Pantallas públicas (sin sesión) */}
        <Stack.Screen name="presentacion" />
        <Stack.Screen name="login" />
        <Stack.Screen name="bienvenido" />
        <Stack.Screen name="registro" />
        <Stack.Screen name="contrasena" />
        <Stack.Screen name="verificacion" />
        <Stack.Screen name="nuevaContrasena" />
        <Stack.Screen name="actualizacionContrasena" />

        {/* Grupo privado — protegido por SessionGuard */}
        <Stack.Screen name="(tabs)" />
      </Stack>
    </AppProviders>
  );
}
