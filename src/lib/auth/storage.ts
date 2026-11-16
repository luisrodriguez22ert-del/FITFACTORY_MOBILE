import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const TOKEN_KEY = 'my-jwt-token';

// ── Almacenamiento genérico, compatible con móvil y web ──────────────────────
// SecureStore no existe en web, así que allí se usa localStorage.
async function getItem(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return localStorage.getItem(key);
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.error(`Error leyendo "${key}":`, error);
    return null;
  }
}

async function setItem(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  } catch (error) {
    console.error(`Error guardando "${key}":`, error);
  }
}

async function deleteItem(key: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error(`Error eliminando "${key}":`, error);
  }
}

export const getStoredItem = getItem;
export const setStoredItem = setItem;
export const removeStoredItem = deleteItem;

// ── Token JWT ────────────────────────────────────────────────────────────────
export const getToken = () => getItem(TOKEN_KEY);
export const setToken = (token: string) => setItem(TOKEN_KEY, token);
export const removeToken = () => deleteItem(TOKEN_KEY);

/** Alias: authStore.ts importaba `saveToken`, que no existía y rompía login/registro. */
export const saveToken = setToken;
