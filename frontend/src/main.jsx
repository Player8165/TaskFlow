import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster } from 'react-hot-toast';
import { store } from './app/store';
import { initSavedTheme } from './components/ui/ThemeSwitcher';
import ErrorBoundary from './components/layout/ErrorBoundary';
import App from './App';
import './index.css';

initSavedTheme();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ''}>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#053229',
                color: '#FFEDD1',
                border: '1px solid #72B0AB',
                fontWeight: 500,
              },
              success: {
                iconTheme: { primary: '#72B0AB', secondary: '#053229' },
              },
              error: {
                iconTheme: { primary: '#FE9179', secondary: '#053229' },
              },
            }}
          />
        </GoogleOAuthProvider>
      </Provider>
    </ErrorBoundary>
  </StrictMode>
);