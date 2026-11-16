import React, { useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  ViewStyle,
  TextStyle,
} from 'react-native';


interface DisciplinaScreenProps {
  navigation: any;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MODALIDADES = ['Grupal', 'Personalizado'];
const DISCIPLINAS = ['Spinning Pro', 'Cross Training'];

const HEIGHT_ITEM_WIDTH = 14;
const HEIGHT_SIDE_PADDING = SCREEN_WIDTH / 2 - HEIGHT_ITEM_WIDTH / 2;
const HEIGHT_MIN_CM = 140;
const HEIGHT_MAX_CM = 220;
const DEFAULT_HEIGHT_CM = 170;

function generateHeights(): number[] {
  const heights: number[] = [];
  for (let cm = HEIGHT_MIN_CM; cm <= HEIGHT_MAX_CM; cm++) {
    heights.push(cm);
  }
  return heights;
}

// ---- Selector fijo de 2 opciones tipo "pill" (sin scroll) ----
interface ToggleRowProps {
  options: string[];
  selectedIndex: number;
  onChangeIndex: (index: number) => void;
}

function ToggleRow({ options, selectedIndex, onChangeIndex }: ToggleRowProps) {
  return (
    <View style={styles.toggleRow}>
      {options.map((option, index) => {
        const isSelected = index === selectedIndex;
        return (
          <TouchableOpacity
            key={option}
            style={[styles.togglePill, isSelected && styles.togglePillActive]}
            activeOpacity={0.8}
            onPress={() => onChangeIndex(index)}
          >
            <Text style={[styles.toggleText, isSelected && styles.toggleTextActive]}>
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function DisciplinaScreen({ navigation }: DisciplinaScreenProps) {
  const [modalidadIndex, setModalidadIndex] = useState(1); // 'Personalizado' por defecto
  const [disciplinaIndex, setDisciplinaIndex] = useState(1); // 'Cross Training' por defecto
  const [selectedHeight, setSelectedHeight] = useState(DEFAULT_HEIGHT_CM);

  const heights = useMemo(() => generateHeights(), []);
  const heightListRef = useRef<FlatList<number>>(null);

  const initialHeightOffset = (DEFAULT_HEIGHT_CM - HEIGHT_MIN_CM) * HEIGHT_ITEM_WIDTH;

  const handleHeightScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / HEIGHT_ITEM_WIDTH);
    const clampedIndex = Math.max(0, Math.min(index, heights.length - 1));
    setSelectedHeight(heights[clampedIndex]);
  };

  const handleNext = () => {
    navigation.navigate('SiguientePantalla', {
      modalidad: MODALIDADES[modalidadIndex],
      disciplina: DISCIPLINAS[disciplinaIndex],
      estaturaCm: selectedHeight,
    });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.root}>
      {/* Barra de progreso (3 segmentos, paso 2 de 3: primeros 2 activos) */}
      <View style={styles.progressRow}>
        <View style={[styles.progressSegment, styles.progressSegmentActive]} />
        <View style={[styles.progressSegment, styles.progressSegmentActive]} />
        <View style={[styles.progressSegment, styles.progressSegmentInactive]} />
      </View>

      <Text style={styles.title}>¿Cuál es tu disciplina principal?</Text>

      {/* Selector fijo: Modalidad (Grupal / Personalizado) */}
      <View style={styles.toggleWrapper}>
        <ToggleRow
          options={MODALIDADES}
          selectedIndex={modalidadIndex}
          onChangeIndex={setModalidadIndex}
        />
      </View>

      {/* Selector fijo: Disciplina (Spinning Pro / Cross Training) */}
      <View style={styles.toggleWrapper}>
        <ToggleRow
          options={DISCIPLINAS}
          selectedIndex={disciplinaIndex}
          onChangeIndex={setDisciplinaIndex}
        />
      </View>

      {/* Card con el ruler de estatura */}
      <View style={styles.card}>
        <Text style={styles.bigHeight}>{selectedHeight} cm</Text>

        <View style={styles.rulerWrapper}>
          <View style={styles.centerIndicator} pointerEvents="none" />

          <FlatList
            ref={heightListRef}
            data={heights}
            keyExtractor={(item) => String(item)}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={HEIGHT_ITEM_WIDTH}
            decelerationRate="fast"
            bounces={false}
            contentContainerStyle={{ paddingHorizontal: HEIGHT_SIDE_PADDING }}
            contentOffset={{ x: initialHeightOffset, y: 0 }}
            onScroll={handleHeightScroll}
            scrollEventThrottle={16}
            onMomentumScrollEnd={handleHeightScroll}
            renderItem={({ item }) => {
              const isMajorTick = item % 10 === 0; // marca alta cada 10 cm
              return (
                <View style={styles.tickWrapper}>
                  <View
                    style={[styles.tick, isMajorTick ? styles.tickMajor : styles.tickMinor]}
                  />
                  {isMajorTick && (
                    <Text style={styles.tickLabel}>{String(item % 100)}</Text>
                  )}
                </View>
              );
            }}
          />
        </View>

        <Text style={styles.rulerCaption}>cm</Text>
      </View>

      {/* Footer: botón de retroceso + botón siguiente */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack} activeOpacity={0.8}>
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.nextButton} onPress={handleNext} activeOpacity={0.8}>
          <Text style={styles.nextButtonText}>Ver Catálogo{'\n'}de Clases  ›› ›</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

type Styles = {
  root: ViewStyle;
  progressRow: ViewStyle;
  progressSegment: ViewStyle;
  progressSegmentActive: ViewStyle;
  progressSegmentInactive: ViewStyle;
  title: TextStyle;
  toggleWrapper: ViewStyle;
  toggleRow: ViewStyle;
  togglePill: ViewStyle;
  togglePillActive: ViewStyle;
  toggleText: TextStyle;
  toggleTextActive: TextStyle;
  card: ViewStyle;
  bigHeight: TextStyle;
  rulerWrapper: ViewStyle;
  centerIndicator: ViewStyle;
  tickWrapper: ViewStyle;
  tick: ViewStyle;
  tickMinor: ViewStyle;
  tickMajor: ViewStyle;
  tickLabel: TextStyle;
  rulerCaption: TextStyle;
  footer: ViewStyle;
  backButton: ViewStyle;
  backButtonText: TextStyle;
  nextButton: ViewStyle;
  nextButtonText: TextStyle;
};

const styles = StyleSheet.create<Styles>({
  root: {
    flex: 1,
    backgroundColor: '#F4F6F5',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 32,
    justifyContent: 'flex-start',
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 24,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  progressSegmentActive: {
    backgroundColor: '#1A1A2E',
  },
  progressSegmentInactive: {
    backgroundColor: 'rgba(26,26,46,0.15)',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    color: '#1A1A2E',
    marginBottom: 20,
  },
  toggleWrapper: {
    marginBottom: 10,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent:'center',
    gap: 10,
  },
  togglePill: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(26,26,46,0.2)',
    backgroundColor: 'transparent',
  },
  togglePillActive: {
    backgroundColor: '#1A1A2E',
    borderColor: '#1A1A2E',
  },
  toggleText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(26,26,46,0.35)',
  },
  toggleTextActive: {
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: '#CFE8E4',
    borderRadius: 28,
    paddingVertical: 28,
    alignItems: 'center',
    marginTop: 8,
  },
  bigHeight: {
    fontSize: 40,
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
    width: HEIGHT_ITEM_WIDTH,
    alignItems: 'center',
  },
  tick: {
    width: 2,
    backgroundColor: 'rgba(26,26,46,0.35)',
  },
  tickMinor: {
    height: 14,
  },
  tickMajor: {
    height: 26,
    backgroundColor: 'rgba(26,26,46,0.6)',
  },
  tickLabel: {
    fontSize: 11,
    color: 'rgba(26,26,46,0.5)',
    marginTop: 4,
    position: 'absolute',
    top: 28,
    width: 40,
    left: -13,
    textAlign: 'center',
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
    backgroundColor: 'rgba(26,26,46,0.08)',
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
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
});
