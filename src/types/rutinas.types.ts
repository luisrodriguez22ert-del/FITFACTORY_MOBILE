export interface EjercicioDTO {
  id: number;
  nombre: string;
  grupoMuscular: string | null;
  series: number;
  repeticiones: string;
  descansoSegundos: number | null;
  instrucciones: string | null;
}

export interface Ejercicio {
  id: number;
  nombre: string;
  grupoMuscular: string | null;
  detalles: {
    series: number;
    repeticiones: string | number;
    descansoSegundos: number | null;
  };
  instrucciones: string[];
}

export interface RutinaDTO {
  id: number;
  titulo: string;
  objetivo: string | null;
  diaSemana: string | null;
  entrenadorId: number;
  nombreEntrenador: string;
  ejercicios: EjercicioDTO[];
}
