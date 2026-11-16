import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/** Cliente de React Query con configuración razonable para una app móvil. */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutos
      gcTime: 1000 * 60 * 10,   // 10 minutos
    },
    mutations: {
      retry: 0,
    },
  },
});

interface AppProvidersProps {
  children: React.ReactNode;
}

/**
 * Envuelve toda la app con los providers necesarios.
 * Añadir aquí providers futuros (ThemeProvider, GestureHandlerRootView, etc.)
 */
export default function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
