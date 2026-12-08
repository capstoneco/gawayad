import { StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ScreenHeader({ children, style, testID }: Props) {
  return (
    <View testID={testID} style={[styles.container, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: FLAT_TOKENS.colors.surface,
    borderColor: FLAT_TOKENS.colors.border,
    borderRadius: FLAT_TOKENS.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: FLAT_TOKENS.spacing.sm,
    shadowColor: FLAT_TOKENS.colors.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 1,
  },
});
