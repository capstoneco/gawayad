import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import MapView from 'react-native-maps';
import { FLAT_TOKENS } from '../theme/flat-tokens';

export function ContractorMap({
  mapsAvailable,
  bottomInset,
}: {
  mapsAvailable: boolean;
  bottomInset: number;
}) {
  if (!mapsAvailable) {
    return (
      <View style={styles.message}>
        <Text style={styles.messageText}>
          Map unavailable. Configure an Android Google Maps API key.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={StyleSheet.absoluteFill}
        mapPadding={{ top: 0, right: 0, bottom: bottomInset, left: 0 }}
        initialRegion={{
          latitude: 14.5995,
          longitude: 120.9842,
          latitudeDelta: 0.15,
          longitudeDelta: 0.15,
        }}
        accessibilityLabel="Map of Metro Manila"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: FLAT_TOKENS.colors.background,
  },
  message: {
    ...StyleSheet.absoluteFillObject,
    padding: 16,
    justifyContent: 'center',
    backgroundColor: FLAT_TOKENS.colors.background,
  },
  messageText: { color: FLAT_TOKENS.colors.navy, fontSize: 14 },
});
