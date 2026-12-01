import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { getToken } from './auth/storage';

/**
 * URL del backend.
 * - Producción / demo: Render (por defecto).
 * - Desarrollo contra tu PC: define EXPO_PUBLIC_API_URL en el archivo .env
 *   (ver .env.example) y reinicia con `npx expo start -c`.
 */
const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://fitfactorybackend.onrender.com/api';

// Render (plan gratuito) tarda 30–60 s en despertar tras estar inactivo.
const TIMEOUT_MS = 60000;
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 3000;

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT_MS,
  // Este header solo hace falta si pruebas con un túnel ngrok.
  headers: BASE_URL.includes('ngrok') ? { 'ngrok-skip-browser-warning': 'true' } : {},
});

// ── Request: agrega el JWT, salvo en los endpoints públicos /auth/* ──────────
// (un token vencido o corrupto no debe afectar al login, registro ni recuperación)
apiClient.interceptors.request.use(
  async (config) => {
    const esPublico = config.url?.startsWith('/auth/');
    if (!esPublico) {
      const token = await getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Solo se reintenta cuando NO hubo respuesta del servidor (timeout / servidor
 * despertando) y la petición es segura de repetir: GET y login.
 * Nunca POST de registro ni de reservas, para no duplicar registros.
 */
function esReintentable(error: any): boolean {
  const cfg = error?.config;
  if (!cfg || error.response || axios.isCancel(error)) return false;
  const metodo = (cfg.method ?? 'get').toLowerCase();
  return metodo === 'get' || cfg.url === '/auth/login';
}

// ── Response ─────────────────────────────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const cfg: any = error.config;

    // Reintento automático si el servidor estaba dormido
    if (esReintentable(error) && (cfg.__retryCount ?? 0) < MAX_RETRIES) {
      cfg.__retryCount = (cfg.__retryCount ?? 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      return apiClient(cfg);
    }

    // 401 en una ruta privada = sesión caducada → cerrar sesión.
    // En /auth/* dejamos pasar el error para que la pantalla lo muestre.
    const url: string | undefined = error.config?.url;
    if (error.response?.status === 401 && !url?.startsWith('/auth/')) {
      useAuthStore.getState().logout();
      return Promise.reject(new Error('Sesión caducada'));
    }
    return Promise.reject(error);
  }
);
