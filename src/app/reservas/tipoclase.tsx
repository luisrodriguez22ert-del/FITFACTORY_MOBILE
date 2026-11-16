import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import DraggableToggle from '../../components/DraggableToggle';

const MIN_ALTURA = 100;
const MAX_ALTURA = 220;
const TOTAL_CM = MAX_ALTURA - MIN_ALTURA;
const ALTURA_INICIAL = 170;

export default function DisciplineScreen() {
  const [modalidad, setModalidad] = useState('Personalizado');
  const [disciplina, setDisciplina] = useState('Cross Training');
  const [estatura, setEstatura] = useState(ALTURA_INICIAL);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    const offsetInicial = (ALTURA_INICIAL - MIN_ALTURA) * 14;
    const timer = setTimeout(() => {
      scrollViewRef.current?.scrollTo({ x: offsetInicial, animated: false });
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar} />
          <View style={[styles.progressBar, styles.progressActive]} />
          <View style={styles.progressBar} />
        </View>

        <Text style={styles.title}>¿Cuál es tu disciplina principal?</Text>

        <DraggableToggle
          optionA="Grupal"
          optionB="Personalizado"
          value={modalidad}
          onChange={setModalidad}
        />

        <DraggableToggle
          optionA="Spinning Pro"
          optionB="Cross Training"
          value={disciplina}
          onChange={setDisciplina}
        />

        <View style={styles.card}>
          <Text style={styles.timeDisplay}>{estatura} cm</Text>
          <View style={styles.rulerContainer}>
            <View style={styles.centerIndicator} />
            <ScrollView
              ref={scrollViewRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={14}
              decelerationRate="fast"
              contentContainerStyle={styles.rulerScrollContent}
              onScroll={(e) => {
                const offset = e.nativeEvent.contentOffset.x;
                const cmCalculado = MIN_ALTURA + Math.max(0, Math.min(TOTAL_CM, Math.round(offset / 14)));
                setEstatura(cmCalculado);
              }}
              scrollEventThrottle={16}
            >
              {Array.from({ length: TOTAL_CM + 1 }).map((_, index) => {
                const valorCm = MIN_ALTURA + index;
                const isMajor = valorCm % 5 === 0;
                return (
                  <View key={index} style={styles.tickItem}>
                    <View style={[styles.tickMark, isMajor ? styles.tickMajor : styles.tickMinor]} />
                    {isMajor && <Text style={styles.tickText}>{valorCm % 10}</Text>}
                  </View>
                );
              })}
            </ScrollView>
            <Text style={styles.unitText}>cm</Text>
          </View>
        </View>

        <View style={styles.navigationContainer}>
          <TouchableOpacity style={styles.backButton}>
            <Feather name="chevron-left" size={24} color="#232032" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.nextButton}>
            <Text style={styles.nextButtonText}>Ver Catálogo de Clases</Text>
            <Feather name="chevrons-right" size={20} color="#FFFFFF" style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  content: { flex: 1, paddingHorizontal: 28, paddingTop: 20, paddingBottom: 24, gap: 20 },
  progressContainer: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 20 },
  progressBar: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#E5E7EB', marginTop: 25 },
  progressActive: { backgroundColor: '#232032' },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center', color: '#232032', paddingHorizontal: 10, paddingVertical: 30 },
  card: { backgroundColor: '#E0F2F1', borderRadius: 28, paddingVertical: 20, alignItems: 'center', justifyContent: 'center', marginTop: 60, overflow: 'hidden' },
  timeDisplay: { fontSize: 40, fontWeight: '700', color: '#111827', marginBottom: 10, letterSpacing: 0.5 },
  rulerContainer: { width: '100%', height: 85, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  centerIndicator: { position: 'absolute', width: 2, height: 32, backgroundColor: '#232032', zIndex: 10, top: 0 },
  rulerScrollContent: { paddingHorizontal: 175, alignItems: 'flex-start', paddingTop: 5 },
  tickItem: { width: 14, alignItems: 'center' },
  tickMark: { width: 1.5, backgroundColor: '#B0B0A0' },
  tickMajor: { height: 26, backgroundColor: '#232032', width: 2 },
  tickMinor: { height: 14 },
  tickText: { fontSize: 12, color: '#6B7280', marginTop: 4, fontWeight: '600' },
  unitText: { fontSize: 15, color: '#6B7280', fontWeight: '600', marginTop: 2 },
  navigationContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' },
  backButton: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 20, marginRight: 10 },
  nextButton: { flex: 1, flexDirection: 'row', backgroundColor: '#232032', paddingVertical: 16, paddingHorizontal: 20, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  nextButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
});