import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { Chip, TouchableRipple } from 'react-native-paper';
import { AppIcon, IconName } from './AppIcon';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  label: string;
  icon: IconName;
  selected: boolean;
  onPress: () => void;
}

export function FilterChip({ label, icon, selected, onPress }: Props) {
  const progress = useRef(new Animated.Value(selected ? 1 : 0)).current;
  const previousSelection = useRef(selected);

  useEffect(() => {
    if (previousSelection.current === selected) return;
    previousSelection.current = selected;
    const animation = Animated.timing(progress, {
      toValue: selected ? 1 : 0,
      duration: 160,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, selected]);

  const backgroundColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [FLAT_TOKENS.colors.surface, FLAT_TOKENS.colors.gold],
  });
  const borderColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [FLAT_TOKENS.colors.border, FLAT_TOKENS.colors.gold],
  });
  const color = selected ? FLAT_TOKENS.colors.navy : FLAT_TOKENS.colors.muted;

  return (
    <TouchableRipple
      style={styles.touchArea}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
    >
      <Chip
        compact
        mode="outlined"
        selected={selected}
        showSelectedCheck={false}
        pointerEvents="none"
        accessible={false}
        accessibilityRole="none"
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.chip, { backgroundColor, borderColor }]}
        textStyle={[styles.text, { color }]}
        icon={({ size }) => <AppIcon name={icon} color={color} size={size} />}
      >
        {label}
      </Chip>
    </TouchableRipple>
  );
}

const styles = StyleSheet.create({
  touchArea: { minWidth: 44, height: 44, justifyContent: 'center' },
  chip: { height: 34, borderRadius: 17, borderWidth: 1 },
  text: { fontSize: 13, fontWeight: '500' },
});
