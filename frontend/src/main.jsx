import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster } from 'react-hot-toast';
import { store } from './app/store';
import ErrorBoundary from './components/layout/ErrorBoundary';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ''}>
          <App />
          <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
        </GoogleOAuthProvider>
      </Provider>
    </ErrorBoundary>
  </StrictMode>
);