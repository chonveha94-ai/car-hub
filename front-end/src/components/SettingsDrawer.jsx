import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Shield,
  Sun,
  Moon,
  LogOut,
  CheckCircle2,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { api } from '../api';

export function SettingsDrawer({
  isOpen,
  onClose,
  user,
  onLogout,
  activeTheme,
  onApplyTheme,
  onOpenAdmin
}) {
  const [pendingTheme, setPendingTheme] = useState(activeTheme);
  const [checkPassword, setCheckPassword] = useState('');
  const [securityResult, setSecurityResult] = useState(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPendingTheme(activeTheme);
      setSecurityResult(null);
      setCheckPassword('');
    }
  }, [isOpen, activeTheme]);

  async function handleVerifyPassword(e) {
    e.preventDefault();
    if (!checkPassword) return;
    setVerifying(true);
    setSecurityResult(null);
    try {
      const res = await api.verifyPassword(checkPassword);
      setSecurityResult({ ok: res.verified, text: res.message });
    } catch (err) {
      setSecurityResult({ ok: false, text: err.message || 'Verification failed.' });
    } finally {
      setVerifying(false);
    }
  }

  return (
    <>
      <div
        className={`drawer-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      <aside
        className={`settings-drawer ${isOpen ? 'open' : ''}`}
        aria-label="Settings"
        aria-hidden={!isOpen}
      >
        <div className="drawer-header">
          <BrandLogo size="sm" />
          <button
            type="button"
            className="action-icon-btn"
            style={{ padding: '0 9px', height: 34 }}
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={17} />
          </button>
        </div>

        <div className="drawer-body">
          {/* 1. Account */}
          <section className="drawer-section">
            <h4 className="drawer-section-title">
              <User size={15} />
              Account
            </h4>
            {user && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.firstName}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid var(--gold)'
                      }}
                    />
                  ) : null}
                  <div>
                    <div className="account-info-row" style={{ marginBottom: 2 }}>
                      <strong>
                        {user.firstName} {user.lastName}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {user.role === 'admin' && (
                        <span className="role-pill admin">Admin</span>
                      )}
                      {user.isVerified && (
                        <span className="role-pill verified">Verified</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="account-info-row">Email: {user.email}</div>
                {user.phone && <div className="account-info-row">Phone: {user.phone}</div>}
                {user.address && <div className="account-info-row">Address: {user.address}</div>}
              </div>
            )}

            {user?.role === 'admin' && onOpenAdmin && (
              <button
                type="button"
                className="btn-secondary admin-shortcut-btn"
                style={{ width: '100%', marginBottom: 8 }}
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
              >
                <ShieldCheck size={16} />
                Open Admin Dashboard
              </button>
            )}

            <button
              type="button"
              className="btn-secondary"
              style={{ width: '100%', color: 'var(--accent)', borderColor: 'var(--accent-soft)' }}
              onClick={onLogout}
            >
              <LogOut size={16} />
              Logout
            </button>
          </section>

          {/* 2. Security */}
          <section className="drawer-section">
            <h4 className="drawer-section-title">
              <Shield size={15} />
              Security
            </h4>
            <p style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Verify your current session password to confirm account protection.
            </p>
            <form onSubmit={handleVerifyPassword} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                type="password"
                className="field-input"
                style={{ padding: '8px 11px', fontSize: '0.85rem' }}
                placeholder="Enter password to check"
                value={checkPassword}
                onChange={(e) => setCheckPassword(e.target.value)}
              />
              <button
                type="submit"
                className="btn-secondary"
                style={{ padding: '8px 12px', fontSize: '0.82rem' }}
                disabled={verifying || !checkPassword}
              >
                {verifying ? 'Checking...' : 'Check Password'}
              </button>
            </form>
            {securityResult && (
              <div
                className={`alert-banner ${securityResult.ok ? 'alert-success' : 'alert-error'}`}
                style={{
                  marginTop: 10,
                  marginBottom: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.78rem'
                }}
              >
                {securityResult.ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>{securityResult.text}</span>
              </div>
            )}
          </section>

          {/* 3. Mode (Compact controls, applies only on Apply) */}
          <section className="drawer-section">
            <h4 className="drawer-section-title">
              {pendingTheme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
              Mode
            </h4>
            <div className="mode-options-compact">
              <button
                type="button"
                className={`mode-chip ${pendingTheme === 'dark' ? 'selected' : ''}`}
                onClick={() => setPendingTheme('dark')}
              >
                <Moon size={13} />
                Dark mode
              </button>
              <button
                type="button"
                className={`mode-chip ${pendingTheme === 'light' ? 'selected' : ''}`}
                onClick={() => setPendingTheme('light')}
              >
                <Sun size={13} />
                Light mode
              </button>
            </div>
            <button
              type="button"
              className="mode-apply-btn"
              onClick={() => onApplyTheme(pendingTheme)}
            >
              Apply
            </button>
          </section>
        </div>
      </aside>
    </>
  );
}
