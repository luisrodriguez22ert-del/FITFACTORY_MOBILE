import { apiClient } from '../lib/apiClient';
import { AsistenciaResponseDTO, AsistenciasStatsResponseDTO } from '../types/asistencias.types';

export interface ValidarAccesoRequestDTO {
  usuarioId: number;
  timestamp: number;
}

export interface AccesoResponseDTO {
  permitido: boolean;
  nombre: string;
  planMembresia: string;
  mensajeCorto: string;
}

export async function validarAccesoScanner(payload: ValidarAccesoRequestDTO): Promise<AccesoResponseDTO> {
  const { data } = await apiClient.post<AccesoResponseDTO>('/accesos/validar', payload);
  return data;
}

/**
 * Obtiene el historial de asistencias reales del usuario autenticado (ordenado DESC).
 */
export async function obtenerHistorialAsistencias(desde?: string, hasta?: string): Promise<AsistenciaResponseDTO[]> {
  // El backend pagina de 10 en 10 por defecto; pedimos más para ver el historial completo.
  const params: Record<string, string> = { size: '100' };
  if (desde) params.desde = desde;
  if (hasta) params.hasta = hasta;

  const { data } = await apiClient.get<any>('/accesos/historial', { params });
  return Array.isArray(data) ? data : (data?.content ?? []);
}

/**
 * Obtiene métricas y distribución de asistencias ('day' | 'week' | 'month').
 */
export async function obtenerEstadisticasAsistencias(periodo: string = 'week'): Promise<AsistenciasStatsResponseDTO> {
  const { data } = await apiClient.get<AsistenciasStatsResponseDTO>('/accesos/stats', {
    params: { periodo },
  });
  return data;
}
