import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';

export function ContractorMap() {
  return (
    <View style={styles.message}>
      <Text style={styles.text}>The map is available in the mobile app.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    ...StyleSheet.absoluteFillObject,
    padding: 16,
    justifyContent: 'center',
    backgroundColor: FLAT_TOKENS.colors.background,
  },
  text: { color: FLAT_TOKENS.colors.navy, fontSize: 14 },
});
