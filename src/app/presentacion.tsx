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

export default function PresentacionScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* ─── FONDO: foto del grupo en el gym ─── */}
      <ImageBackground
        source={require('./img/presentation.jpg')}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      {/* ─── DEGRADADO: azul oscuro arriba → transparente → negro abajo ─── */}
      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <Defs>
          <LinearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            {/* Arriba: azul oscuro */}
            <Stop offset="0"    stopColor="#060f28" stopOpacity="0.95" />
            <Stop offset="0.28" stopColor="#0a1840" stopOpacity="0.75" />
            {/* Centro: se abre para ver la foto del grupo */}
            <Stop offset="0.50" stopColor="#0d1e4a" stopOpacity="0.20" />
            {/* Desde el 65%: negro crece rápido */}
            <Stop offset="0.65" stopColor="#030810" stopOpacity="0.70" />
            <Stop offset="0.78" stopColor="#010408" stopOpacity="0.95" />
            <Stop offset="0.88" stopColor="#000000" stopOpacity="1"    />
            <Stop offset="1"    stopColor="#000000" stopOpacity="1"    />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={height} fill="url(#bgGrad)" />
      </Svg>

      {/* ─── CONTENIDO ─── */}
      <View style={styles.content}>

        {/* Ícono de configuración — absoluto, fuera del flujo */}
        <TouchableOpacity style={styles.settingsBtn} activeOpacity={0.7}>
          <Ionicons name="settings-outline" size={24} color="rgba(255,255,255,0.80)" />
        </TouchableOpacity>

        {/* Logo + Título: pegados arriba */}
        <View style={[styles.brandArea, { paddingTop: insets.top + 6 }]}>
          <Image
            source={require('./img/logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
            tintColor="#ffffff"
          />
          <Text style={styles.titleLine1}>FITFACTORY</Text>
          <Text style={styles.titleLine2}>FITNESS CLUB</Text>
        </View>

        {/* Spacer: deja la foto del grupo visible en el centro */}
        <View style={styles.spacer} />

        {/* Frase + Botón al fondo */}
        <View style={[styles.buttonsArea, { paddingBottom: insets.bottom + 28 }]}>
          <Text style={styles.subtitle}>
            Reserva tus clases grupales y{'\n'}entrenamientos en tiempo real
          </Text>
          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.85}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.buttonText}>Comenzar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ─── RELLENO NEGRO ABSOLUTO al fondo (cubre safe area y cualquier gap) ─── */}
      <View style={styles.bottomBlackFill} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },

  content: {
    flex: 1,
    zIndex: 10,
  },

  settingsBtn: {
    position: 'absolute',
    right: 18,
    zIndex: 100,
    padding: 6,
  },

  /* Logo y títulos: al inicio de la pantalla, sin padding extra */
  brandArea: {
    alignItems: 'center',
    paddingTop: 8,
    paddingHorizontal: 28,
  },

  logo: {
    width: 130,
    height: 130,
    marginBottom: 16,
  },

  titleLine1: {
    fontSize: 40,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 4,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 14,
  },

  titleLine2: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.70)',
    letterSpacing: 8,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 0,
  },

  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.55)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
    marginBottom: 18,
  },

  /* Spacer flexible: la foto del grupo queda visible en el centro */
  spacer: {
    flex: 1,
    backgroundColor: 'transparent',
  },

  buttonsArea: {
    paddingHorizontal: 30,
    backgroundColor: '#000000',
    paddingTop: 20,
  },
  button: {
    backgroundColor: '#ffffff',
    borderRadius: 50,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1a4aff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8,
  },
  buttonText: {
    color: '#111111',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  /* Relleno negro absoluto — elimina cualquier línea o gap al fondo */
  bottomBlackFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: '#000000',
    zIndex: 1,
  },
});