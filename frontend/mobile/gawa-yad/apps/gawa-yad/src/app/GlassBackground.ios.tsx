import {
  isLiquidGlassSupported,
  LiquidGlassView,
} from '@callstack/liquid-glass';
import { StyleSheet } from 'react-native';

export function GlassBackground() {
  return (
    <LiquidGlassView
      pointerEvents="none"
      colorScheme="light"
      tintColor="rgba(255, 255, 255, 0.35)"
      style={[styles.background, !isLiquidGlassSupported && styles.fallback]}
    />
  );
}

const styles = StyleSheet.create({
  background: { ...StyleSheet.absoluteFillObject, borderRadius: 28 },
  fallback: { backgroundColor: '#FFFFFF' },
});
