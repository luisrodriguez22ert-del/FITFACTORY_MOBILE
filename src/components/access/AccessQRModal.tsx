import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';

const { width } = Dimensions.get('window');

interface AccessQRModalProps {
  visible: boolean;
  onClose: () => void;
  user: {
    id: number;
    name: string;
    membershipStatus: boolean;
  };
}

export default function AccessQRModal({ visible, onClose, user }: AccessQRModalProps) {
  const [timeLeft, setTimeLeft] = useState(60);
  const [payload, setPayload] = useState('');

  // Genera el payload dinámico
  const generatePayload = () => {
    const data = {
      usuarioId: user.id,
      timestamp: Date.now(),
    };
    return JSON.stringify(data);
  };

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    
    if (visible) {
      // Configurar payload inicial
      setPayload(generatePayload());
      setTimeLeft(60);

      // Iniciar cuenta regresiva
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setPayload(generatePayload());
            return 60;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [visible, user.id]);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Pase de Acceso</Text>
              <Text style={styles.subtitle}>{user.name}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>

          {/* QR Code */}
          <View style={styles.qrContainer}>
            <View style={styles.qrWrapper}>
              {payload ? (
                <QRCode
                  value={payload}
                  size={width * 0.55}
                  color="#111827"
                  backgroundColor="#ffffff"
                />
              ) : null}
            </View>
            
            {/* Status Badge */}
            <View style={[
              styles.statusBadge, 
              { backgroundColor: user.membershipStatus ? '#4ade80' : '#f87171' }
            ]}>
              <Ionicons 
                name={user.membershipStatus ? 'checkmark-circle' : 'close-circle'} 
                size={16} 
                color="#fff" 
              />
              <Text style={styles.statusText}>
                {user.membershipStatus ? 'Membresía Activa' : 'Membresía Inactiva'}
              </Text>
            </View>
          </View>

          {/* Timer */}
          <View style={styles.timerContainer}>
            <Ionicons name="timer-outline" size={20} color="rgba(255,255,255,0.6)" />
            <Text style={styles.timerText}>
              Se actualiza en <Text style={{ color: '#fff', fontWeight: 'bold' }}>{timeLeft}s</Text>
            </Text>
          </View>
          
          <Text style={styles.instruction}>
            Acerca este código al escáner en la entrada del gimnasio.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#111827',
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  qrWrapper: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 24,
    marginBottom: -16, // Para sobreponer el badge
    zIndex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    zIndex: 2,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: '#111827',
  },
  statusText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 6,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 12,
    borderRadius: 16,
    marginBottom: 16,
  },
  timerText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    marginLeft: 8,
  },
  instruction: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 20,
  }
});
