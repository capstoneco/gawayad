import { AppRegistry } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import App from './app/App';

const Root = ({ mapsApiKeyConfigured }: { mapsApiKeyConfigured?: boolean }) => (
  <SafeAreaProvider>
    <App mapsApiKeyConfigured={mapsApiKeyConfigured} />
  </SafeAreaProvider>
);

AppRegistry.registerComponent('GawaYad', () => Root);
