export type TipoSerie = 'CALENTAMIENTO' | 'NORMAL' | 'DROP_SET' | 'AL_FALLO';

export type EstadoSesion = 'EN_PROGRESO' | 'FINALIZADA' | 'CANCELADA';

export interface RegistroSerieDTO {
  id: number;
  ejercicioId?: number | null;
  nombreEjercicio: string;
  numeroSerie: number;
  tipoSerie: TipoSerie;
  pesoKg: number;
  repeticiones: number;
  completada: boolean;
  esRecordPersonal: boolean;
  rpe?: number | null;
  fechaHora: string;
}

export interface SesionEntrenamientoDTO {
  id: number;
  clienteId: number;
  rutinaId?: number | null;
  rutinaTitulo?: string | null;
  fechaInicio: string;
  fechaFin?: string | null;
  duracionSegundos?: number | null;
  estado: EstadoSesion;
  volumenTotalKg: number;
  totalSeries: number;
  notas?: string | null;
  series: RegistroSerieDTO[];
}

export interface IniciarSesionPayload {
  rutinaId?: number | null;
  notas?: string | null;
}

export interface RegistrarSeriePayload {
  serieId?: number | null;
  ejercicioId?: number | null;
  nombreEjercicio: string;
  numeroSerie: number;
  tipoSerie?: TipoSerie;
  pesoKg: number;
  repeticiones: number;
  completada?: boolean;
  rpe?: number | null;
}

export interface FinalizarSesionPayload {
  duracionSegundos?: number | null;
  notas?: string | null;
}

export interface ResumenSesionDTO {
  sesionId: number;
  fechaInicio: string;
  fechaFin: string;
  duracionSegundos: number;
  totalEjercicios: number;
  totalSeries: number;
  volumenTotalKg: number;
  recordsPersonales: number;
  detallesRecords: string[];
  notas?: string | null;
}

export interface UltimoHistorialDTO {
  ejercicioId?: number | null;
  nombreEjercicio: string;
  ultimoPesoKg?: number | null;
  ultimasRepeticiones?: number | null;
  ultimaFecha?: string | null;
  recordPersonalPesoKg?: number | null;
  recordPersonalReps?: number | null;
}

export interface EvolucionSerieDTO {
  id: number;
  sesionId: number;
  numeroSerie: number;
  tipoSerie: TipoSerie;
  pesoKg: number;
  repeticiones: number;
  completada: boolean;
  esRecordPersonal: boolean;
  rpe?: number | null;
  fechaHora: string;
}

export interface EvolucionEjercicioResponseDTO {
  ejercicioId?: number | null;
  nombreEjercicio: string;
  maxPesoHistorico?: number | null;
  totalSeriesCompletadas: number;
  series: EvolucionSerieDTO[];
}

/**
 * Estadísticas semanales del usuario (últimos 7 días).
 * Retornado por GET /api/entrenamientos/stats/semana
 * Todos los campos son >= 0; se retornan 0 si no hay datos.
 */
export interface StatsSemanalesDTO {
  sesionesFinalizadas: number;
  totalSeries: number;
  volumenTotalKg: number;
  recordsPersonales: number;
  minutosTotales: number;
}
