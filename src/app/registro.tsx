import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  StatusBar,
  Dimensions,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useRegister } from '../hooks/useAuth';
import { getErrorMessage } from '../lib/apiError';
import { Alert } from '../lib/alert';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

export default function RegistroScreen() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [aceptaDatos, setAceptaDatos] = useState(false);
  const insets = useSafeAreaInsets();

  const { mutate: register, isPending, error } = useRegister();

  const handleRegister = () => {
    if (!nombre.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Error', 'Por favor completa todos los campos.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Error', 'La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (!aceptaDatos) {
      Alert.alert('Consentimiento requerido', 'Debes aceptar el tratamiento de tus datos personales para crear la cuenta.');
      return;
    }
    register({ nombre: nombre.trim(), email: email.trim().toLowerCase(), password });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* ─── FONDO: degradado azul → negro ─── */}
      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <Defs>
          <LinearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0"    stopColor="#0d2a6e" stopOpacity="1" />
            <Stop offset="0.40" stopColor="#0a1e52" stopOpacity="1" />
            <Stop offset="0.75" stopColor="#060e28" stopOpacity="1" />
            <Stop offset="1"    stopColor="#000000" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill="url(#bgGrad)" />
      </Svg>

      <View style={[styles.container, { paddingTop: insets.top }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView 
            contentContainerStyle={{ flexGrow: 1 }} 
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              <Image
                source={require('./img/logo.jpg')}
                style={styles.logo}
                resizeMode="contain"
                tintColor="#ffffff"
              />
              <Text style={styles.title}>Crea tu Cuenta</Text>

              {/* Error del servidor */}
              {error && (
                <Text style={styles.errorText}>
                  {getErrorMessage(error, 'No se pudo crear la cuenta.')}
                </Text>
              )}

              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Nombres y Apellidos"
                  placeholderTextColor="rgba(255,255,255,0.6)"
                  value={nombre}
                  onChangeText={setNombre}
                  autoCapitalize="words"
                  editable={!isPending}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Correo electrónico"
                  placeholderTextColor="rgba(255,255,255,0.6)"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isPending}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Contraseña"
                  placeholderTextColor="rgba(255,255,255,0.6)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  editable={!isPending}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Confirmar Contraseña"
                  placeholderTextColor="rgba(255,255,255,0.6)"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  editable={!isPending}
                />
              </View>

              {/* Consentimiento — Ley N.° 29733 (finalidad explícita, incluye analítica del modelo ML) */}
              <TouchableOpacity
                style={styles.consentRow}
                activeOpacity={0.8}
                onPress={() => setAceptaDatos((v) => !v)}
                disabled={isPending}
              >
                <Ionicons
                  name={aceptaDatos ? 'checkbox' : 'square-outline'}
                  size={22}
                  color="#ffffff"
                />
                <Text style={styles.consentText}>
                  Autorizo a FitFactory a tratar mis datos personales para gestionar mi cuenta y
                  reservas, y para análisis estadístico (incluido el pronóstico de asistencia) con
                  fines de mejora del servicio. Puedo retirar mi consentimiento en cualquier momento.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, isPending && styles.buttonDisabled]}
                onPress={handleRegister}
                disabled={isPending}
              >
                {isPending ? (
                  <ActivityIndicator color="#020202" />
                ) : (
                  <Text style={styles.buttonText}>Crear Cuenta</Text>
                )}
              </TouchableOpacity>

              <View style={styles.loginContainer}>
                <Text style={styles.loginText}>¿Ya tienes una cuenta? </Text>
                <TouchableOpacity onPress={() => router.push('/bienvenido')}>
                  <Text style={styles.linkTextBold}>Inicia sesión aquí</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  backButton: {
    position: 'absolute',
    top: 10,
    left: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'left',
    marginBottom: 20,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 18,
  },
  consentText: {
    flex: 1,
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    lineHeight: 17,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
    marginBottom: 10,
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 15,
    marginBottom: 16,
    color: '#fff',
  },
  button: {
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: 'center',
    shadowColor: '#1a4aff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#111111',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  loginText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
  },
  linkTextBold: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});