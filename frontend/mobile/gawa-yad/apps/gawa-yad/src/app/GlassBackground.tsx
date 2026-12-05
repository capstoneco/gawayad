import { StyleSheet, View } from 'react-native';

export function GlassBackground() {
  return <View style={styles.background} pointerEvents="none" />;
}

const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
  },
});
