import React, { useRef } from 'react';
import {
  Search,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  ShoppingBag,
  Tag,
  Compass,
  ShieldCheck
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function TopNavBar({
  brands,
  selectedBrand,
  onSelectBrand,
  activeTab,
  onSelectTab,
  searchOpen,
  onToggleSearch,
  searchQuery,
  onSearchChange,
  onOpenSettings,
  isAdmin = false,
  onOpenAdmin
}) {
  const scrollRef = useRef(null);

  function scrollBrands(direction) {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: direction * 220, behavior: 'smooth' });
  }

  return (
    <header className="top-nav">
      {/* Row 1: Logo + Primary Menu Buttons (Buy, Sell, Explore New Car) + Fixed Search/Setting */}
      <div className="top-nav-inner">
        <div
          className="nav-brand-slot"
          style={{ cursor: 'pointer' }}
          onClick={() => {
            onSelectTab('buy');
            onSelectBrand('All');
          }}
        >
          <BrandLogo size="sm" />
        </div>

        {/* Primary Header Buttons: Buy, Sell, Explore New Car */}
        <nav className="nav-primary-tabs" aria-label="Main navigation">
          <button
            type="button"
            className={`primary-tab-btn ${activeTab === 'buy' ? 'active' : ''}`}
            onClick={() => onSelectTab('buy')}
          >
            <ShoppingBag size={15} />
            <span>Buy</span>
          </button>

          <button
            type="button"
            className={`primary-tab-btn ${activeTab === 'sell' ? 'active' : ''}`}
            onClick={() => onSelectTab('sell')}
          >
            <Tag size={15} />
            <span>Sell</span>
          </button>

          <button
            type="button"
            className={`primary-tab-btn ${activeTab === 'explore' ? 'active' : ''}`}
            onClick={() => onSelectTab('explore')}
          >
            <Compass size={15} />
            <span>Explore New Car</span>
          </button>
        </nav>

        {/* Fixed / Non-Scrolling Action Buttons (Admin if admin, Search & Setting) */}
        <div className="nav-fixed-actions">
          {isAdmin && onOpenAdmin && (
            <button
              type="button"
              className="action-icon-btn admin-shortcut-btn"
              onClick={onOpenAdmin}
              aria-label="Admin Dashboard"
              title="Open Admin Dashboard"
            >
              <ShieldCheck size={17} />
              <span className="action-btn-label">Admin</span>
            </button>
          )}

          <button
            type="button"
            className={`action-icon-btn ${searchOpen ? 'active' : ''}`}
            onClick={onToggleSearch}
            aria-label="Search"
          >
            <Search size={17} />
            <span className="action-btn-label">Search</span>
          </button>

          <button
            type="button"
            className="action-icon-btn"
            onClick={onOpenSettings}
            aria-label="Setting"
          >
            <Settings size={17} />
            <span className="action-btn-label">Setting</span>
          </button>
        </div>
      </div>

      {/* Row 2: Horizontally Scrollable Car Brand List (shown on Buy & Explore New Car) */}
      {activeTab !== 'sell' && (
        <div className="brand-strip-row">
          <div className="brand-strip-inner">
            <div className="brand-scroll-container">
              <button
                type="button"
                className="scroll-arrow-btn"
                aria-label="Scroll brands left"
                onClick={() => scrollBrands(-1)}
              >
                <ChevronLeft size={16} />
              </button>

              <nav
                ref={scrollRef}
                className="brand-scroll-list no-scrollbar"
                aria-label="Car brands"
              >
                {brands.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    className={`brand-pill ${selectedBrand === brand ? 'active' : ''}`}
                    onClick={() => onSelectBrand(brand)}
                  >
                    {brand}
                  </button>
                ))}
              </nav>

              <button
                type="button"
                className="scroll-arrow-btn"
                aria-label="Scroll brands right"
                onClick={() => scrollBrands(1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {searchOpen && (
        <div className="search-bar-panel">
          <div className="search-bar-inner">
            <div className="search-input-wrap">
              <Search size={17} className="search-input-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search by car name (e.g. Porsche 911 GT3 RS, Pors), brand, or max price (e.g. 700000$)"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
