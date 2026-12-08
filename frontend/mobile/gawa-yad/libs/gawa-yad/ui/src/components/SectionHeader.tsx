import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';

export function SectionHeader({
  title,
  detail,
}: {
  title: string;
  detail?: string;
}) {
  return (
    <View style={styles.row}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {detail !== undefined && <Text style={styles.detail}>{detail}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: FLAT_TOKENS.spacing.lg,
    paddingVertical: FLAT_TOKENS.spacing.sm,
  },
  title: { ...FLAT_TOKENS.typography.heading, color: FLAT_TOKENS.colors.navy },
  detail: { fontSize: 12, color: FLAT_TOKENS.colors.muted },
});
