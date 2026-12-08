import { Contractor } from '@gawa-yad/gawa-yad/domain';
import { StyleSheet, View } from 'react-native';
import { Avatar, Text } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';
import { PrimaryButton } from './PrimaryButton';
import { StatusBadge } from './StatusBadge';

interface Props {
  contractor: Contractor;
  onView: (contractor: Contractor) => void;
}

export function ContractorCard({ contractor, onView }: Props) {
  const initials = contractor.name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <View style={styles.card}>
      <Avatar.Text
        size={48}
        label={initials}
        style={styles.avatar}
        labelStyle={styles.initials}
      />
      <View style={styles.details}>
        <Text style={styles.title}>{contractor.name}</Text>
        <Text style={styles.specialty}>{contractor.specialty}</Text>
        <StatusBadge
          label={
            contractor.verified === true
              ? 'Screened by GawaYad'
              : 'Screening not available'
          }
          tone={contractor.verified === true ? 'success' : 'neutral'}
        />
      </View>
      <PrimaryButton
        compact
        label="View"
        accessibilityLabel={`View ${contractor.name}`}
        onPress={() => onView(contractor)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: FLAT_TOKENS.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    backgroundColor: FLAT_TOKENS.colors.chipBg,
  },
  initials: { color: FLAT_TOKENS.colors.navy, fontSize: 16, fontWeight: '700' },
  details: { flex: 1, minWidth: 0 },
  title: { fontSize: 14, fontWeight: '700', color: FLAT_TOKENS.colors.navy },
  specialty: {
    fontSize: 12,
    color: FLAT_TOKENS.colors.muted,
    marginVertical: 2,
  },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  star: { color: FLAT_TOKENS.colors.gold, fontSize: 15 },
  ratingText: {
    fontSize: 12,
    color: FLAT_TOKENS.colors.navy,
    fontWeight: '600',
  },
  btn: {
    minWidth: 64,
    borderRadius: 22,
  },
  btnContent: { minHeight: 44 },
  btnText: { color: FLAT_TOKENS.colors.navy, fontWeight: '700', fontSize: 14 },
});
