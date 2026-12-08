import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';
import { SecondaryButton } from './SecondaryButton';

interface MessageProps {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

function Message({ title, message, actionLabel, onAction }: MessageProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {message !== undefined && <Text style={styles.message}>{message}</Text>}
      {actionLabel !== undefined && onAction !== undefined && (
        <SecondaryButton label={actionLabel} onPress={onAction} />
      )}
    </View>
  );
}

export function EmptyState(props: MessageProps) {
  return <Message {...props} />;
}

export function ErrorState(props: MessageProps) {
  return (
    <View accessibilityRole="alert">
      <Message {...props} />
    </View>
  );
}

export function LoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <View
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
    >
      <ActivityIndicator color={FLAT_TOKENS.colors.navy} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: FLAT_TOKENS.spacing.sm,
    paddingVertical: FLAT_TOKENS.spacing.xl,
  },
  title: { ...FLAT_TOKENS.typography.heading, color: FLAT_TOKENS.colors.navy },
  message: {
    ...FLAT_TOKENS.typography.body,
    color: FLAT_TOKENS.colors.muted,
    textAlign: 'center',
  },
});
