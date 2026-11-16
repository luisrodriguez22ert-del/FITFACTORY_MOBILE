export interface ClaseDTO {
  id: number;
  titulo: string;
  categoria: string;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  sala: string;
  cuposTotales: number;
  cuposOcupados: number;
  cuposDisponibles: number;
  nombreEntrenador: string;
  reservadaPorMi: boolean;
}

export interface ReservaDTO {
  id: number;
  claseId: number;
  tituloClase: string;
  categoria: string;
  fechaHoraInicio: string;
  sala: string;
  estado: string;
  fechaReserva: string;
}

/**
 * Próxima clase confirmada del usuario.
 * Retornada por GET /api/reservas/proxima (HTTP 204 si no hay ninguna).
 */
export interface ProximaClaseDTO {
  id: number;
  claseId: number;
  tituloClase: string;
  categoria: string;
  fechaHoraInicio: string;  // ISO-8601
  sala: string;
  estado: string;
  fechaReserva: string;
}
