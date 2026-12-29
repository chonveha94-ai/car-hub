import React, { useState } from 'react';
import { LogIn, UserPlus, ArrowLeft } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { BrandLogo } from './BrandLogo';
import { api } from '../api';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const IS_GOOGLE_CONFIGURED = Boolean(
  GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== 'your_google_client_id_here'
);

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export function AuthScreen({ onLoginSuccess, theme = 'dark' }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Login state
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!identifier.trim() || !loginPassword) {
      setError('Please enter your Phone or Email and Password.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.login(identifier.trim(), loginPassword);
      localStorage.setItem('carhub_token', data.token);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleCredential(credentialResponse) {
    setError('');
    setSuccessMsg('');
    if (!credentialResponse?.credential) {
      setError('Google sign-in did not return an ID token.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.googleLogin(credentialResponse.credential);
      localStorage.setItem('carhub_token', data.token);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword ||
      !phone.trim() ||
      !address.trim()
    ) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Confirm Password does not match Password.');
      return;
    }

    setLoading(true);
    try {
      await api.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        phone: phone.trim(),
        address: address.trim()
      });

      setSuccessMsg('Account created! Please sign in with your Phone or Email and Password.');
      setIdentifier('');
      setLoginPassword('');
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setPhone('');
      setAddress('');
      setMode('login');
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setLoading(false);
    }
  }

  function renderGoogleSection() {
    return (
      <div className="oauth-section">
        <div className="oauth-divider">
          <span>or</span>
        </div>

        {IS_GOOGLE_CONFIGURED ? (
          <div className="google-btn-host">
            <GoogleLogin
              onSuccess={handleGoogleCredential}
              onError={() => setError('Google sign-in popup was closed or failed.')}
              theme={theme === 'light' ? 'outline' : 'filled_black'}
              size="large"
              shape="pill"
              text="continue_with"
              width="360"
            />
          </div>
        ) : (
          <button
            type="button"
            className="google-fallback-btn"
            disabled={loading}
            onClick={() =>
              setError(
                'Google OAuth needs your real Client ID: paste it into front-end/.env (VITE_GOOGLE_CLIENT_ID) and back-end/.env (GOOGLE_CLIENT_ID), then restart both servers.'
              )
            }
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <BrandLogo size="lg" showTagline />
          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Sign in to explore and acquire the world’s finest machines'
              : 'Create your CAR-HUB collector account'}
          </p>
        </div>

        {error && <div className="alert-banner alert-error">{error}</div>}
        {successMsg && <div className="alert-banner alert-success">{successMsg}</div>}

        {mode === 'login' ? (
          <>
            <form onSubmit={handleLoginSubmit}>
              <div className="field-group">
                <label className="field-label" htmlFor="login-identifier">
                  Phone &amp; Email
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  className="field-input"
                  placeholder="Enter phone number or email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  autoComplete="username"
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="login-password">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  className="field-input"
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                <LogIn size={18} />
                {loading ? 'Signing In...' : 'Login / Sign In'}
              </button>
            </form>

            {renderGoogleSection()}

            <div style={{ marginTop: 18, textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              New to CAR-HUB?{' '}
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setError('');
                  setSuccessMsg('');
                  setMode('register');
                }}
              >
                Create new account
              </button>
            </div>

            <div
              style={{
                marginTop: 14,
                padding: '9px 12px',
                borderRadius: 10,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.76rem',
                color: 'var(--text-muted)',
                textAlign: 'center'
              }}
            >
              Demo customer: <strong>demo@carhub.com</strong> / <strong>Password123!</strong>
            </div>
          </>
        ) : (
          <>
            <form onSubmit={handleRegisterSubmit}>
              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="reg-first">
                    First name
                  </label>
                  <input
                    id="reg-first"
                    type="text"
                    className="field-input"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="reg-last">
                    Last name
                  </label>
                  <input
                    id="reg-last"
                    type="text"
                    className="field-input"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="reg-email">
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="field-input"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="reg-pass">
                    Password
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    className="field-input"
                    placeholder="Create password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="reg-confirm">
                    Confirm Password
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    className="field-input"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="reg-phone">
                  Phone num
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  className="field-input"
                  placeholder="+1 555 010 9988"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="reg-address">
                  Address
                </label>
                <input
                  id="reg-address"
                  type="text"
                  className="field-input"
                  placeholder="Street, City, Country"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                <UserPlus size={18} />
                {loading ? 'Creating Account...' : 'Confirm'}
              </button>
            </form>

            {renderGoogleSection()}

            <div style={{ marginTop: 14, textAlign: 'center' }}>
              <button
                type="button"
                className="btn-link"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => {
                  setError('');
                  setMode('login');
                }}
              >
                <ArrowLeft size={15} />
                Back to Login / Sign In
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
