import { isAxiosError } from 'axios';

/**
 * Convierte cualquier error de axios en un mensaje legible para el usuario.
 * Distingue "sin conexión / servidor dormido" de "credenciales incorrectas",
 * para que la app no diga "credenciales inválidas" cuando en realidad no hay red.
 */
export function getErrorMessage(err: unknown, fallback = 'Ocurrió un error. Intenta de nuevo.'): string {
  if (err instanceof Error && err.message === 'Sesión caducada') {
    return 'Tu sesión caducó. Inicia sesión nuevamente.';
  }
  if (isAxiosError(err)) {
    if (err.code === 'ECONNABORTED') {
      return 'El servidor tardó en responder (puede estar iniciando). Intenta de nuevo en unos segundos.';
    }
    if (!err.response) {
      return 'No se pudo conectar con el servidor. Revisa tu conexión a internet.';
    }
    const status = err.response.status;
    if (status === 401) return 'Correo o contraseña incorrectos.';
    const data: any = err.response.data;
    // El backend devuelve { message, errors: { campo: "motivo" } }: mostramos el motivo concreto.
    if (data?.errors && typeof data.errors === 'object') {
      const primero = Object.values(data.errors)[0];
      if (typeof primero === 'string' && primero.trim()) return primero;
    }
    if (typeof data?.message === 'string' && data.message.trim()) return data.message;
    if (status === 409) return 'Ya existe un registro con esos datos.';
    if (status === 400) return 'Revisa los datos ingresados.';
    if (status >= 500) return 'Error del servidor. Intenta más tarde.';
  }
  return fallback;
}

/**
 * Texto técnico para diagnosticar: incluye el código HTTP que devolvió el servidor.
 * Ej.: "HTTP 500 · Error interno del servidor" o "Sin respuesta del servidor (red o CORS)".
 */
export function describirError(err: unknown): string {
  if (isAxiosError(err)) {
    if (!err.response) {
      return err.code === 'ECONNABORTED'
        ? 'Tiempo de espera agotado.'
        : 'Sin respuesta del servidor (red o CORS).';
    }
    const data: any = err.response.data;
    const msg = typeof data?.message === 'string' ? data.message : '';
    return `HTTP ${err.response.status}${msg ? ' · ' + msg : ''}`;
  }
  return err instanceof Error ? err.message : 'Error desconocido';
}
