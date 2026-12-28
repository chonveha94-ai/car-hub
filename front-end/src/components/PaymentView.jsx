import React, { useState } from 'react';
import { ArrowLeft, CreditCard, CheckCircle2, Lock, Trash2 } from 'lucide-react';
import { CarImage } from './CarImage';
import { api } from '../api';

const CARD_TYPES = ['Visa Card', 'Mastercard', 'American Express'];

export function PaymentView({ items, user, onBack, onRemoveItem, onOrderComplete }) {
  const [cardType, setCardType] = useState('Visa Card');
  const [cardholderName, setCardholderName] = useState(
    user ? `${user.firstName} ${user.lastName}` : ''
  );
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const total = items.reduce((sum, car) => sum + car.price, 0);
  const formattedTotal = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(total);

  function formatCardNumber(val) {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  function formatExpiry(val) {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  }

  async function handlePay(e) {
    e.preventDefault();
    setError('');

    const rawDigits = cardNumber.replace(/\D/g, '');
    if (!cardholderName.trim() || rawDigits.length < 12 || expiry.length < 4 || cvv.length < 3) {
      setError('Please enter valid credit card details to complete payment.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.createOrder({
        items: items.map((c) => ({ id: c.id })),
        payment: {
          cardType,
          cardholderName: cardholderName.trim(),
          cardNumber: rawDigits,
          expiry,
          cvv
        }
      });
      setConfirmedOrder(res.order);
      onOrderComplete();
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="payment-container">
        <div className="payment-card" style={{ textAlign: 'center', padding: '38px 24px' }}>
          <CheckCircle2 size={54} color="var(--success)" style={{ marginBottom: 14 }} />
          <h2 style={{ margin: '0 0 8px 0', fontFamily: "'Outfit', sans-serif", fontSize: '1.65rem' }}>
            Payment Confirmed!
          </h2>
          <p style={{ margin: '0 0 18px 0', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Thank you, <strong>{confirmedOrder.customerName}</strong>. Your CAR-HUB order{' '}
            <strong>{confirmedOrder.orderId}</strong> has been confirmed via{' '}
            <strong>{confirmedOrder.paymentMethod}</strong>.
          </p>

          <div
            style={{
              maxWidth: 460,
              margin: '0 auto 22px',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 14,
              padding: 14,
              textAlign: 'left'
            }}
          >
            {confirmedOrder.items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '6px 0',
                  borderBottom: '1px solid var(--border-subtle)',
                  fontSize: '0.88rem'
                }}
              >
                <span>
                  {item.brand} {item.model} ({item.year})
                </span>
                <strong>${item.price.toLocaleString('en-US')}</strong>
              </div>
            ))}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 10,
                fontSize: '1rem',
                fontWeight: 700,
                color: 'var(--accent)'
              }}
            >
              <span>Total Paid</span>
              <span>${confirmedOrder.total.toLocaleString('en-US')}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ maxWidth: 260 }}
            onClick={onBack}
          >
            Return to CAR-HUB Showroom
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-container">
      <button
        type="button"
        className="btn-secondary"
        style={{ marginBottom: 16 }}
        onClick={onBack}
      >
        <ArrowLeft size={16} />
        Back to Showroom
      </button>

      <div className="payment-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            paddingBottom: 16,
            marginBottom: 18,
            borderBottom: '1px solid var(--border-subtle)'
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: '1.4rem' }}>
              CAR-HUB Checkout
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Complete your vehicle acquisition securely with Credit Card
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Order Total</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--accent)' }}>
              {formattedTotal}
            </div>
          </div>
        </div>

        {/* Selected Vehicles Summary */}
        <div style={{ marginBottom: 22 }}>
          <div className="field-label" style={{ marginBottom: 8 }}>
            Selected Vehicles ({items.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {items.map((car) => (
              <div
                key={car.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '8px 12px',
                  borderRadius: 12,
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <CarImage
                    car={car}
                    className="mini-dock-thumb"
                    style={{ width: 64, height: 42, borderRadius: 8 }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                      {car.brand} {car.model} ({car.year})
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {car.horsepower} • {car.topSpeed}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong style={{ color: 'var(--accent)' }}>
                    ${car.price.toLocaleString('en-US')}
                  </strong>
                  {items.length > 1 && (
                    <button
                      type="button"
                      className="mini-dock-del"
                      onClick={() => onRemoveItem(car.id)}
                      aria-label={`Remove ${car.model}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {error && <div className="alert-banner alert-error">{error}</div>}

        <form onSubmit={handlePay}>
          <div className="field-group">
            <label className="field-label">Select Credit Card Type</label>
            <div className="card-type-grid">
              {CARD_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`card-type-btn ${cardType === type ? 'selected' : ''}`}
                  onClick={() => setCardType(type)}
                >
                  <CreditCard size={15} />
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="pay-name">
              Cardholder Name
            </label>
            <input
              id="pay-name"
              type="text"
              className="field-input"
              placeholder="Name on card"
              value={cardholderName}
              onChange={(e) => setCardholderName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="pay-number">
              Card Number ({cardType})
            </label>
            <input
              id="pay-number"
              type="text"
              inputMode="numeric"
              className="field-input"
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
            />
          </div>

          <div className="form-grid-2">
            <div className="field-group">
              <label className="field-label" htmlFor="pay-expiry">
                Expiry Date (MM/YY)
              </label>
              <input
                id="pay-expiry"
                type="text"
                inputMode="numeric"
                className="field-input"
                placeholder="MM/YY"
                value={expiry}
                onChange={(e) => setExpiry(formatExpiry(e.target.value))}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="pay-cvv">
                CVV
              </label>
              <input
                id="pay-cvv"
                type="password"
                inputMode="numeric"
                maxLength={4}
                className="field-input"
                placeholder="123"
                value={cvv}
                onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 6 }}>
            <Lock size={16} />
            {loading ? 'Processing Payment...' : `Pay ${formattedTotal}`}
          </button>
        </form>
      </div>
    </div>
  );
}
