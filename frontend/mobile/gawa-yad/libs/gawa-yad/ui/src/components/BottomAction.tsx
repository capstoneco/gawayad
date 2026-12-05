import { StyleSheet, View } from 'react-native';
import { Button } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';

export function BottomAction({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.footer}>
      <Button
        testID="bottom-action"
        mode="contained"
        disabled={disabled}
        onPress={onPress}
        buttonColor={FLAT_TOKENS.colors.gold}
        textColor={FLAT_TOKENS.colors.navy}
        style={styles.button}
        contentStyle={styles.buttonContent}
        labelStyle={styles.text}
      >
        {label}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: 16, paddingVertical: 8 },
  button: {
    borderRadius: FLAT_TOKENS.radius.md,
  },
  buttonContent: { minHeight: 48 },
  text: {
    color: FLAT_TOKENS.colors.navy,
    fontWeight: '700',
    fontSize: 14,
    textAlign: 'center',
  },
});
