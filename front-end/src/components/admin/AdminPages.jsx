import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, FileText, Globe, EyeOff } from 'lucide-react';
import { api } from '../../api';

const EMPTY_PAGE = {
  title: '',
  slug: '',
  subtitle: '',
  content: '',
  isPublished: true
};

export function AdminPages() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PAGE);
  const [saving, setSaving] = useState(false);

  const loadPages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.admin.getPages();
      setPages(res.pages || []);
    } catch (err) {
      setError(err.message || 'Failed to load pages.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_PAGE);
    setModalOpen(true);
  }

  function openEdit(page) {
    setEditingId(page._id);
    setForm({
      title: page.title || '',
      slug: page.slug || '',
      subtitle: page.subtitle || '',
      content: page.content || '',
      isPublished: Boolean(page.isPublished)
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await api.admin.updatePage(editingId, form);
      } else {
        await api.admin.createPage(form);
      }
      setModalOpen(false);
      await loadPages();
    } catch (err) {
      setError(err.message || 'Failed to save page.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(page) {
    if (!window.confirm(`Delete page "${page.title}"?`)) return;
    try {
      await api.admin.deletePage(page._id);
      setPages((prev) => prev.filter((p) => p._id !== page._id));
    } catch (err) {
      setError(err.message || 'Failed to delete page.');
    }
  }

  return (
    <div className="admin-section-stack">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Pages &amp; Storefront Content</h1>
          <p className="admin-page-subtitle">
            Create and manage storefront info pages (About, Promotions, Contact) stored in MongoDB
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          style={{ width: 'auto', padding: '10px 18px' }}
          onClick={openNew}
        >
          <Plus size={17} />
          New Page
        </button>
      </div>

      {error && <div className="alert-banner alert-error">{error}</div>}

      {loading ? (
        <div className="admin-panel"><div className="admin-empty-chart">Loading pages...</div></div>
      ) : pages.length === 0 ? (
        <div className="admin-panel">
          <div className="admin-empty-chart">No content pages yet. Click &ldquo;New Page&rdquo; to create one.</div>
        </div>
      ) : (
        <div className="admin-pages-grid">
          {pages.map((page) => (
            <article key={page._id} className="admin-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={18} color="var(--gold)" />
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{page.title}</h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/{page.slug}</span>
                  </div>
                </div>

                <span className={`role-pill ${page.isPublished ? 'verified' : ''}`}>
                  {page.isPublished ? <><Globe size={11} /> Published</> : <><EyeOff size={11} /> Draft</>}
                </span>
              </div>

              {page.subtitle && (
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--gold)' }}>
                  {page.subtitle}
                </div>
              )}

              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5, flex: 1 }}>
                {page.content}
              </p>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={() => openEdit(page)}
                >
                  <Pencil size={14} />
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem', color: '#ef4444' }}
                  onClick={() => handleDelete(page)}
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 620, padding: 22 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: '1.3rem' }}>
                {editingId ? 'Edit Info Page' : 'Create New Info Page'}
              </h3>
              <button
                type="button"
                className="action-icon-btn"
                style={{ padding: '0 8px', height: 34 }}
                onClick={() => setModalOpen(false)}
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label">Page Title</label>
                  <input
                    type="text"
                    className="field-input"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Seasonal Promotions"
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Slug (URL Key)</label>
                  <input
                    type="text"
                    className="field-input"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="e.g. promotions"
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Subtitle</label>
                <input
                  type="text"
                  className="field-input"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="Optional tagline"
                />
              </div>

              <div className="field-group">
                <label className="field-label">Content</label>
                <textarea
                  rows={5}
                  className="field-input"
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Write page content displayed to CAR-HUB visitors..."
                />
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: '0.86rem' }}>
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                />
                Publish immediately on storefront
              </label>

              <div className="detail-actions">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Page'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
