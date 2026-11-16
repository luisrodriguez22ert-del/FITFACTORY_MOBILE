import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  ImageBackground,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { resetPasswordService } from '../services/authService';
import { getErrorMessage } from '../lib/apiError';
import { Alert } from '../lib/alert';

export default function NuevaContrasenaScreen() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { email, codigo } = useLocalSearchParams<{
    email?: string;
    codigo?: string;
  }>();

  const { mutate: resetPassword, isPending } = useMutation({
    mutationFn: () =>
      resetPasswordService({
        email: email ?? '',
        codigo: codigo ?? '',
        nuevaPassword: password,
      }),
    onSuccess: () => {
      router.replace('/actualizacionContrasena');
    },
    onError: (err) => {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo actualizar la contraseña. Intenta de nuevo.'));
    },
  });

  const handleActualizar = () => {
    if (!password.trim()) {
      Alert.alert('Error', 'Ingresa una contraseña nueva.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Error', 'La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden.');
      return;
    }
    resetPassword();
  };

  return (
    <ImageBackground
      source={require('./img/fondo4.jpg')}
      style={styles.fondo}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={styles.title}>Crea una nueva Contraseña</Text>
          <Text style={styles.subtitle}>
            Tu nueva contraseña debe tener al menos 8 caracteres para proteger
            tu cuenta
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Nueva Contraseña"
            placeholderTextColor="#e7d9d9"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            editable={!isPending}
          />
          <TextInput
            style={styles.input}
            placeholder="Confirmar Contraseña"
            placeholderTextColor="#e7d9d9"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            editable={!isPending}
          />

          <TouchableOpacity
            style={[styles.button, isPending && styles.buttonDisabled]}
            onPress={handleActualizar}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator color="#020202" />
            ) : (
              <Text style={styles.buttonText}>Actualizar Contraseña</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    paddingHorizontal: 28,
    paddingTop: 140,
  },
  fondo: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 30,
    paddingHorizontal: 14,
    paddingVertical: 19,
    fontSize: 15,
    marginBottom: 14,
    alignSelf: 'stretch',
    color: '#fff',
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#f5eeee',
  },
  subtitle: {
    fontSize: 14,
    color: '#fafafa',
    marginBottom: 48,
    marginTop: 20,
  },
  button: {
    backgroundColor: '#fafafa',
    paddingVertical: 14,
    borderRadius: 30,
    alignSelf: 'stretch',
    marginTop: 40,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#020202',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});