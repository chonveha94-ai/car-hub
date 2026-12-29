import React, { useState } from 'react';
import {
  BarChart3,
  Car,
  ShoppingBag,
  FileText,
  Store,
  LogOut,
  Sun,
  Moon,
  Menu,
  X
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { AdminOverview } from './AdminOverview';
import { AdminCars } from './AdminCars';
import { AdminOrders } from './AdminOrders';
import { AdminPages } from './AdminPages';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview / Analytics', icon: BarChart3 },
  { id: 'cars', label: 'Manage Cars', icon: Car },
  { id: 'orders', label: 'Manage Orders', icon: ShoppingBag },
  { id: 'pages', label: 'Pages / Content', icon: FileText }
];

export function AdminDashboard({
  user,
  theme,
  onToggleTheme,
  onViewStorefront,
  onLogout
}) {
  const [section, setSection] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="admin-shell">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="drawer-backdrop open"
          style={{ zIndex: 55 }}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-top">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <BrandLogo size="sm" />
            <button
              type="button"
              className="action-icon-btn admin-mobile-close"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={16} />
            </button>
          </div>
          <span className="role-pill admin" style={{ marginTop: 10 }}>
            Executive Admin Console
          </span>
        </div>

        <nav className="admin-nav-list" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-item ${section === item.id ? 'active' : ''}`}
                onClick={() => {
                  setSection(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-chip">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.firstName} className="admin-avatar" />
            ) : (
              <div className="admin-avatar-fallback">
                {(user?.firstName || 'A')[0].toUpperCase()}
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.firstName} {user?.lastName}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%', justifyContent: 'flex-start' }}
            onClick={onViewStorefront}
          >
            <Store size={16} />
            View Storefront
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '8px 10px', fontSize: '0.8rem' }}
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '8px 10px', fontSize: '0.8rem', color: 'var(--accent)' }}
              onClick={onLogout}
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-wrap">
        <header className="admin-mobile-topbar">
          <button
            type="button"
            className="action-icon-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
          <BrandLogo size="sm" />
          <button
            type="button"
            className="action-icon-btn"
            onClick={onViewStorefront}
            title="View Storefront"
          >
            <Store size={16} />
          </button>
        </header>

        <main className="admin-content">
          {section === 'overview' && <AdminOverview />}
          {section === 'cars' && <AdminCars />}
          {section === 'orders' && <AdminOrders />}
          {section === 'pages' && <AdminPages />}
        </main>
      </div>
    </div>
  );
}
