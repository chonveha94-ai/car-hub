import React, { useState, useEffect, useCallback } from 'react';
import {
  DollarSign,
  ShoppingCart,
  Car,
  Trophy,
  RefreshCw,
  Calendar,
  Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line
} from 'recharts';
import { api } from '../../api';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function formatMoney(val) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(Number(val) || 0);
}

function formatCompactMoney(val) {
  const n = Number(val) || 0;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`;
  return `$${n}`;
}

export function AdminOverview() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    const day = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - day);
    return d.toISOString().slice(0, 10);
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.admin.getAnalytics({ year, month, weekStart });
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to load sales analytics.');
    } finally {
      setLoading(false);
    }
  }, [year, month, weekStart]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const kpis = data?.kpis || {
    totalRevenue: 0,
    totalOrders: 0,
    totalCarsSold: 0,
    topSellingCar: null
  };
  const topCars = data?.topCars || [];
  const weekly = data?.weekly || { data: [], bestDay: null };
  const monthly = data?.monthly || { data: [], bestWeek: null };
  const yearly = data?.yearly || { data: [], bestMonth: null };
  const availableYears = data?.filters?.availableYears || [now.getFullYear()];

  const hasWeeklySales = weekly.data.some((d) => d.sales > 0);
  const hasMonthlySales = monthly.data.some((w) => w.sales > 0);
  const hasYearlySales = yearly.data.some((m) => m.sales > 0);

  return (
    <div className="admin-section-stack">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Overview &amp; Sales Analytics</h1>
          <p className="admin-page-subtitle">
            Live MongoDB aggregation insights across weekly, monthly, and yearly performance
          </p>
        </div>

        {/* Period Filter Selectors */}
        <div className="admin-filter-bar">
          <label className="admin-filter-control">
            <span><Calendar size={13} /> Week of</span>
            <input
              type="date"
              className="field-input admin-compact-input"
              value={weekStart}
              onChange={(e) => setWeekStart(e.target.value)}
            />
          </label>

          <label className="admin-filter-control">
            <span>Month</span>
            <select
              className="field-input admin-compact-input"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {MONTHS.map((label, idx) => (
                <option key={label} value={idx + 1}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-filter-control">
            <span>Year</span>
            <select
              className="field-input admin-compact-input"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="btn-secondary"
            style={{ height: 38 }}
            onClick={loadAnalytics}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="alert-banner alert-error">{error}</div>}

      {/* KPI Cards */}
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon gold">
            <DollarSign size={20} />
          </div>
          <div>
            <div className="admin-kpi-label">Total Revenue</div>
            <div className="admin-kpi-value">{formatMoney(kpis.totalRevenue)}</div>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-icon red">
            <ShoppingCart size={20} />
          </div>
          <div>
            <div className="admin-kpi-label">Total Orders</div>
            <div className="admin-kpi-value">{kpis.totalOrders}</div>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-icon">
            <Car size={20} />
          </div>
          <div>
            <div className="admin-kpi-label">Total Cars Sold</div>
            <div className="admin-kpi-value">{kpis.totalCarsSold}</div>
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-icon gold">
            <Trophy size={20} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="admin-kpi-label">Top-Selling Car</div>
            <div className="admin-kpi-value" style={{ fontSize: '1.05rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {kpis.topSellingCar ? kpis.topSellingCar.carName : 'No sales yet'}
            </div>
            {kpis.topSellingCar && (
              <div style={{ fontSize: '0.75rem', color: 'var(--gold)', fontWeight: 600 }}>
                {kpis.topSellingCar.unitsSold} unit{kpis.topSellingCar.unitsSold === 1 ? '' : 's'} • {formatMoney(kpis.topSellingCar.totalRevenue)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Charts Grid: Weekly + Monthly */}
      <div className="admin-charts-grid-2">
        {/* Weekly Performance (Best Day of the Week) */}
        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h3 className="admin-panel-title">Weekly Performance (Mon–Sun)</h3>
              <p className="admin-panel-sub">Week starting {data?.filters?.weekStart || weekStart}</p>
            </div>
            {weekly.bestDay && (
              <span className="highlight-pill">
                <Award size={13} />
                Best Day: {weekly.bestDay.day} ({formatCompactMoney(weekly.bestDay.sales)})
              </span>
            )}
          </div>

          {!hasWeeklySales ? (
            <div className="admin-empty-chart">No sales recorded during this week.</div>
          ) : (
            <div style={{ width: '100%', height: 270 }}>
              <ResponsiveContainer>
                <BarChart data={weekly.data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                  <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} />
                  <YAxis tickFormatter={formatCompactMoney} stroke="var(--text-secondary)" fontSize={12} />
                  <Tooltip
                    formatter={(val) => [formatMoney(val), 'Sales']}
                    contentStyle={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 10,
                      color: 'var(--text-primary)'
                    }}
                  />
                  <Bar dataKey="sales" radius={[7, 7, 0, 0]}>
                    {weekly.data.map((entry) => (
                      <Cell
                        key={entry.day}
                        fill={entry.isBest ? '#f59e0b' : '#e11d48'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Monthly Performance (Best Week of the Month) */}
        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h3 className="admin-panel-title">Monthly Performance (By Week)</h3>
              <p className="admin-panel-sub">
                {MONTHS[month - 1]} {year}
              </p>
            </div>
            {monthly.bestWeek && (
              <span className="highlight-pill">
                <Award size={13} />
                Best: {monthly.bestWeek.week} ({formatCompactMoney(monthly.bestWeek.sales)})
              </span>
            )}
          </div>

          {!hasMonthlySales ? (
            <div className="admin-empty-chart">No sales recorded in {MONTHS[month - 1]} {year}.</div>
          ) : (
            <div style={{ width: '100%', height: 270 }}>
              <ResponsiveContainer>
                <BarChart data={monthly.data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                  <XAxis dataKey="week" stroke="var(--text-secondary)" fontSize={12} />
                  <YAxis tickFormatter={formatCompactMoney} stroke="var(--text-secondary)" fontSize={12} />
                  <Tooltip
                    formatter={(val) => [formatMoney(val), 'Sales']}
                    contentStyle={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 10,
                      color: 'var(--text-primary)'
                    }}
                  />
                  <Bar dataKey="sales" radius={[7, 7, 0, 0]}>
                    {monthly.data.map((entry) => (
                      <Cell
                        key={entry.week}
                        fill={entry.isBest ? '#f59e0b' : '#dc2626'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Yearly Performance (Best Month of the Year) */}
      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <h3 className="admin-panel-title">Yearly Performance (Jan–Dec {year})</h3>
            <p className="admin-panel-sub">Monthly sales trajectory across the full calendar year</p>
          </div>
          {yearly.bestMonth && (
            <span className="highlight-pill">
              <Award size={13} />
              Best Month: {yearly.bestMonth.month} ({formatMoney(yearly.bestMonth.sales)})
            </span>
          )}
        </div>

        {!hasYearlySales ? (
          <div className="admin-empty-chart">No sales recorded for {year}.</div>
        ) : (
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <LineChart data={yearly.data} margin={{ top: 12, right: 18, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis tickFormatter={formatCompactMoney} stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip
                  formatter={(val) => [formatMoney(val), 'Monthly Sales']}
                  contentStyle={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 10,
                    color: 'var(--text-primary)'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#e11d48"
                  strokeWidth={3}
                  dot={(props) => {
                    const { cx, cy, payload } = props;
                    return (
                      <circle
                        key={payload.month}
                        cx={cx}
                        cy={cy}
                        r={payload.isBest ? 7 : 4}
                        fill={payload.isBest ? '#f59e0b' : '#e11d48'}
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                    );
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Best-Selling Cars: Bar Chart + Ranking Table */}
      <div className="admin-charts-grid-2">
        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h3 className="admin-panel-title">Best-Selling Cars (Units Sold)</h3>
              <p className="admin-panel-sub">Top vehicles ranked by units delivered</p>
            </div>
          </div>

          {topCars.length === 0 ? (
            <div className="admin-empty-chart">No vehicle sales yet.</div>
          ) : (
            <div style={{ width: '100%', height: 290 }}>
              <ResponsiveContainer>
                <BarChart
                  data={topCars.slice(0, 6)}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                  <XAxis type="number" allowDecimals={false} stroke="var(--text-secondary)" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="carName"
                    width={118}
                    stroke="var(--text-secondary)"
                    fontSize={11}
                  />
                  <Tooltip
                    formatter={(val, name) =>
                      name === 'unitsSold' ? [`${val} units`, 'Units Sold'] : [formatMoney(val), 'Revenue']
                    }
                    contentStyle={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 10,
                      color: 'var(--text-primary)'
                    }}
                  />
                  <Bar dataKey="unitsSold" radius={[0, 6, 6, 0]}>
                    {topCars.slice(0, 6).map((c, idx) => (
                      <Cell key={c.carId} fill={idx === 0 ? '#f59e0b' : '#e11d48'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h3 className="admin-panel-title">Top Vehicles Leaderboard</h3>
              <p className="admin-panel-sub">Ranked by units sold &amp; gross revenue</p>
            </div>
          </div>

          {topCars.length === 0 ? (
            <div className="admin-empty-chart">Complete an order to populate the leaderboard.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Vehicle</th>
                    <th>Brand</th>
                    <th>Units</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {topCars.map((car, idx) => (
                    <tr key={car.carId}>
                      <td>
                        <span className={`rank-badge ${idx === 0 ? 'gold' : ''}`}>{idx + 1}</span>
                      </td>
                      <td><strong>{car.carName}</strong></td>
                      <td>{car.brand}</td>
                      <td>{car.unitsSold}</td>
                      <td style={{ color: 'var(--gold)', fontWeight: 700 }}>
                        {formatMoney(car.totalRevenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
