import { apiClient } from '../lib/apiClient';
import type { ClaseDTO, ReservaDTO, ProximaClaseDTO } from '../types/reservas.types';

/** GET /api/clases — Lista todas las clases activas */
export async function getClases(): Promise<ClaseDTO[]> {
  const { data } = await apiClient.get<any>('/clases', { params: { size: 100 } });
  return Array.isArray(data) ? data : (data?.content ?? []);
}

/** GET /api/reservas/mis-reservas — Lista las reservas del usuario */
export async function getMisReservas(): Promise<ReservaDTO[]> {
  const { data } = await apiClient.get<ReservaDTO[]>('/reservas/mis-reservas');
  return data;
}

/** POST /api/reservas/{claseId} — Crea una nueva reserva */
export async function reservarClase(claseId: number): Promise<ReservaDTO> {
  const { data } = await apiClient.post<ReservaDTO>(`/reservas/${claseId}`);
  return data;
}

/** DELETE /api/reservas/{reservaId} — Cancela una reserva */
export async function cancelarReserva(reservaId: number): Promise<void> {
  await apiClient.delete(`/reservas/${reservaId}`);
}

/**
 * GET /api/reservas/proxima
 * Retorna la próxima clase confirmada del usuario, o null si no hay ninguna
 * (el backend responde HTTP 204 cuando no existe).
 */
export async function getProximaClaseService(): Promise<ProximaClaseDTO | null> {
  try {
    const response = await apiClient.get<ProximaClaseDTO>('/reservas/proxima');
    if (response.status === 204 || !response.data) {
      return null;
    }
    return response.data;
  } catch {
    return null;
  }
}
