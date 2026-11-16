import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Vibration,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLiveWorkoutStore } from '../../store/liveWorkoutStore';

export default function WorkoutRestTimer() {
  const descanso = useLiveWorkoutStore((s) => s.descanso);
  const decrementarDescanso = useLiveWorkoutStore((s) => s.decrementarDescanso);
  const togglePausar = useLiveWorkoutStore((s) => s.togglePausarDescanso);
  const sumarTiempo = useLiveWorkoutStore((s) => s.sumarTiempoDescanso);
  const detenerDescanso = useLiveWorkoutStore((s) => s.detenerDescanso);

  const prevTiempoRef = useRef<number | null>(null);

  useEffect(() => {
    if (!descanso || !descanso.activo || descanso.pausado) return;

    const interval = setInterval(() => {
      decrementarDescanso();
    }, 1000);

    return () => clearInterval(interval);
  }, [descanso?.activo, descanso?.pausado, decrementarDescanso]);

  // Vibración háptica nativa al finalizar el descanso
  useEffect(() => {
    if (descanso && descanso.tiempoRestante === 1) {
      prevTiempoRef.current = 1;
    } else if (prevTiempoRef.current === 1 && !descanso) {
      // El temporizador llegó a 0 y se cerró
      try {
        if (Platform.OS === 'android' || Platform.OS === 'ios') {
          Vibration.vibrate([0, 300, 150, 300]);
        }
      } catch (e) {
        // Ignorar si el dispositivo no soporta vibración
      }
      prevTiempoRef.current = null;
    }
  }, [descanso]);

  if (!descanso || !descanso.activo) {
    return null;
  }

  const minutos = Math.floor(descanso.tiempoRestante / 60);
  const segundos = descanso.tiempoRestante % 60;
  const tiempoFormateado = `${minutos}:${segundos < 10 ? '0' : ''}${segundos}`;
  const porcentaje = Math.max(
    0,
    Math.min(100, (descanso.tiempoRestante / descanso.totalSegundos) * 100)
  );

  return (
    <View style={styles.container}>
      {/* Barra de progreso superior */}
      <View style={styles.progressBarTrack}>
        <View style={[styles.progressBarFill, { width: `${porcentaje}%` }]} />
      </View>

      <View style={styles.content}>
        <View style={styles.leftInfo}>
          <View style={styles.timerIconBox}>
            <Ionicons name="timer-outline" size={20} color="#1a4aff" />
          </View>
          <View>
            <Text style={styles.label}>Descanso: {descanso.nombreEjercicio}</Text>
            <Text style={styles.timeText}>
              {tiempoFormateado}
              {descanso.pausado && <Text style={styles.pauseBadge}> (Pausado)</Text>}
            </Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => sumarTiempo(30)}
            activeOpacity={0.7}
          >
            <Text style={styles.btnSecondaryText}>+30s</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnIcon}
            onPress={togglePausar}
            activeOpacity={0.7}
          >
            <Ionicons
              name={descanso.pausado ? 'play' : 'pause'}
              size={18}
              color="#ffffff"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnClose}
            onPress={detenerDescanso}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={20} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: '#111827',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(26, 74, 255, 0.4)',
    overflow: 'hidden',
    shadowColor: '#1a4aff',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 12,
    zIndex: 999,
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    width: '100%',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#1a4aff',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  leftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(26, 74, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  label: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 11,
    fontWeight: '600',
    maxWidth: 150,
  },
  timeText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  pauseBadge: {
    fontSize: 12,
    color: '#f59e0b',
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  btnSecondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  btnSecondaryText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  btnIcon: {
    backgroundColor: '#1a4aff',
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnClose: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
