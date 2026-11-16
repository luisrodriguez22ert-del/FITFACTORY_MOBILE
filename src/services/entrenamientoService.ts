import { apiClient } from '../lib/apiClient';
import type {
  SesionEntrenamientoDTO,
  IniciarSesionPayload,
  RegistrarSeriePayload,
  RegistroSerieDTO,
  FinalizarSesionPayload,
  ResumenSesionDTO,
  UltimoHistorialDTO,
  StatsSemanalesDTO,
} from '../types/entrenamiento.types';

/**
 * Inicia una nueva sesión de entrenamiento o recupera la activa si ya existe.
 */
export async function iniciarSesionService(
  payload?: IniciarSesionPayload
): Promise<SesionEntrenamientoDTO> {
  const { data } = await apiClient.post<SesionEntrenamientoDTO>(
    '/entrenamientos/iniciar',
    payload ?? {}
  );
  return data;
}

/**
 * Consulta si hay una sesión en progreso para el usuario autenticado.
 * Retorna null si no hay sesión activa (HTTP 204).
 */
export async function getSesionActivaService(): Promise<SesionEntrenamientoDTO | null> {
  try {
    const response = await apiClient.get<SesionEntrenamientoDTO>('/entrenamientos/activa');
    if (response.status === 204 || !response.data) {
      return null;
    }
    return response.data;
  } catch (error) {
    return null;
  }
}

/**
 * Registra o actualiza una serie dentro de la sesión activa.
 */
export async function registrarSerieService(
  sesionId: number,
  payload: RegistrarSeriePayload
): Promise<RegistroSerieDTO> {
  const { data } = await apiClient.post<RegistroSerieDTO>(
    `/entrenamientos/${sesionId}/series`,
    payload
  );
  return data;
}

/**
 * Elimina una serie registrada por error.
 */
export async function eliminarSerieService(
  sesionId: number,
  serieId: number
): Promise<void> {
  await apiClient.delete(`/entrenamientos/${sesionId}/series/${serieId}`);
}

/**
 * Finaliza la sesión de entrenamiento y obtiene el resumen con volumen y récords.
 */
export async function finalizarSesionService(
  sesionId: number,
  payload?: FinalizarSesionPayload
): Promise<ResumenSesionDTO> {
  const { data } = await apiClient.put<ResumenSesionDTO>(
    `/entrenamientos/${sesionId}/finalizar`,
    payload ?? {}
  );
  return data;
}

/**
 * Consulta la última marca y PR histórico para un ejercicio determinado.
 */
export async function getUltimoHistorialService(
  ejercicioId: number | null | undefined,
  nombreEjercicio: string
): Promise<UltimoHistorialDTO> {
  const params: Record<string, string | number> = { nombreEjercicio };
  if (ejercicioId) {
    params.ejercicioId = ejercicioId;
  }

  const { data } = await apiClient.get<UltimoHistorialDTO>(
    '/entrenamientos/ejercicios/ultimo-historial',
    { params }
  );
  return data;
}

/**
 * Consulta el listado de sesiones de entrenamiento finalizadas del usuario.
 */
export async function getHistorialSesionesService(): Promise<SesionEntrenamientoDTO[]> {
  const { data } = await apiClient.get<SesionEntrenamientoDTO[]>('/entrenamientos/historial');
  return data;
}

/**
 * Consulta la evolución cronológica de cargas para un ejercicio específico.
 */
export async function getEvolucionEjercicioService(
  ejercicioId: number | null | undefined,
  nombreEjercicio: string
): Promise<any> {
  const params: Record<string, string | number> = { nombreEjercicio };
  if (ejercicioId) {
    params.ejercicioId = ejercicioId;
  }

  const { data } = await apiClient.get('/entrenamientos/ejercicios/evolucion', { params });
  return data;
}

/**
 * Obtiene las estadísticas de la semana actual del usuario autenticado.
 * GET /api/entrenamientos/stats/semana
 *
 * Retorna ceros en todos los campos si el usuario no tiene entrenamientos
 * en los últimos 7 días o si ocurre un error de red.
 */
export async function getStatsSemanalesService(): Promise<StatsSemanalesDTO> {
  try {
    const { data } = await apiClient.get<StatsSemanalesDTO>('/entrenamientos/stats/semana');
    return data;
  } catch {
    return {
      sesionesFinalizadas: 0,
      totalSeries: 0,
      volumenTotalKg: 0,
      recordsPersonales: 0,
      minutosTotales: 0,
    };
  }
}
