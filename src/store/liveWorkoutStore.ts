import { create } from 'zustand';
import type {
  SesionEntrenamientoDTO,
  RegistroSerieDTO,
} from '../types/entrenamiento.types';

export interface DescansoState {
  activo: boolean;
  pausado: boolean;
  tiempoRestante: number;
  totalSegundos: number;
  nombreEjercicio: string;
}

interface LiveWorkoutState {
  sesionActiva: SesionEntrenamientoDTO | null;
  segundosTranscurridos: number;
  descanso: DescansoState | null;

  // Acciones de sesión
  setSesionActiva: (sesion: SesionEntrenamientoDTO | null) => void;
  incrementarSegundos: () => void;
  setSegundosTranscurridos: (segundos: number) => void;
  agregarOActualizarSerie: (serie: RegistroSerieDTO) => void;
  eliminarSerieLocal: (serieId: number) => void;
  limpiarSesion: () => void;

  // Acciones de descanso
  iniciarDescanso: (segundos: number, nombreEjercicio: string) => void;
  decrementarDescanso: () => void;
  togglePausarDescanso: () => void;
  sumarTiempoDescanso: (segundos: number) => void;
  detenerDescanso: () => void;
}

export const useLiveWorkoutStore = create<LiveWorkoutState>((set, get) => ({
  sesionActiva: null,
  segundosTranscurridos: 0,
  descanso: null,

  setSesionActiva: (sesion) => {
    let secs = 0;
    if (sesion && sesion.fechaInicio) {
      const inicio = new Date(sesion.fechaInicio).getTime();
      const ahora = Date.now();
      secs = Math.max(0, Math.floor((ahora - inicio) / 1000));
    }
    set({ sesionActiva: sesion, segundosTranscurridos: secs });
  },

  incrementarSegundos: () =>
    set((state) => ({ segundosTranscurridos: state.segundosTranscurridos + 1 })),

  setSegundosTranscurridos: (segundos) => set({ segundosTranscurridos: segundos }),

  agregarOActualizarSerie: (serie) =>
    set((state) => {
      if (!state.sesionActiva) return state;

      const seriesExistentes = [...state.sesionActiva.series];
      const index = seriesExistentes.findIndex((s) => s.id === serie.id);

      if (index >= 0) {
        seriesExistentes[index] = serie;
      } else {
        seriesExistentes.push(serie);
      }

      // Recalcular métricas locales inmediatamente
      const completadas = seriesExistentes.filter((s) => s.completada);
      const volumen = completadas.reduce((acc, curr) => acc + curr.pesoKg * curr.repeticiones, 0);

      return {
        sesionActiva: {
          ...state.sesionActiva,
          series: seriesExistentes,
          totalSeries: completadas.length,
          volumenTotalKg: Math.round(volumen * 10) / 10,
        },
      };
    }),

  eliminarSerieLocal: (serieId) =>
    set((state) => {
      if (!state.sesionActiva) return state;

      const seriesFiltradas = state.sesionActiva.series.filter((s) => s.id !== serieId);
      const completadas = seriesFiltradas.filter((s) => s.completada);
      const volumen = completadas.reduce((acc, curr) => acc + curr.pesoKg * curr.repeticiones, 0);

      return {
        sesionActiva: {
          ...state.sesionActiva,
          series: seriesFiltradas,
          totalSeries: completadas.length,
          volumenTotalKg: Math.round(volumen * 10) / 10,
        },
      };
    }),

  limpiarSesion: () =>
    set({
      sesionActiva: null,
      segundosTranscurridos: 0,
      descanso: null,
    }),

  iniciarDescanso: (segundos, nombreEjercicio) => {
    const total = Math.max(segundos, 15);
    set({
      descanso: {
        activo: true,
        pausado: false,
        tiempoRestante: total,
        totalSegundos: total,
        nombreEjercicio,
      },
    });
  },

  decrementarDescanso: () =>
    set((state) => {
      if (!state.descanso || !state.descanso.activo || state.descanso.pausado) {
        return state;
      }
      const nuevoTiempo = state.descanso.tiempoRestante - 1;
      if (nuevoTiempo <= 0) {
        return { descanso: null };
      }
      return {
        descanso: {
          ...state.descanso,
          tiempoRestante: nuevoTiempo,
        },
      };
    }),

  togglePausarDescanso: () =>
    set((state) => {
      if (!state.descanso) return state;
      return {
        descanso: {
          ...state.descanso,
          pausado: !state.descanso.pausado,
        },
      };
    }),

  sumarTiempoDescanso: (segundos) =>
    set((state) => {
      if (!state.descanso) return state;
      const nuevo = Math.max(5, state.descanso.tiempoRestante + segundos);
      return {
        descanso: {
          ...state.descanso,
          tiempoRestante: nuevo,
          totalSegundos: Math.max(state.descanso.totalSegundos, nuevo),
        },
      };
    }),

  detenerDescanso: () => set({ descanso: null }),
}));
