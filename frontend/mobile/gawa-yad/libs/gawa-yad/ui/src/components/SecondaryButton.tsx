import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
}

export function SecondaryButton({
  label,
  onPress,
  disabled = false,
  accessibilityLabel,
  testID,
}: Props) {
  return (
    <Button
      testID={testID}
      mode="outlined"
      disabled={disabled}
      onPress={onPress}
      textColor={FLAT_TOKENS.colors.navy}
      style={styles.button}
      contentStyle={styles.content}
      labelStyle={styles.label}
      accessibilityLabel={accessibilityLabel ?? label}
    >
      {label}
    </Button>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: FLAT_TOKENS.radius.md,
    borderColor: FLAT_TOKENS.colors.border,
  },
  content: { minHeight: FLAT_TOKENS.size.touchTarget },
  label: { ...FLAT_TOKENS.typography.body, fontWeight: '700' },
});
