import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Alert } from '../lib/alert';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { actualizarPerfil } from '../services/authService';

const OBJETIVOS = ['Pérdida de grasa', 'Ganancia muscular', 'Mantenimiento'];

export default function EditarPerfilScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const [nombre, setNombre] = useState(user?.nombre || '');
  const [telefono, setTelefono] = useState(user?.telefono || '');
  const [pesoStr, setPesoStr] = useState(user?.peso?.toString() || '');
  const [alturaStr, setAlturaStr] = useState(user?.altura?.toString() || '');
  const [objetivo, setObjetivo] = useState(user?.objetivoFitness || OBJETIVOS[0]);
  
  const [loading, setLoading] = useState(false);

  const handleGuardar = async () => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return;
    }

    const peso = parseFloat(pesoStr);
    const altura = parseFloat(alturaStr);

    if (pesoStr && (isNaN(peso) || peso < 30 || peso > 300)) {
      Alert.alert('Error', 'Ingresa un peso válido (30-300 kg)');
      return;
    }

    if (alturaStr && (isNaN(altura) || altura < 100 || altura > 250)) {
      Alert.alert('Error', 'Ingresa una altura válida (100-250 cm)');
      return;
    }

    setLoading(true);
    try {
      const response = await actualizarPerfil({
        nombre,
        telefono,
        peso: pesoStr ? peso : null,
        altura: alturaStr ? altura : null,
        objetivoFitness: objetivo,
      });

      updateUser({
        nombre: response.nombre,
        peso: response.peso,
        altura: response.altura,
        imc: response.imc,
        objetivoFitness: response.objetivoFitness,
      });

      Alert.alert('Éxito', 'Perfil guardado', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.root} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Perfil</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Nombre completo</Text>
          <TextInput
            style={styles.input}
            value={nombre}
            onChangeText={setNombre}
            placeholderTextColor="rgba(255,255,255,0.4)"
            placeholder="Tu nombre"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Teléfono</Text>
          <TextInput
            style={styles.input}
            value={telefono}
            onChangeText={setTelefono}
            placeholderTextColor="rgba(255,255,255,0.4)"
            placeholder="123456789"
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>Peso (kg)</Text>
            <TextInput
              style={styles.input}
              value={pesoStr}
              onChangeText={setPesoStr}
              placeholderTextColor="rgba(255,255,255,0.4)"
              placeholder="Ej: 75.5"
              keyboardType="decimal-pad"
            />
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>Altura (cm)</Text>
            <TextInput
              style={styles.input}
              value={alturaStr}
              onChangeText={setAlturaStr}
              placeholderTextColor="rgba(255,255,255,0.4)"
              placeholder="Ej: 175"
              keyboardType="number-pad"
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Objetivo Fitness</Text>
          <View style={styles.chipsContainer}>
            {OBJETIVOS.map((obj) => {
              const isActive = objetivo === obj;
              return (
                <TouchableOpacity
                  key={obj}
                  style={[styles.chip, isActive && styles.chipActive]}
                  onPress={() => setObjetivo(obj)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                    {obj}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleGuardar}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.saveBtnText}>
            {loading ? 'Guardando...' : 'Guardar Cambios'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0a101d' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  scroll: { padding: 24, paddingBottom: 100 },
  row: { flexDirection: 'row' },
  formGroup: { marginBottom: 20 },
  label: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginBottom: 8, fontWeight: '600' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  chipActive: { backgroundColor: '#1a4aff', borderColor: '#1a4aff' },
  chipText: { color: 'rgba(255,255,255,0.6)', fontSize: 14, fontWeight: '600' },
  chipTextActive: { color: '#fff', fontWeight: 'bold' },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    backgroundColor: '#0a101d',
  },
  saveBtn: {
    backgroundColor: '#1a4aff',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
