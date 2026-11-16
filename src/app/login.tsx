import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ImageBackground,
  Image,
  StatusBar,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

/**
 * LoginScreen — pantalla de selección de acceso.
 * Permite al usuario elegir entre iniciar sesión o registrarse.
 */
export default function LoginScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* ─── IMAGEN SUPERIOR: hombre del gym (Men.jpeg) ─── */}
      <ImageBackground
        source={require('./img/hombre_gym.jpg')}
        style={styles.topImage}
        resizeMode="cover"
      >
        {/* Degradado: transparente arriba → negro abajo */}
        <Svg style={StyleSheet.absoluteFill} width={width} height={height * 0.55}>
          <Defs>
            <LinearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0"    stopColor="#111827" stopOpacity="0.25" />
              <Stop offset="0.50" stopColor="#111827" stopOpacity="0.05" />
              <Stop offset="1"    stopColor="#111827" stopOpacity="1"    />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={width} height={height * 0.55} fill="url(#fadeTop)" />
        </Svg>
      </ImageBackground>

      {/* ─── IMAGEN INFERIOR: chica del gym (woman.jpeg) — ancho completo ─── */}
      <ImageBackground
        source={require('./img/chica_gym.jpg')}
        style={styles.bottomImage}
        resizeMode="cover"
      >
        {/* Degradado: negro arriba → azul oscuro → negro abajo */}
        <Svg style={StyleSheet.absoluteFill} width={width} height={height * 0.52}>
          <Defs>
            <LinearGradient id="fadeBottom" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0"    stopColor="#111827" stopOpacity="1"    />
              <Stop offset="0.28" stopColor="#0b1a35" stopOpacity="0.50" />
              <Stop offset="0.65" stopColor="#091426" stopOpacity="0.15" />
              <Stop offset="1"    stopColor="#020810" stopOpacity="0.90" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={width} height={height * 0.52} fill="url(#fadeBottom)" />
        </Svg>
      </ImageBackground>

      {/* ─── CONTENIDO PRINCIPAL (flotante sobre todo) ─── */}
      <View style={styles.content}>

        {/* Ícono de configuración — absoluto, fuera del flujo */}
        <TouchableOpacity style={styles.settingsBtn} activeOpacity={0.7}>
          <Ionicons name="settings-outline" size={24} color="rgba(255,255,255,0.85)" />
        </TouchableOpacity>

        {/* Logo: pegado arriba */}
        <View style={[styles.logoArea, { paddingTop: insets.top + 6 }]}>
          <Image
            source={require('./img/logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
            tintColor="#ffffff"
          />
        </View>

        {/* Nombre: centrado */}
        <View style={styles.titleArea}>
          <Text style={styles.brandName}>FITFACTORY</Text>
          <Text style={styles.brandSub}>FITNESS CLUB</Text>
        </View>

        {/* Botones (zona inferior, sobre la foto de la chica) */}
        <View style={[styles.buttonsArea, { paddingBottom: insets.bottom + 28 }]}>
          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.85}
            onPress={() => router.push('/bienvenido')}
          >
            <Text style={styles.buttonText}>INICIAR SESIÓN</Text>
            <Ionicons name="return-up-forward" size={17} color="#111" style={styles.btnIcon} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.85}
            onPress={() => router.push('/registro')}
          >
            <Text style={styles.buttonText}>REGÍSTRATE</Text>
            <Ionicons name="return-up-forward" size={17} color="#111" style={styles.btnIcon} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#111827',
  },

  /* Imagen hombre: ocupa la mitad superior */
  topImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.55,
    overflow: 'hidden',
  },

  /* Imagen chica: ocupa la mitad inferior, ancho 100% */
  bottomImage: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: width,
    height: height * 0.52,
    overflow: 'hidden',
  },

  /* Contenido flotante encima de ambas imágenes */
  content: {
    flex: 1,
    justifyContent: 'space-between',
    zIndex: 50,
  },

  settingsBtn: {
    position: 'absolute',
    right: 18,
    zIndex: 100,
    padding: 6,
  },

  /* Logo al inicio de la pantalla */
  logoArea: {
    alignItems: 'center',
    paddingTop: 8,
  },
  /* Títulos centrados */
  titleArea: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: height * 0.10,
    paddingHorizontal: 28,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 14,
  },
  brandName: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 4,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
  brandSub: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.72)',
    letterSpacing: 7,
    textAlign: 'center',
    marginTop: 4,
  },

  /* Botones */
  buttonsArea: {
    paddingHorizontal: 30,
    gap: 14,
  },
  button: {
    backgroundColor: '#ffffff',
    borderRadius: 50,
    paddingVertical: 16,
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  buttonText: {
    color: '#111111',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 2,
  },
  btnIcon: {
    marginLeft: 10,
    color: '#111111',
  },
});