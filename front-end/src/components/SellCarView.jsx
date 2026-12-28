import React, { useState } from 'react';
import { ArrowLeft, Car, CheckCircle2, Image as ImageIcon, PlusCircle } from 'lucide-react';
import { api } from '../api';

const BRAND_OPTIONS = [
  'Bugatti',
  'Lamborghini',
  'Ferrari',
  'McLaren',
  'Aston-Martin',
  'Zenvo',
  'Porsche',
  'Koenigsegg',
  'Pagani',
  'Rolls-Royse',
  'BMW',
  'AUDI',
  'Nissan'
];

const CATEGORY_OPTIONS = ['Hypercar', 'Supercar', 'Track', 'Grand Tourer', 'Luxury', 'Electric'];

export function SellCarView({ user, onBack, onCarListed }) {
  const [form, setForm] = useState({
    brand: 'Porsche',
    model: '',
    year: '2025',
    price: '',
    topSpeed: '',
    horsepower: '',
    engine: '',
    acceleration: '',
    transmission: '7-Speed Dual-Clutch',
    drivetrain: 'RWD',
    weight: '',
    mileage: '0 km (Delivery Miles)',
    category: 'Supercar',
    condition: 'Seller Listing',
    image: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdCar, setCreatedCar] = useState(null);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.brand || !form.model.trim() || !form.year || !form.price || !form.topSpeed.trim() || !form.horsepower.trim()) {
      setError('Please complete Brand, Model, Year, Price, Top Speed, and Horsepower.');
      return;
    }

    const numericPrice = Number(String(form.price).replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid numeric price.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.createCar({
        ...form,
        model: form.model.trim(),
        year: Number(form.year),
        price: numericPrice,
        sellerName: user ? `${user.firstName} ${user.lastName}` : 'Private Seller'
      });
      setCreatedCar(res.car);
      if (onCarListed) onCarListed(res.car);
    } catch (err) {
      setError(err.message || 'Could not publish your vehicle listing.');
    } finally {
      setLoading(false);
    }
  }

  if (createdCar) {
    return (
      <div className="payment-container">
        <div className="payment-card" style={{ textAlign: 'center', padding: '38px 24px' }}>
          <CheckCircle2 size={54} color="var(--success)" style={{ marginBottom: 14 }} />
          <h2 style={{ margin: '0 0 8px 0', fontFamily: "'Outfit', sans-serif", fontSize: '1.65rem' }}>
            Vehicle Listed on CAR-HUB!
          </h2>
          <p style={{ margin: '0 0 22px 0', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Your <strong>{createdCar.brand} {createdCar.model} ({createdCar.year})</strong> is now live in the{' '}
            <strong>Buy</strong> showroom for{' '}
            <strong style={{ color: 'var(--accent)' }}>${createdCar.price.toLocaleString('en-US')}</strong>.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn-primary" style={{ width: 'auto', padding: '11px 22px' }} onClick={onBack}>
              Browse Showroom (Buy)
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setCreatedCar(null);
                setForm((prev) => ({
                  ...prev,
                  model: '',
                  price: '',
                  topSpeed: '',
                  horsepower: '',
                  engine: '',
                  acceleration: '',
                  weight: '',
                  image: '',
                  description: ''
                }));
              }}
            >
              <PlusCircle size={16} />
              List Another Car
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-container" style={{ maxWidth: 920 }}>
      <button type="button" className="btn-secondary" style={{ marginBottom: 16 }} onClick={onBack}>
        <ArrowLeft size={16} />
        Back to Buy Showroom
      </button>

      <div className="payment-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            paddingBottom: 16,
            marginBottom: 20,
            borderBottom: '1px solid var(--border-subtle)'
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Car size={22} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: '1.45rem' }}>
              Sell Your Car on CAR-HUB
            </h2>
            <p style={{ margin: '3px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Publish your supercar or luxury vehicle directly to our live marketplace.
            </p>
          </div>
        </div>

        {error && <div className="alert-banner alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="field-group">
              <label className="field-label" htmlFor="sell-brand">Brand</label>
              <select
                id="sell-brand"
                className="field-input"
                value={form.brand}
                onChange={(e) => updateField('brand', e.target.value)}
              >
                {BRAND_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="sell-model">Model Name</label>
              <input
                id="sell-model"
                type="text"
                className="field-input"
                placeholder="e.g. 911 GT2 RS Weissach"
                value={form.model}
                onChange={(e) => updateField('model', e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-3">
            <div className="field-group">
              <label className="field-label" htmlFor="sell-year">Year Car</label>
              <input
                id="sell-year"
                type="number"
                min="1950"
                max="2027"
                className="field-input"
                value={form.year}
                onChange={(e) => updateField('year', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="sell-price">Asking Price (USD)</label>
              <input
                id="sell-price"
                type="number"
                min="1"
                className="field-input"
                placeholder="e.g. 325000"
                value={form.price}
                onChange={(e) => updateField('price', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="sell-category">Category</label>
              <select
                id="sell-category"
                className="field-input"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-3">
            <div className="field-group">
              <label className="field-label" htmlFor="sell-speed">Top Speed</label>
              <input
                id="sell-speed"
                type="text"
                className="field-input"
                placeholder="e.g. 340 km/h (211 mph)"
                value={form.topSpeed}
                onChange={(e) => updateField('topSpeed', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="sell-hp">Horsepower</label>
              <input
                id="sell-hp"
                type="text"
                className="field-input"
                placeholder="e.g. 700 hp"
                value={form.horsepower}
                onChange={(e) => updateField('horsepower', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="sell-accel">0-100 km/h</label>
              <input
                id="sell-accel"
                type="text"
                className="field-input"
                placeholder="e.g. 0-100 km/h in 2.8s"
                value={form.acceleration}
                onChange={(e) => updateField('acceleration', e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-3">
            <div className="field-group">
              <label className="field-label" htmlFor="sell-engine">Engine / Powertrain</label>
              <input
                id="sell-engine"
                type="text"
                className="field-input"
                placeholder="e.g. 3.8L Twin-Turbo Flat-6"
                value={form.engine}
                onChange={(e) => updateField('engine', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="sell-trans">Transmission</label>
              <input
                id="sell-trans"
                type="text"
                className="field-input"
                placeholder="e.g. 7-Speed PDK"
                value={form.transmission}
                onChange={(e) => updateField('transmission', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="sell-mileage">Mileage</label>
              <input
                id="sell-mileage"
                type="text"
                className="field-input"
                placeholder="e.g. 1,250 km"
                value={form.mileage}
                onChange={(e) => updateField('mileage', e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="sell-image">
              Car Photo URL (optional)
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ImageIcon size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <input
                id="sell-image"
                type="url"
                className="field-input"
                placeholder="https://example.com/my-car.jpg"
                value={form.image}
                onChange={(e) => updateField('image', e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="sell-desc">Vehicle Description</label>
            <textarea
              id="sell-desc"
              rows={3}
              className="field-input"
              placeholder="Highlight provenance, carbon options, service history, and condition..."
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 6 }}>
            <PlusCircle size={18} />
            {loading ? 'Publishing Listing...' : 'Publish Car For Sale'}
          </button>
        </form>
      </div>
    </div>
  );
}
