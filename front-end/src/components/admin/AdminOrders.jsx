import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../../api';

export function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.admin.getOrders(statusFilter);
      setOrders(res.orders || []);
    } catch (err) {
      setError(err.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function handleStatusChange(orderId, newStatus) {
    setUpdatingId(orderId);
    setError('');
    try {
      const res = await api.admin.updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status: res.order.status } : o))
      );
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="admin-section-stack">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Manage Customer Orders</h1>
          <p className="admin-page-subtitle">
            Review acquisitions and update fulfillment status (Pending → Completed / Cancelled)
          </p>
        </div>

        <button type="button" className="btn-secondary" onClick={loadOrders} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      {error && <div className="alert-banner alert-error">{error}</div>}

      <div className="admin-panel">
        <div className="admin-table-toolbar">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { value: '', label: 'All Orders' },
              { value: 'pending', label: 'Pending' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' }
            ].map((tab) => (
              <button
                key={tab.label}
                type="button"
                className={`brand-pill ${statusFilter === tab.value ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab.value)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            {orders.length} order{orders.length === 1 ? '' : 's'}
          </span>
        </div>

        {loading ? (
          <div className="admin-empty-chart">Loading orders from MongoDB...</div>
        ) : orders.length === 0 ? (
          <div className="admin-empty-chart">No orders found in this category.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Vehicles</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.orderId}>
                    <td><strong>{order.orderId}</strong></td>
                    <td>
                      <div><strong>{order.customerName}</strong></div>
                      {order.customerEmail && (
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {order.customerEmail}
                        </div>
                      )}
                    </td>
                    <td>
                      {(order.items || []).map((it, idx) => (
                        <div key={`${order.orderId}-${idx}`} style={{ fontSize: '0.82rem' }}>
                          {it.carName || `${it.brand} ${it.model}`} × {it.quantity || 1}
                        </div>
                      ))}
                    </td>
                    <td style={{ color: 'var(--gold)', fontWeight: 700 }}>
                      ${Number(order.totalAmount ?? order.total ?? 0).toLocaleString('en-US')}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <select
                        className={`status-select ${order.status}`}
                        value={order.status}
                        disabled={updatingId === order.orderId}
                        onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
