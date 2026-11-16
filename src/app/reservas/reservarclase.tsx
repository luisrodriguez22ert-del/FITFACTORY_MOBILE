import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
} from 'react-native';
interface ClassOption {
  id: string;
  label: string;
}
const CLASS_OPTIONS: ClassOption[] = [
  { id: 'spinning', label: 'Spinning Pro (Cardio y Resistencia)' },
  { id: 'funcional', label: 'Entrenamiento Funcional / Cross' },
  { id: 'personalizado', label: 'Sesión con Entrenador Personalizado' },
  { id: 'musculacion', label: 'Musculación y Peso Libre' },
];

interface ClassPreferenceScreenProps {
  navigation: any;
}

export default function ClassPreferenceScreen({ navigation }: ClassPreferenceScreenProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [showAlert, setShowAlert] = useState<boolean>(false);

  const toggleOption = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    if (selected.length === 0) {
      setShowAlert(true);
      return;
    }
    navigation.navigate('ClassSchedule', { clasesPreferidas: selected });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <View style={styles.progressRow}>
        <View style={[styles.progressDot, styles.progressDotDone]} />
        <View style={[styles.progressDot, styles.progressDotDone]} />
        <View style={[styles.progressDot, styles.progressDotActive]} />
      </View>

      <Text style={styles.title}>¿Qué clases prefieres reservar?</Text>
      <Text style={styles.subtitle}>
        Elige tus actividades habituales en FITFACTORY
      </Text>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {CLASS_OPTIONS.map((option) => {
          const isSelected = selected.includes(option.id);
          return (
            <TouchableOpacity
              key={option.id}
              style={[styles.optionCard, isSelected && styles.optionCardSelected]}
              onPress={() => toggleOption(option.id)}
              activeOpacity={0.8}
            >
              <Text
                style={[styles.optionText, isSelected && styles.optionTextSelected]}
              >
                {option.label}
              </Text>

              {isSelected && (
                <View style={styles.checkBadge}>
                  <Text style={styles.checkBadgeText}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.8}>
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.nextButton, selected.length === 0 && styles.nextButtonDisabled]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={styles.nextButtonText}>Ir al Catálogo de Horarios</Text>
        </TouchableOpacity>
      </View>
      <Modal
        visible={showAlert}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAlert(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Falta un paso</Text>
            <Text style={styles.modalMessage}>
              Elige al menos una clase que te interese antes de continuar.
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowAlert(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.modalButtonText}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const DARK = '#1A1A2E';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 32,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 24,
  },
  progressDot: {
    width: 28,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E5E5',
  },
  progressDotDone: {
    backgroundColor: '#BFE3D4',
  },
  progressDotActive: {
    backgroundColor: DARK,
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    textAlign: 'center',
    color: DARK,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#8A8A8A',
    marginBottom: 44,
    marginTop:30
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: 12,
    paddingBottom: 12,
  },
  optionCard: {
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    borderRadius: 25,
    paddingVertical: 20,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  optionCardSelected: {
    borderColor: DARK,
  },
  optionText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#333333',
    textAlign: 'center',
    paddingVertical:20
  },
  optionTextSelected: {
    color: DARK,
  },
  checkBadge: {
    position: 'absolute',
    top: -10,
    right: 14,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: DARK,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  backButton: {
    width: 56,
    height: 56,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 22,
    color: DARK,
    fontWeight: '700',
  },
  nextButton: {
    flex: 1,
    height: 56,
    borderRadius: 18,
    backgroundColor: DARK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: DARK,
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    marginBottom: 18,
  },
  modalButton: {
    backgroundColor: DARK,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 14,
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
