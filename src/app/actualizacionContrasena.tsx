import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  Image,
  ImageBackground,
} from 'react-native';
import { router } from 'expo-router';

export default function ActualizacionContrasenaScreen() {
  return (
    <ImageBackground
      source={require('./img/fondo4.jpg')}
      style={styles.fondo}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Image
            source={require('./img/check.png')}
            style={styles.logo}
            resizeMode="cover"
          />
          <Text style={styles.title}>¡Contraseña Actualizada!</Text>
          <Text style={styles.subtitle}>
            Tu contraseña se ha actualizado correctamente de forma segura
          </Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.replace('/login')}
          >
            <Text style={styles.buttonText}>Volver a iniciar sesión</Text>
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  fondo: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  logo: {
    width: 150,
    height: 150,
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#f5eeee',
    textAlign: 'center',
    paddingHorizontal: 80,
  },
  subtitle: {
    fontSize: 14,
    color: '#fafafa',
    textAlign: 'center',
    marginBottom: 48,
    marginTop: 20,
    paddingHorizontal: 80,
  },
  button: {
    backgroundColor: '#fafafa',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  buttonText: {
    color: '#020202',
    fontSize: 16,
    fontWeight: 'bold',
  },
});