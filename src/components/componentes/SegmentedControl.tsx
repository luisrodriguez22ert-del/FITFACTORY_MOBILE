import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';

/**
 * SegmentedControl
 * -----------------------------------------------------------------------
 * Caja redondeada con N opciones encerradas juntas, la activa resaltada
 * como pill oscuro. Genérico para 2+ opciones (Day/Week/Month, etc.).
 * -----------------------------------------------------------------------
 */

interface SegmentedControlProps {
  options: string[];
  selectedIndex: number;
  onChangeIndex: (index: number) => void;
}

export default function SegmentedControl({
  options,
  selectedIndex,
  onChangeIndex,
}: SegmentedControlProps) {
  return (
    <View style={styles.wrapper}>
      {options.map((option, index) => {
        const isSelected = index === selectedIndex;
        return (
          <TouchableOpacity
            key={option}
            style={[styles.segment, isSelected && styles.segmentActive]}
            onPress={() => onChangeIndex(index)}
            activeOpacity={0.8}
          >
            <Text style={[styles.text, isSelected && styles.textActive]}>{option}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

type Styles = {
  wrapper: ViewStyle;
  segment: ViewStyle;
  segmentActive: ViewStyle;
  text: TextStyle;
  textActive: TextStyle;
};

const styles = StyleSheet.create<Styles>({
  wrapper: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 22,
    padding: 4,
    alignSelf: 'flex-start',
  },
  segment: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 18,
  },
  segmentActive: {
    backgroundColor: '#FFFFFF',
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.5)',
  },
  textActive: {
    color: '#1A1A2E',
  },
});
