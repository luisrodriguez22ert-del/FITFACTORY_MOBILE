import { router } from 'expo-router';
import { create } from 'zustand';
import {
  getStoredItem,
  getToken,
  removeStoredItem,
  removeToken,
  saveToken,
  setStoredItem,
} from '../lib/auth/storage';
import type { SessionUser } from '../types/auth';

// Clave donde persistimos los datos del usuario (además del token)
const USER_KEY = 'fitfactory_user_data';

/** Forma del usuario en el store — espejo de SessionUser del backend */
export type User = SessionUser;

/**
 * Lee el campo `exp` del JWT (sin librerías). Si no se puede leer, devuelve false
 * y deja que el servidor decida (responderá 401 y apiClient cerrará la sesión).
 */
function tokenExpirado(token: string): boolean {
  try {
    const payload = token.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const { exp } = JSON.parse(atob(padded));
    return typeof exp === 'number' && exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  /** Persiste token + usuario (llamado desde login y registro) */
  setAuth: (user: User, token: string) => Promise<void>;
  /** Actualización parcial del usuario (ej. tras editar perfil) */
  updateUser: (partialUser: Partial<User>) => void;
  /** Limpia la sesión y redirige al login */
  logout: () => Promise<void>;
  /** Comprueba si hay una sesión guardada (y vigente) al arrancar la app. */
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: async (user, token) => {
    await saveToken(token);
    await setStoredItem(USER_KEY, JSON.stringify(user));
    set({ user, token, isAuthenticated: true, isLoading: false });
  },

  updateUser: (partialUser) => {
    const currentUser = get().user;
    if (currentUser) {
      const updated = { ...currentUser, ...partialUser };
      setStoredItem(USER_KEY, JSON.stringify(updated)).catch(() => {});
      set({ user: updated });
    }
  },

  logout: async () => {
    await removeToken();
    await removeStoredItem(USER_KEY).catch(() => {});
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    router.replace('/login');
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const token = await getToken();
      if (!token) {
        set({ token: null, user: null, isAuthenticated: false, isLoading: false });
        return;
      }

      // Token vencido (el backend los emite por 24 h): limpiar sin pedir nada al servidor
      if (tokenExpirado(token)) {
        await removeToken();
        await removeStoredItem(USER_KEY).catch(() => {});
        set({ token: null, user: null, isAuthenticated: false, isLoading: false });
        return;
      }

      const rawUser = await getStoredItem(USER_KEY);
      if (rawUser) {
        const user: User = JSON.parse(rawUser);
        set({ token, user, isAuthenticated: true, isLoading: false });
      } else {
        // Token sin datos de usuario → sesión incompleta, limpiar
        await removeToken();
        set({ token: null, user: null, isAuthenticated: false, isLoading: false });
      }
    } catch {
      set({ token: null, user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
