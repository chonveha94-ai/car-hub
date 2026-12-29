import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App.jsx';
import './index.css';

const googleClientId =
  import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your_google_client_id_here';

const routerBasename =
  typeof window !== 'undefined' && window.location.pathname.startsWith('/car-hub')
    ? '/car-hub'
    : '';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <BrowserRouter basename={routerBasename}>
        <App />
      </BrowserRouter>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
