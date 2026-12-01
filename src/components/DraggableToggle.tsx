import React, { useRef, useState } from 'react';
import { View, Text, Animated, PanResponder, TouchableOpacity, StyleSheet, LayoutChangeEvent } from 'react-native';

interface Props {
  optionA: string;
  optionB: string;
  value: string;
  onChange: (value: string) => void;
}

export default function DraggableToggle({ optionA, optionB, value, onChange }: Props) {
  const [containerWidth, setContainerWidth] = useState(0);
  const pan = useRef(new Animated.Value(value === optionA ? 0 : 1)).current;

  const handleLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  const pillWidth = containerWidth > 0 ? (containerWidth - 12) / 2 : 0;
  const maxTravel = pillWidth;

  const animateTo = (toValue: number, selected: string) => {
    Animated.spring(pan, {
      toValue,
      useNativeDriver: true,
      bounciness: 6,
    }).start();
    onChange(selected);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        const base = value === optionA ? 0 : maxTravel;
        const newX = Math.max(0, Math.min(maxTravel, base + gesture.dx));
        pan.setValue(newX / maxTravel);
      },
      onPanResponderRelease: (_, gesture) => {
        const base = value === optionA ? 0 : maxTravel;
        const finalX = base + gesture.dx;
        const isCloserToB = finalX > maxTravel / 2;
        animateTo(isCloserToB ? 1 : 0, isCloserToB ? optionB : optionA);
      },
    })
  ).current;

  const translateX = pan.interpolate({
    inputRange: [0, 1],
    outputRange: [0, maxTravel],
  });

  return (
    <View style={styles.container} onLayout={handleLayout}>
      {containerWidth > 0 && (
        <Animated.View
          style={[styles.pill, { width: pillWidth, transform: [{ translateX }] }]}
          {...panResponder.panHandlers}
        />
      )}

      <TouchableOpacity style={styles.option} onPress={() => animateTo(0, optionA)}>
        <Text style={[styles.optionText, value === optionA && styles.optionTextActive]}>
          {optionA}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.option} onPress={() => animateTo(1, optionB)}>
        <Text style={[styles.optionText, value === optionB && styles.optionTextActive]}>
          {optionB}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 6,
    alignSelf: 'center',
    width: 250,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    position: 'relative',
    overflow: 'hidden',
  },
  pill: {
    position: 'absolute',
    top: 6,
    left: 6,
    bottom: 6,
    backgroundColor: '#232032',
    borderRadius: 25,
    zIndex: 0,
  },
  option: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 25,
    alignItems: 'center',
    zIndex: 1,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#9CA3AF',
  },
  optionTextActive: {
    color: '#FFFFFF',
  },
});