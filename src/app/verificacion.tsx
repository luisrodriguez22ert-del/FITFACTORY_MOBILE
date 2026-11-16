import React, { useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ActivityIndicator,
  SafeAreaView,
  ImageBackground,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useVerifyCode } from '../hooks/useAuth';
import { forgotPasswordService } from '../services/authService';
import { getErrorMessage } from '../lib/apiError';
import { Alert } from '../lib/alert';

export default function VerificacionScreen() {
  const [codigo, setCodigo] = useState('');
  const inputRef = useRef<TextInput>(null);

  // El email llega como parámetro desde la pantalla anterior
  const { email } = useLocalSearchParams<{ email?: string }>();

  const { mutate: verifyCode, isPending } = useVerifyCode();

  const handleVerificarCodigo = () => {
    if (codigo.length < 6) {
      Alert.alert('Código incompleto', 'Ingresa los 6 dígitos del código');
      return;
    }
    if (!email) {
      Alert.alert('Error', 'Falta el correo. Vuelve a solicitar el código.');
      return;
    }
    verifyCode(
      { email, codigo },
      { onError: (err) => Alert.alert('Código inválido', getErrorMessage(err, 'No se pudo verificar el código.')) }
    );
  };

  const handleReenviar = async () => {
    if (!email) { router.back(); return; }
    try {
      await forgotPasswordService({ email });
      setCodigo('');
      Alert.alert('Código reenviado', 'Revisa tu correo (también la carpeta de spam).');
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'No se pudo reenviar el código.'));
    }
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
          <Text style={styles.title}>Verificación de Código</Text>
          <Text style={styles.subtitle}>
            Ingresa el código de 6 dígitos enviado a tu correo
          </Text>

          <TouchableWithoutFeedback onPress={() => inputRef.current?.focus()}>
            <View style={styles.wrapper}>
              <TextInput
                ref={inputRef}
                value={codigo}
                onChangeText={(t) => setCodigo(t.replace(/\D/g, ''))}
                maxLength={6}
                keyboardType="number-pad"
                style={styles.inputOculto}
                autoFocus
                editable={!isPending}
              />
              <View style={[styles.fila, { gap: 8 }]}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.caja,
                      { width: 46, height: 56 },
                      codigo.length === i && styles.cajaActiva,
                    ]}
                  >
                    <Text style={styles.digito}>{codigo[i] ?? ''}</Text>
                  </View>
                ))}
              </View>
            </View>
          </TouchableWithoutFeedback>

          <TouchableOpacity
            style={[styles.button, isPending && styles.buttonDisabled]}
            onPress={handleVerificarCodigo}
            disabled={isPending}
          >
            {isPending ? (
              <ActivityIndicator color="#020202" />
            ) : (
              <Text style={styles.buttonText}>Verificar Código</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>¿No recibiste el código? </Text>
          <TouchableOpacity onPress={handleReenviar}>
            <Text style={styles.linkTextBold}>Reenviar</Text>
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
  wrapper: {
    position: 'relative',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  inputOculto: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0,
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  caja: {
    width: 80,
    height: 60,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cajaActiva: {
    borderColor: '#fff',
  },
  digito: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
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
    marginRight: 150,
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
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 20,
  },
  registerText: {
    color: '#444',
    fontSize: 14,
  },
  linkTextBold: {
    color: '#f6f7c0',
    fontSize: 14,
    fontWeight: 'bold',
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