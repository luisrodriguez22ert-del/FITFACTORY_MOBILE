import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Animated,
  Modal,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  ImageSourcePropType,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
type Period = 'dia' | 'tarde' | 'noche';

interface TimeSlot {
  hour24: number;
  minute: number;
}

interface TimeRange {
  startHour: number;
  endHour: number;
  endMinute: number;
}
interface TimePreferenceScreenProps {
  navigation: any;
}

const ITEM_WIDTH = 56; 
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SIDE_PADDING = SCREEN_WIDTH / 2 - ITEM_WIDTH / 2;

const BG_IMAGES: Record<Period, ImageSourcePropType> = {
  dia: require('../img/dia.jpg'),
  tarde: require('../img/tarde.jpg'),
  noche: require('../img/noche.jpg'),
};

const RANGES: Record<Period, TimeRange> = {
  dia: { startHour: 7, endHour: 11, endMinute: 59 }, // 7:00am - 11:59am
  tarde: { startHour: 12, endHour: 18, endMinute: 59 }, // 12:00pm - 6:59pm
  noche: { startHour: 19, endHour: 23, endMinute: 0 }, // 7:00pm - 11:00pm
};

const STEP_MINUTES = 10;
function generateTimes(period: Period): TimeSlot[] {
  const { startHour, endHour, endMinute } = RANGES[period];
  const times: TimeSlot[] = [];

  for (let hour = startHour; hour <= endHour; hour++) {
    for (let minute = 0; minute < 60; minute += STEP_MINUTES) {
      if (hour === endHour && minute > endMinute) break;
      times.push({ hour24: hour, minute });
    }
  }
  return times;
}
function formatTime(hour24: number, minute: number): string {
  const period = hour24 >= 12 ? 'PM' : 'AM';
  let hour12 = hour24 % 12;
  if (hour12 === 0) hour12 = 12;
  const hh = String(hour12).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return `${hh}:${mm} ${period}`;
}

export default function TimePreferenceScreen({ navigation }: TimePreferenceScreenProps) {
  const [period, setPeriod] = useState<Period>('noche'); // 'dia' | 'tarde' | 'noche'
  const [selectedTime, setSelectedTime] = useState<TimeSlot | null>(null);
  const [showAlert, setShowAlert] = useState(false);

  const listRef = useRef<FlatList<TimeSlot>>(null);
  const times = useMemo(() => generateTimes(period), [period]);

  const opacities = useRef<Record<Period, Animated.Value>>({
    dia: new Animated.Value(period === 'dia' ? 1 : 0),
    tarde: new Animated.Value(period === 'tarde' ? 1 : 0),
    noche: new Animated.Value(period === 'noche' ? 1 : 0),
  }).current;

  const handleChangePeriod = useCallback(
    (newPeriod: Period) => {
      setPeriod(newPeriod);
      setSelectedTime(null); 
      Animated.parallel(
        (Object.keys(opacities) as Period[]).map((key) =>
          Animated.timing(opacities[key], {
            toValue: key === newPeriod ? 1 : 0,
            duration: 400,
            useNativeDriver: true,
          })
        )
      ).start();
      requestAnimationFrame(() => {
        listRef.current?.scrollToOffset({ offset: 0, animated: false });
      });
    },
    [opacities]
  );
const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
  const offsetX = event.nativeEvent.contentOffset.x;
  const index = Math.round(offsetX / ITEM_WIDTH);
  const clampedIndex = Math.max(0, Math.min(index, times.length - 1));
  setSelectedTime(times[clampedIndex]);
};

const handleMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
  handleScroll(event); 
};
  const handleNext = () => {
    if (!selectedTime) {
      setShowAlert(true);
      return;
    }router.push({
    pathname: '/reservas/datos',
    params: { period, hour24: String(selectedTime.hour24), minute: String(selectedTime.minute) },
    });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const displayTime = selectedTime
    ? formatTime(selectedTime.hour24, selectedTime.minute)
    : '--:-- --';

  return (
    <View style={styles.root}>
     
      {(Object.keys(BG_IMAGES) as Period[]).map((key) => (
        <Animated.Image
           key={key}
           source={BG_IMAGES[key]}
           resizeMode="contain"
           style={[styles.bgImage, { opacity: opacities[key] }]}
        />
      ))}
      <LinearGradient
        colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.55)']}
        style={styles.bgImage}
      />

      <View style={styles.container}>
      <View style={styles.progressRow}>
        <View style={[styles.progressDot, styles.progressDotActive]} />
        <View style={styles.progressDot} />
        <View style={styles.progressDot} />
      </View>

      <Text style={styles.title}>¿En qué horario sueles entrenar?</Text>
      <View style={styles.segmentedControl}>
        {(['dia', 'tarde', 'noche'] as Period[]).map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.segmentButton, period === p && styles.segmentButtonActive]}
            onPress={() => handleChangePeriod(p)}
            activeOpacity={0.8}
          >
            <Text
              style={[styles.segmentText, period === p && styles.segmentTextActive]}
            >
              {p === 'dia' ? 'Día' : p === 'tarde' ? 'Tarde' : 'Noche'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.bigTime}>{displayTime}</Text>

        <View style={styles.rulerWrapper}>
          <View style={styles.centerIndicator} pointerEvents="none" />

          <FlatList
             ref={listRef}
               data={times}
               keyExtractor={(item) => `${item.hour24}-${item.minute}`}
             horizontal
            showsHorizontalScrollIndicator={false}
           snapToInterval={ITEM_WIDTH}
            decelerationRate="fast"
          bounces={false}
          contentContainerStyle={{ paddingHorizontal: SIDE_PADDING }}
           onScroll={handleScroll}
            scrollEventThrottle={16}
            onMomentumScrollEnd={handleMomentumScrollEnd}
            renderItem={({item}) => {
              const isMajorTick = item.minute === 0; 
              return (
                <View style={styles.tickWrapper}>
                  <View
                    style={[styles.tick, isMajorTick ? styles.tickMajor : styles.tickMinor]}
                  />
                  <Text style={styles.tickLabel}>{String(item.minute).padStart(2, '0')}</Text>
                </View>
              );
            }}
          />
        </View>

        <Text style={styles.rulerCaption}>mn</Text>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.8}>
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.nextButton, !selectedTime && styles.nextButtonDisabled]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={styles.nextButtonText}>Siguiente  ›› ›</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showAlert}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAlert(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Falta un paso</Text>
            <Text style={styles.modalMessage}>
              Desliza el card y elige el horario en que sueles entrenar antes de continuar.
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowAlert(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.modalButtonText}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  bgImage: {
    position: 'absolute'
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 32,
    justifyContent: 'flex-start',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 24,
  },
  progressDot: {
    width: 28,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  progressDotActive: {
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
    color: '#FFFFFF',
    marginBottom:40,
    marginTop:20
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 24,
    padding: 4,
    alignSelf: 'center',
    marginBottom: 70,
  },
  segmentButton: {
    paddingVertical: 8,
    paddingHorizontal: 22,
    borderRadius: 20,
  },
  segmentButtonActive: {
    backgroundColor: '#1A1A2E',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(26,26,46,0.5)',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: '#F5E6B8',
    borderRadius: 28,
    paddingVertical: 28,
    alignItems: 'center',
    marginBottom:180
  },
  bigTime: {
    fontSize: 34,
    fontWeight: '800',
    color: '#1A1A2E',
    marginBottom: 18,
  },
  rulerWrapper: {
    width: '100%',
    height: 60,
    justifyContent: 'center',
  },
  centerIndicator: {
    position: 'absolute',
    left: '50%',
    marginLeft: -1,
    width: 2,
    height: 44,
    backgroundColor: '#1A1A2E',
    zIndex: 2,
  },
  tickWrapper: {
    width: ITEM_WIDTH,
    alignItems: 'center',
  },
  tick: {
    width: 2,
    backgroundColor: 'rgba(26,26,46,0.35)',
  },
  tickMinor: {
    height: 18,
  },
  tickMajor: {
    height: 28,
    backgroundColor: 'rgba(26,26,46,0.6)',
  },
  tickLabel: {
    fontSize: 11,
    color: 'rgba(26,26,46,0.5)',
    marginTop: 4,
  },
  rulerCaption: {
    fontSize: 12,
    color: 'rgba(26,26,46,0.5)',
    marginTop: 6,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  backButton: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 22,
    color: '#1A1A2E',
    fontWeight: '700',
  },
  nextButton: {
    flex: 1,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#1A1A2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    marginBottom: 18,
  },
  modalButton: {
    backgroundColor: '#1A1A2E',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 14,
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});