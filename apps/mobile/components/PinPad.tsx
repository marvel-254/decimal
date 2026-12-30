import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { colors, serifFont, clayShadow } from '../src/theme';

interface PinPadProps {
  title?: string;
  pinLength?: number;
  onPinComplete: (pin: string) => void;
  loading?: boolean;
}

export default function PinPad({
  title = 'Enter PIN',
  pinLength = 4,
  onPinComplete,
  loading = false,
}: PinPadProps) {
  const [pin, setPin] = useState('');

  const handleNumberPress = (num: string) => {
    if (loading) return;
    if (pin.length < pinLength) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === pinLength) {
        onPinComplete(newPin);
        setPin('');
      }
    }
  };

  const handleDelete = () => {
    if (loading) return;
    setPin((prev) => prev.slice(0, -1));
  };

  const renderDots = () => {
    const dots = [];
    for (let i = 0; i < pinLength; i++) {
      dots.push(
        <View
          key={i}
          style={[
            styles.dot,
            i < pin.length && styles.dotFilled,
          ]}
        />
      );
    }
    return dots;
  };

  const renderKey = (label: string, onPress: () => void) => (
    <TouchableOpacity
      key={label || 'empty'}
      style={[styles.key, !label && styles.keyPlaceholder]}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!label}
    >
      <Text style={styles.keyText}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.dotsContainer}>{renderDots()}</View>
      <View style={styles.keypad}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) =>
          renderKey(num, () => handleNumberPress(num))
        )}
        {renderKey('⌫', handleDelete)}
        {renderKey('0', () => handleNumberPress('0'))}
        {renderKey('', () => {})}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  title: {
    fontFamily: serifFont,
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 28,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 40,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 0,
    backgroundColor: colors.surface,
  },
  dotFilled: {
    backgroundColor: colors.primary,
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: 292,
    gap: 20,
  },
  key: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    ...clayShadow,
  },
  keyPlaceholder: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
  },
  keyText: {
    fontFamily: serifFont,
    fontSize: 24,
    fontWeight: '800',
    color: colors.ink,
  },
});
