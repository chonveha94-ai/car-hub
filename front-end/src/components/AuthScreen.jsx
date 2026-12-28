import React, { useState } from 'react';
import { LogIn, UserPlus, ArrowLeft } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { api } from '../api';

export function AuthScreen({ onLoginSuccess }) {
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

      // Redirect back to Login / Sign In screen so user enters their newly created credentials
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
              Demo account: <strong>demo@carhub.com</strong> / <strong>Password123!</strong>
            </div>
          </form>
        ) : (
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
          </form>
        )}
      </div>
    </div>
  );
}
