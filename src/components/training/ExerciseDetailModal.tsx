import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Ejercicio } from '../../types/rutinas.types';

const { width } = Dimensions.get('window');

interface Props {
  visible: boolean;
  ejercicio: Ejercicio | null;
  onClose: () => void;
}

export default function ExerciseDetailModal({ visible, ejercicio, onClose }: Props) {
  if (!ejercicio) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <TouchableOpacity style={styles.btnClose} onPress={onClose}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          
          <Text style={styles.title}>{ejercicio.nombre}</Text>
          <Text style={styles.subtitle}>{ejercicio.grupoMuscular}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{ejercicio.detalles.series}x{ejercicio.detalles.repeticiones}</Text>
              <Text style={styles.statLabel}>Series/Reps</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{ejercicio.detalles.descansoSegundos}s</Text>
              <Text style={styles.statLabel}>Descanso</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Técnica</Text>
          {ejercicio.instrucciones.map((inst: string, idx: number) => (
            <View key={idx} style={styles.bulletRow}>
              <View style={styles.bullet} />
              <Text style={styles.bulletText}>{inst}</Text>
            </View>
          ))}

          <TouchableOpacity style={styles.btnAction} onPress={onClose}>
            <Text style={styles.btnActionText}>Entendido</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 15, 0.90)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#111827',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    minHeight: '50%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  btnClose: {
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    padding: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  statVal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingRight: 10,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1a4aff',
    marginTop: 6,
    marginRight: 10,
  },
  bulletText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    lineHeight: 20,
  },
  btnAction: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 30,
  },
  btnActionText: {
    color: '#111',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
