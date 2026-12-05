import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import App from './app/App';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);
root.render(
  <StrictMode>
    <SafeAreaProvider>
      <App />
    </SafeAreaProvider>
  </StrictMode>,
);
