import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  compact?: boolean;
  accessibilityLabel?: string;
  testID?: string;
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  compact = false,
  accessibilityLabel,
  testID,
}: Props) {
  return (
    <Button
      testID={testID}
      mode="contained"
      disabled={disabled}
      onPress={onPress}
      buttonColor={FLAT_TOKENS.colors.gold}
      textColor={FLAT_TOKENS.colors.navy}
      style={compact ? styles.compact : styles.button}
      contentStyle={styles.content}
      labelStyle={styles.label}
      accessibilityLabel={accessibilityLabel ?? label}
    >
      {label}
    </Button>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: FLAT_TOKENS.radius.md },
  compact: { minWidth: 64, borderRadius: 22 },
  content: { minHeight: FLAT_TOKENS.size.touchTarget },
  label: { ...FLAT_TOKENS.typography.body, fontWeight: '700' },
});
