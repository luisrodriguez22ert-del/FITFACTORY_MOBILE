export interface AsistenciaResponseDTO {
  id: number;
  fechaHoraAcceso: string; // ISO string
  accesoPermitido: boolean;
  observacion: string;
}

export interface DiaAsistenciaDTO {
  dia: string;       // "Mon", "Tue", "Wed", "Thurs", "Fri", "Sat", "Sun"
  fecha: string;     // "YYYY-MM-DD"
  asistencias: number;
}

export interface AsistenciasStatsResponseDTO {
  totalAsistencias: number;
  totalPermitidos: number;
  totalDenegados: number;
  distribucionSemanal: DiaAsistenciaDTO[];
  tasaAsistenciaSemanal: number; // 0-100 %
}
