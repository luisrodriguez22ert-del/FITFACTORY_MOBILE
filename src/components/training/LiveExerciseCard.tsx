import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Alert } from '../../lib/alert';
import { Ionicons } from '@expo/vector-icons';
import type { EjercicioDTO } from '../../types/rutinas.types';
import type {
  RegistroSerieDTO,
  TipoSerie,
  UltimoHistorialDTO,
} from '../../types/entrenamiento.types';
import {
  registrarSerieService,
  eliminarSerieService,
  getUltimoHistorialService,
} from '../../services/entrenamientoService';
import * as Haptics from 'expo-haptics';
import { useLiveWorkoutStore } from '../../store/liveWorkoutStore';
import ExerciseHistoryModal from './ExerciseHistoryModal';

interface LocalSerieState {
  id?: number;
  numeroSerie: number;
  tipoSerie: TipoSerie;
  pesoKg: string;
  repeticiones: string;
  completada: boolean;
  esRecordPersonal?: boolean;
}

interface Props {
  ejercicio: EjercicioDTO;
  sesionId: number;
}

export default function LiveExerciseCard({ ejercicio, sesionId }: Props) {
  const sesionActiva = useLiveWorkoutStore((s) => s.sesionActiva);
  const agregarOActualizarSerie = useLiveWorkoutStore((s) => s.agregarOActualizarSerie);
  const eliminarSerieLocal = useLiveWorkoutStore((s) => s.eliminarSerieLocal);
  const iniciarDescanso = useLiveWorkoutStore((s) => s.iniciarDescanso);

  const [ultimoHistorial, setUltimoHistorial] = useState<UltimoHistorialDTO | null>(null);
  const [loadingHistorial, setLoadingHistorial] = useState(false);
  const [savingSetIndex, setSavingSetIndex] = useState<number | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Inicializar series a partir de las ya guardadas en la sesión activa o por defecto
  const [seriesLocales, setSeriesLocales] = useState<LocalSerieState[]>(() => {
    const seriesExistentes =
      sesionActiva?.series.filter(
        (s) =>
          (s.ejercicioId && s.ejercicioId === ejercicio.id) ||
          s.nombreEjercicio.toLowerCase() === ejercicio.nombre.toLowerCase()
      ) || [];

    if (seriesExistentes.length > 0) {
      return seriesExistentes.map((s) => ({
        id: s.id,
        numeroSerie: s.numeroSerie,
        tipoSerie: s.tipoSerie,
        pesoKg: s.pesoKg.toString(),
        repeticiones: s.repeticiones.toString(),
        completada: s.completada,
        esRecordPersonal: s.esRecordPersonal,
      }));
    }

    // Si no hay series previas, pre-generar las series planificadas
    const cantidadSeries = Math.max(ejercicio.series || 3, 1);
    const iniciales: LocalSerieState[] = [];
    for (let i = 1; i <= cantidadSeries; i++) {
      iniciales.push({
        numeroSerie: i,
        tipoSerie: 'NORMAL',
        pesoKg: '',
        repeticiones: ejercicio.repeticiones ? ejercicio.repeticiones.split('-')[0].trim() : '10',
        completada: false,
      });
    }
    return iniciales;
  });

  // Consultar historial del ejercicio
  useEffect(() => {
    let isMounted = true;
    setLoadingHistorial(true);
    getUltimoHistorialService(ejercicio.id, ejercicio.nombre)
      .then((data) => {
        if (isMounted) {
          setUltimoHistorial(data);
          // Si los inputs de peso están vacíos y tenemos peso previo, precargar como sugerencia
          if (data.ultimoPesoKg) {
            setSeriesLocales((prev) =>
              prev.map((s) =>
                s.pesoKg === '' ? { ...s, pesoKg: data.ultimoPesoKg!.toString() } : s
              )
            );
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoadingHistorial(false);
      });

    return () => {
      isMounted = false;
    };
  }, [ejercicio.id, ejercicio.nombre]);

  const handleUpdateSerie = (
    index: number,
    field: keyof LocalSerieState,
    value: any
  ) => {
    setSeriesLocales((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleToggleTipo = (index: number) => {
    const tipos: TipoSerie[] = ['NORMAL', 'CALENTAMIENTO', 'DROP_SET', 'AL_FALLO'];
    const actual = seriesLocales[index].tipoSerie;
    const nextIndex = (tipos.indexOf(actual) + 1) % tipos.length;
    handleUpdateSerie(index, 'tipoSerie', tipos[nextIndex]);
  };

  const handleCompletarSerie = async (index: number) => {
    const s = seriesLocales[index];
    const peso = parseFloat(s.pesoKg);
    const reps = parseInt(s.repeticiones, 10);

    if (isNaN(peso) || peso < 0) {
      Alert.alert('Valor inválido', 'Por favor ingresa un peso válido (ej. 50)');
      return;
    }
    if (isNaN(reps) || reps <= 0) {
      Alert.alert('Valor inválido', 'Por favor ingresa repeticiones válidas (ej. 10)');
      return;
    }

    try {
      setSavingSetIndex(index);
      const guardada = await registrarSerieService(sesionId, {
        serieId: s.id,
        ejercicioId: ejercicio.id,
        nombreEjercicio: ejercicio.nombre,
        numeroSerie: s.numeroSerie,
        tipoSerie: s.tipoSerie,
        pesoKg: peso,
        repeticiones: reps,
        completada: !s.completada,
      });

      // Actualizar en el estado local
      handleUpdateSerie(index, 'id', guardada.id);
      handleUpdateSerie(index, 'completada', guardada.completada);
      handleUpdateSerie(index, 'esRecordPersonal', guardada.esRecordPersonal);

      // Actualizar en store global
      agregarOActualizarSerie(guardada);

      // Iniciar descanso si se acaba de marcar como completada
      if (guardada.completada) {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const descansoSecs = ejercicio.descansoSegundos || 60;
        iniciarDescanso(descansoSecs, ejercicio.nombre);
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo guardar la serie');
    } finally {
      setSavingSetIndex(null);
    }
  };

  const handleAgregarSerie = () => {
    const ultimoPeso =
      seriesLocales.length > 0
        ? seriesLocales[seriesLocales.length - 1].pesoKg
        : '';
    const ultimasReps =
      seriesLocales.length > 0
        ? seriesLocales[seriesLocales.length - 1].repeticiones
        : '10';

    setSeriesLocales((prev) => [
      ...prev,
      {
        numeroSerie: prev.length + 1,
        tipoSerie: 'NORMAL',
        pesoKg: ultimoPeso,
        repeticiones: ultimasReps,
        completada: false,
      },
    ]);
  };

  const handleEliminarSerie = async (index: number) => {
    const s = seriesLocales[index];
    if (s.id) {
      try {
        await eliminarSerieService(sesionId, s.id);
        eliminarSerieLocal(s.id);
      } catch (e) {
        // Ignorar o alertar
      }
    }
    setSeriesLocales((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((item, idx) => ({ ...item, numeroSerie: idx + 1 }))
    );
  };

  const getTipoBadgeText = (tipo: TipoSerie) => {
    switch (tipo) {
      case 'CALENTAMIENTO':
        return 'C';
      case 'DROP_SET':
        return 'D';
      case 'AL_FALLO':
        return 'F';
      default:
        return 'N';
    }
  };

  return (
    <View style={styles.card}>
      {/* Encabezado del ejercicio */}
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.ejercicioNombre}>{ejercicio.nombre}</Text>
          <Text style={styles.ejercicioMeta}>
            {ejercicio.grupoMuscular || 'General'} • Meta: {ejercicio.series}x
            {ejercicio.repeticiones} • {ejercicio.descansoSegundos || 60}s
          </Text>
        </View>

        {ultimoHistorial?.ultimoPesoKg ? (
          <TouchableOpacity
            style={styles.historyBadge}
            onPress={() => setShowHistoryModal(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="stats-chart" size={12} color="#60a5fa" />
            <Text style={styles.historyText}>
              Ant: {ultimoHistorial.ultimoPesoKg}kg × {ultimoHistorial.ultimasRepeticiones}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.historyBadge}
            onPress={() => setShowHistoryModal(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="stats-chart-outline" size={12} color="#60a5fa" />
            <Text style={styles.historyText}>Historial</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Cabecera de la tabla de series */}
      <View style={styles.tableHeader}>
        <Text style={[styles.colHeader, { width: 34 }]}>SET</Text>
        <Text style={[styles.colHeader, { width: 36 }]}>TIPO</Text>
        <Text style={[styles.colHeader, { flex: 1, textAlign: 'center' }]}>KG</Text>
        <Text style={[styles.colHeader, { flex: 1, textAlign: 'center' }]}>REPS</Text>
        <Text style={[styles.colHeader, { width: 44, textAlign: 'center' }]}>✓</Text>
      </View>

      {/* Lista de filas de series */}
      {seriesLocales.map((s, index) => {
        const isSaving = savingSetIndex === index;

        return (
          <View
            key={index}
            style={[
              styles.setRow,
              s.completada && styles.setRowCompleted,
            ]}
          >
            {/* Número de Serie */}
            <View style={styles.colNumber}>
              <Text style={styles.setNumberText}>{s.numeroSerie}</Text>
            </View>

            {/* Selector de Tipo (N, C, D, F) */}
            <TouchableOpacity
              style={[
                styles.tipoBadge,
                s.tipoSerie === 'CALENTAMIENTO' && styles.tipoCalentamiento,
                s.tipoSerie === 'DROP_SET' && styles.tipoDrop,
                s.tipoSerie === 'AL_FALLO' && styles.tipoFallo,
              ]}
              onPress={() => handleToggleTipo(index)}
              activeOpacity={0.7}
            >
              <Text style={styles.tipoBadgeText}>{getTipoBadgeText(s.tipoSerie)}</Text>
            </TouchableOpacity>

            {/* Input Peso */}
            <View style={styles.inputWrapper}>
              <TextInput
                style={[styles.input, s.completada && styles.inputCompleted]}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={s.pesoKg}
                onChangeText={(val) => handleUpdateSerie(index, 'pesoKg', val)}
                editable={!isSaving}
              />
            </View>

            {/* Input Reps */}
            <View style={styles.inputWrapper}>
              <TextInput
                style={[styles.input, s.completada && styles.inputCompleted]}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={s.repeticiones}
                onChangeText={(val) => handleUpdateSerie(index, 'repeticiones', val)}
                editable={!isSaving}
              />
            </View>

            {/* Botón Completar / Guardar */}
            <TouchableOpacity
              style={[
                styles.btnCheck,
                s.completada && styles.btnCheckCompleted,
                s.esRecordPersonal && styles.btnCheckPR,
              ]}
              onPress={() => handleCompletarSerie(index)}
              disabled={isSaving}
              activeOpacity={0.7}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Ionicons
                  name={s.completada ? 'checkmark' : 'checkmark-outline'}
                  size={20}
                  color={s.completada ? '#000000' : 'rgba(255,255,255,0.4)'}
                />
              )}
            </TouchableOpacity>
          </View>
        );
      })}

      {/* Botón Agregar Serie */}
      <TouchableOpacity
        style={styles.btnAddSet}
        onPress={handleAgregarSerie}
        activeOpacity={0.7}
      >
        <Ionicons name="add" size={16} color="#60a5fa" />
        <Text style={styles.btnAddSetText}>Agregar Serie</Text>
      </TouchableOpacity>

      {/* Modal de Evolución e Historial del Ejercicio */}
      <ExerciseHistoryModal
        visible={showHistoryModal}
        ejercicioId={ejercicio.id}
        nombreEjercicio={ejercicio.nombre}
        onClose={() => setShowHistoryModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#111827',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
    gap: 8,
  },
  ejercicioNombre: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  ejercicioMeta: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
  historyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(96, 165, 250, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  historyText: {
    color: '#60a5fa',
    fontSize: 11,
    fontWeight: '600',
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 8,
    gap: 8,
  },
  colHeader: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 11,
    fontWeight: 'bold',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 8,
    borderRadius: 10,
  },
  setRowCompleted: {
    backgroundColor: 'rgba(74, 222, 128, 0.05)',
  },
  colNumber: {
    width: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setNumberText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  tipoBadge: {
    width: 36,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipoCalentamiento: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  tipoDrop: {
    backgroundColor: 'rgba(168, 85, 247, 0.2)',
  },
  tipoFallo: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  tipoBadgeText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  inputWrapper: {
    flex: 1,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: 10,
    height: 38,
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputCompleted: {
    color: 'rgba(255, 255, 255, 0.8)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  btnCheck: {
    width: 44,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  btnCheckCompleted: {
    backgroundColor: '#4ade80',
    borderColor: '#4ade80',
  },
  btnCheckPR: {
    borderWidth: 2,
    borderColor: '#f59e0b',
  },
  btnAddSet: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginTop: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(96, 165, 250, 0.08)',
    gap: 6,
  },
  btnAddSetText: {
    color: '#60a5fa',
    fontSize: 13,
    fontWeight: 'bold',
  },
});
