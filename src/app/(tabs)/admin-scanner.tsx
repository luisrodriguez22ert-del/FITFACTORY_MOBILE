import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { validarAccesoScanner, AccesoResponseDTO } from '../../services/accesoService';

const { width, height } = Dimensions.get('window');

export default function AdminScannerScreen() {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AccesoResponseDTO | null>(null);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (scanned || loading) return;
    setScanned(true);
    setLoading(true);

    try {
      const payload = JSON.parse(data);
      if (!payload.usuarioId || !payload.timestamp) {
        throw new Error('Código QR no válido');
      }

      const response = await validarAccesoScanner({
        usuarioId: payload.usuarioId,
        timestamp: payload.timestamp,
      });

      setResult(response);
      if (response.permitido) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (e: any) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setResult({
        permitido: false,
        nombre: 'Desconocido',
        planMembresia: '-',
        mensajeCorto: e.message === 'Código QR no válido' ? e.message : 'Error al procesar pase',
      });
    } finally {
      setLoading(false);
    }
  };

  const resetScanner = () => {
    setResult(null);
    setTimeout(() => setScanned(false), 500); // Pequeño delay para no leer inmediatamente al cerrar
  };

  if (!permission) {
    return <View style={styles.root} />;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.errorText}>No tenemos acceso a la cámara</Text>
        <TouchableOpacity style={styles.btnScan} onPress={requestPermission}>
          <Text style={styles.btnText}>Dar permiso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
      >
        <View style={styles.overlay}>
          <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
            <Text style={styles.title}>Escanear Pase de Acceso</Text>
            <Text style={styles.subtitle}>Enfoca el código QR en el recuadro</Text>
          </View>

          <View style={styles.scannerFrame}>
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
            
            {loading && (
              <View style={styles.loadingBox}>
                <Text style={styles.loadingText}>Validando...</Text>
              </View>
            )}
          </View>

          <View style={styles.footer} />
        </View>
      </CameraView>

      {/* Modal de Resultado */}
      <Modal visible={!!result} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.resultCard, result?.permitido ? styles.cardSuccess : styles.cardError]}>
            <View style={styles.iconCircle}>
              <Ionicons 
                name={result?.permitido ? 'checkmark-circle' : 'close-circle'} 
                size={80} 
                color={result?.permitido ? '#4ade80' : '#f87171'} 
              />
            </View>
            
            <Text style={styles.resultTitle}>
              {result?.permitido ? 'Acceso Permitido' : 'Acceso Denegado'}
            </Text>
            
            <View style={styles.infoBox}>
              <Text style={styles.nameText}>{result?.nombre}</Text>
              <Text style={styles.planText}>Plan: {result?.planMembresia}</Text>
            </View>
            
            <View style={styles.messageBox}>
              <Text style={[styles.messageText, { color: result?.permitido ? '#4ade80' : '#f87171' }]}>
                {result?.mensajeCorto}
              </Text>
            </View>

            <TouchableOpacity style={styles.btnScan} onPress={resetScanner}>
              <Text style={styles.btnText}>Escanear Siguiente</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    width: '100%',
    paddingBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  
  scannerFrame: {
    width: width * 0.7,
    height: width * 0.7,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  corner: { position: 'absolute', width: 40, height: 40, borderColor: '#1a4aff' },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 20 },
  tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 20 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 20 },
  br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 20 },
  
  loadingBox: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  footer: { height: 100, width: '100%', backgroundColor: 'rgba(0,0,0,0.8)' },
  errorText: { color: '#fff', fontSize: 16, marginBottom: 20 },

  /* Modal Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  resultCard: {
    width: '100%',
    backgroundColor: '#111827',
    borderRadius: 32,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
  },
  cardSuccess: { borderColor: 'rgba(74, 222, 128, 0.3)' },
  cardError: { borderColor: 'rgba(248, 113, 113, 0.3)' },
  iconCircle: { marginBottom: 16 },
  resultTitle: { fontSize: 26, fontWeight: 'bold', color: '#fff', marginBottom: 24 },
  infoBox: { alignItems: 'center', marginBottom: 24 },
  nameText: { fontSize: 20, color: '#fff', fontWeight: '600', marginBottom: 4 },
  planText: { fontSize: 16, color: 'rgba(255,255,255,0.6)' },
  messageBox: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 16, marginBottom: 32, width: '100%', alignItems: 'center' },
  messageText: { fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  btnScan: { backgroundColor: '#1a4aff', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 20, width: '100%', alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
