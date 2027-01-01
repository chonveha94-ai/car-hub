import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  User,
  Shield,
  Sun,
  Moon,
  LogOut,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Upload,
  RotateCcw,
  Film,
  Image as ImageIcon
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { api } from '../api';
import { detectMediaType } from '../utils/backgroundStorage';

export function SettingsDrawer({
  isOpen,
  onClose,
  user,
  onLogout,
  activeTheme,
  activeBg,
  onApplyAppearance,
  onOpenAdmin
}) {
  const [pendingTheme, setPendingTheme] = useState(activeTheme);
  // bgAction: 'keep' | 'custom' | 'reset'
  const [bgAction, setBgAction] = useState('keep');
  const [stagedFile, setStagedFile] = useState(null);
  const [stagedPreview, setStagedPreview] = useState(null); // { url, mediaType, fileName }
  const [bgNotice, setBgNotice] = useState(null);
  const [applying, setApplying] = useState(false);

  const [checkPassword, setCheckPassword] = useState('');
  const [securityResult, setSecurityResult] = useState(null);
  const [verifying, setVerifying] = useState(false);

  const fileInputRef = useRef(null);
  const previewUrlRef = useRef(null);

  function revokeStagedPreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }

  useEffect(() => {
    if (isOpen) {
      setPendingTheme(activeTheme);
      setBgAction('keep');
      setStagedFile(null);
      revokeStagedPreview();
      setStagedPreview(null);
      setBgNotice(null);
      setSecurityResult(null);
      setCheckPassword('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } else {
      revokeStagedPreview();
    }
  }, [isOpen, activeTheme]);

  useEffect(() => {
    return () => {
      revokeStagedPreview();
    };
  }, []);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const mediaType = detectMediaType(file);
    if (!mediaType) {
      setBgNotice({
        ok: false,
        text: 'Please select a valid image (.jpg, .png, .webp) or video (.mp4, .webm, .mov).'
      });
      return;
    }

    revokeStagedPreview();
    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    setStagedFile(file);
    setStagedPreview({
      url: previewUrl,
      mediaType,
      fileName: file.name
    });
    setBgAction('custom');
    setBgNotice({
      ok: true,
      text: `Staged "${file.name}" — click Apply to activate.`
    });
  }

  function handleStageReset() {
    revokeStagedPreview();
    setStagedFile(null);
    setStagedPreview(null);
    setBgAction('reset');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setBgNotice({
      ok: true,
      text: 'Default background staged — click Apply to restore.'
    });
  }

  async function handleApply() {
    setApplying(true);
    setBgNotice(null);
    try {
      const result = await onApplyAppearance({
        theme: pendingTheme,
        bgAction,
        file: stagedFile
      });

      setBgAction('keep');
      setStagedFile(null);
      revokeStagedPreview();
      setStagedPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';

      if (result?.warning) {
        setBgNotice({ ok: true, text: result.warning });
      } else {
        setBgNotice({ ok: true, text: 'Appearance applied.' });
      }
    } catch (err) {
      setBgNotice({ ok: false, text: err.message || 'Could not apply appearance.' });
    } finally {
      setApplying(false);
    }
  }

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

  const shownPreview =
    bgAction === 'custom'
      ? stagedPreview
      : bgAction === 'reset'
        ? null
        : activeBg;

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
                  <div style={{ minWidth: 0 }}>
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

          {/* 3. Mode & Custom Background (applies ONLY when user clicks Apply) */}
          <section className="drawer-section">
            <h4 className="drawer-section-title">
              {pendingTheme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
              Mode &amp; Background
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

            <div className="bg-picker-block">
              <div className="bg-picker-label">
                <span>Custom Background (Image or Video)</span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*,.jpg,.jpeg,.png,.webp,.mp4,.webm,.mov"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                aria-label="Choose custom background image or video"
              />

              <div className="bg-picker-actions">
                <button
                  type="button"
                  className="bg-action-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={13} />
                  Choose File
                </button>
                <button
                  type="button"
                  className="bg-action-btn"
                  onClick={handleStageReset}
                  disabled={!shownPreview && bgAction !== 'custom'}
                >
                  <RotateCcw size={13} />
                  Reset to Default
                </button>
              </div>

              {shownPreview ? (
                <div className="bg-preview-card">
                  {shownPreview.mediaType === 'video' ? (
                    <video
                      key={shownPreview.url}
                      src={shownPreview.url}
                      className="bg-preview-media"
                      autoPlay
                      loop
                      muted
                      playsInline
                    />
                  ) : (
                    <img
                      src={shownPreview.url}
                      alt="Background preview"
                      className="bg-preview-media"
                    />
                  )}
                  <div className="bg-preview-meta">
                    <span className="bg-preview-name">
                      {shownPreview.mediaType === 'video' ? <Film size={12} /> : <ImageIcon size={12} />}
                      <span>{shownPreview.fileName}</span>
                    </span>
                    <span className={`bg-preview-tag ${bgAction === 'custom' ? 'staged' : ''}`}>
                      {bgAction === 'custom' ? 'Staged' : 'Active'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="bg-default-note">
                  {bgAction === 'reset'
                    ? 'Default solid theme staged (click Apply)'
                    : 'Using default theme background'}
                </div>
              )}

              {bgNotice && (
                <div
                  className={`alert-banner ${bgNotice.ok ? 'alert-success' : 'alert-error'}`}
                  style={{
                    marginTop: 8,
                    marginBottom: 0,
                    padding: '7px 10px',
                    fontSize: '0.75rem'
                  }}
                >
                  {bgNotice.text}
                </div>
              )}
            </div>

            <button
              type="button"
              className="mode-apply-btn"
              style={{ marginTop: 10 }}
              disabled={applying}
              onClick={handleApply}
            >
              {applying ? 'Applying...' : 'Apply'}
            </button>
          </section>
        </div>
      </aside>
    </>
  );
}
