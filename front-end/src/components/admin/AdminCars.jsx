import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import { api } from '../../api';
import { CarImage } from '../CarImage';

const EMPTY_FORM = {
  brand: 'Porsche',
  model: '',
  year: 2025,
  price: '',
  topSpeed: '330 km/h (205 mph)',
  horsepower: '650 hp',
  engine: '4.0L Twin-Turbo V8',
  acceleration: '0-100 km/h in 2.9s',
  transmission: '8-Speed Dual-Clutch',
  drivetrain: 'AWD',
  weight: '1,550 kg',
  mileage: '0 km (New)',
  category: 'Supercar',
  condition: 'New Arrival',
  isNewArrival: true,
  image: '',
  description: ''
};

export function AdminCars() {
  const [cars, setCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadCars = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.admin.getCars();
      setCars(res.cars || []);
      setBrands(res.brands || []);
    } catch (err) {
      setError(err.message || 'Failed to load cars.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCars();
  }, [loadCars]);

  function openAddModal() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, brand: brands[0] || 'Porsche' });
    setModalOpen(true);
  }

  function openEditModal(car) {
    setEditingId(car.id);
    setForm({
      brand: car.brand || 'Porsche',
      model: car.model || '',
      year: car.year || 2025,
      price: car.price || '',
      topSpeed: car.topSpeed || '',
      horsepower: car.horsepower || '',
      engine: car.engine || '',
      acceleration: car.acceleration || '',
      transmission: car.transmission || '',
      drivetrain: car.drivetrain || '',
      weight: car.weight || '',
      mileage: car.mileage || '',
      category: car.category || 'Supercar',
      condition: car.condition || 'Certified',
      isNewArrival: Boolean(car.isNewArrival),
      image: car.image || '',
      description: car.description || ''
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        year: Number(form.year),
        price: Number(form.price)
      };
      if (editingId) {
        await api.admin.updateCar(editingId, payload);
      } else {
        await api.admin.createCar(payload);
      }
      setModalOpen(false);
      await loadCars();
    } catch (err) {
      setError(err.message || 'Failed to save car.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(car) {
    if (!window.confirm(`Delete "${car.brand} ${car.model} (${car.year})" from MongoDB?`)) return;
    setError('');
    try {
      await api.admin.deleteCar(car.id);
      setCars((prev) => prev.filter((c) => c.id !== car.id));
    } catch (err) {
      setError(err.message || 'Failed to delete car.');
    }
  }

  const filteredCars = cars.filter((c) => {
    if (brandFilter !== 'All' && c.brand !== brandFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return `${c.brand} ${c.model} ${c.year} ${c.category}`.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="admin-section-stack">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Manage Cars &amp; Inventory</h1>
          <p className="admin-page-subtitle">
            Add, edit, or delete vehicles directly in MongoDB ({cars.length} total)
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          style={{ width: 'auto', padding: '10px 18px' }}
          onClick={openAddModal}
        >
          <Plus size={17} />
          Add New Car
        </button>
      </div>

      {error && <div className="alert-banner alert-error">{error}</div>}

      <div className="admin-panel">
        <div className="admin-table-toolbar">
          <div className="search-input-wrap" style={{ maxWidth: 340 }}>
            <Search size={16} className="search-input-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search brand, model, or year..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="field-input admin-compact-input"
            style={{ width: 'auto', minWidth: 160 }}
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
          >
            <option value="All">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="admin-empty-chart">Loading inventory from MongoDB...</div>
        ) : filteredCars.length === 0 ? (
          <div className="admin-empty-chart">No vehicles match your search.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Year</th>
                  <th>Price</th>
                  <th>Power / Speed</th>
                  <th>Category</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCars.slice(0, 80).map((car) => (
                  <tr key={car.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <CarImage
                          car={car}
                          className="mini-dock-thumb"
                          style={{ width: 58, height: 38, borderRadius: 7 }}
                        />
                        <div>
                          <strong>{car.brand} {car.model}</strong>
                          {car.isNewArrival && <span className="role-pill admin" style={{ marginLeft: 6 }}>NEW</span>}
                        </div>
                      </div>
                    </td>
                    <td>{car.year}</td>
                    <td style={{ color: 'var(--gold)', fontWeight: 700 }}>
                      ${Number(car.price).toLocaleString('en-US')}
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {car.horsepower} • {car.topSpeed}
                    </td>
                    <td>{car.category || 'Supercar'}</td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                          onClick={() => openEditModal(car)}
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.78rem', color: '#ef4444' }}
                          onClick={() => handleDelete(car)}
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Car Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 680, padding: 22 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: '1.3rem' }}>
                {editingId ? 'Edit Vehicle' : 'Add New Vehicle'}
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
                  <label className="field-label">Brand</label>
                  <select
                    className="field-input"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  >
                    {(brands.length ? brands : ['Bugatti', 'Lamborghini', 'Ferrari', 'Porsche']).map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">Model Name</label>
                  <input
                    type="text"
                    className="field-input"
                    required
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="e.g. 911 GT3 RS"
                  />
                </div>
              </div>

              <div className="form-grid-3">
                <div className="field-group">
                  <label className="field-label">Year</label>
                  <input
                    type="number"
                    className="field-input"
                    required
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Price (USD)</label>
                  <input
                    type="number"
                    className="field-input"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Category</label>
                  <select
                    className="field-input"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {['Hypercar', 'Supercar', 'Track', 'Grand Tourer', 'Luxury', 'Electric'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-3">
                <div className="field-group">
                  <label className="field-label">Top Speed</label>
                  <input
                    type="text"
                    className="field-input"
                    required
                    value={form.topSpeed}
                    onChange={(e) => setForm({ ...form, topSpeed: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Horsepower</label>
                  <input
                    type="text"
                    className="field-input"
                    required
                    value={form.horsepower}
                    onChange={(e) => setForm({ ...form, horsepower: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Engine</label>
                  <input
                    type="text"
                    className="field-input"
                    value={form.engine}
                    onChange={(e) => setForm({ ...form, engine: e.target.value })}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Photo URL</label>
                <input
                  type="url"
                  className="field-input"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="field-group">
                <label className="field-label">Description</label>
                <textarea
                  rows={2}
                  className="field-input"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: '0.86rem' }}>
                <input
                  type="checkbox"
                  checked={form.isNewArrival}
                  onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                />
                Feature in &ldquo;Explore New Car&rdquo; spotlight
              </label>

              <div className="detail-actions">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
