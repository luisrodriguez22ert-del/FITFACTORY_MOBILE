export interface UserMetrics {
  pesoKg: number;
  alturaCm: number;
  imc: number;
  asistenciasMes: number;
}

export interface MembershipInfo {
  planActual: string;
  fechaCorte: string;
  estadoPago: 'Al día' | 'Pendiente' | 'Vencido';
}

export interface UserProfile {
  id: string;
  nombreCompleto: string;
  correo: string;
  avatar: string;
  membresia: MembershipInfo;
  metricas: UserMetrics;
}
