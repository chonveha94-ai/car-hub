import React, { useState, useEffect, useCallback } from 'react';
import { api } from './api';
import { AuthScreen } from './components/AuthScreen';
import { TopNavBar } from './components/TopNavBar';
import { CarCard } from './components/CarCard';
import { CarDetailModal } from './components/CarDetailModal';
import { MiniCartDock } from './components/MiniCartDock';
import { SettingsDrawer } from './components/SettingsDrawer';
import { PaymentView } from './components/PaymentView';
import { SellCarView } from './components/SellCarView';
import { ExploreNewCarView } from './components/ExploreNewCarView';

const FALLBACK_BRANDS = [
  'All',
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

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [theme, setTheme] = useState(() => localStorage.getItem('carhub_theme') || 'dark');

  const [brands, setBrands] = useState(FALLBACK_BRANDS);
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [activeTab, setActiveTab] = useState('buy'); // 'buy' | 'sell' | 'explore'
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [cars, setCars] = useState([]);
  const [loadingCars, setLoadingCars] = useState(false);
  const [carsError, setCarsError] = useState('');

  const [selectedCar, setSelectedCar] = useState(null);
  const [trayItems, setTrayItems] = useState([]);
  const [checkoutItems, setCheckoutItems] = useState(null); // null = normal view, array = payment view
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Sync theme attribute on documentElement
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('carhub_theme', theme);
  }, [theme]);

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem('carhub_token');
    if (!token) {
      setCheckingSession(false);
      return;
    }

    api
      .me()
      .then((res) => setUser(res.user))
      .catch(() => {
        localStorage.removeItem('carhub_token');
        setUser(null);
      })
      .finally(() => setCheckingSession(false));
  }, []);

  // Load brands once authenticated
  useEffect(() => {
    if (!user) return;
    api
      .getBrands()
      .then((res) => {
        if (Array.isArray(res.brands) && res.brands.length > 0) {
          setBrands(res.brands);
        }
      })
      .catch(() => {
        setBrands(FALLBACK_BRANDS);
      });
  }, [user]);

  // Load cars when brand or search query changes
  const fetchCars = useCallback(async () => {
    if (!user) return;
    setLoadingCars(true);
    setCarsError('');
    try {
      const res = await api.getCars({ brand: selectedBrand, q: searchQuery });
      setCars(res.cars || []);
    } catch (err) {
      setCarsError(err.message || 'Unable to load vehicles.');
    } finally {
      setLoadingCars(false);
    }
  }, [user, selectedBrand, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCars();
    }, 120);
    return () => clearTimeout(timer);
  }, [fetchCars]);

  async function handleLogout() {
    try {
      await api.logout();
    } catch {
      // ignore network error on logout
    }
    localStorage.removeItem('carhub_token');
    setSettingsOpen(false);
    setSelectedCar(null);
    setCheckoutItems(null);
    setTrayItems([]);
    setActiveTab('buy');
    setUser(null);
  }

  function handleAddMore(car) {
    setTrayItems((prev) => {
      if (prev.some((item) => item.id === car.id)) return prev;
      return [...prev, car];
    });
    setSelectedCar(null);
  }

  function handleRemoveFromTray(carId) {
    setTrayItems((prev) => prev.filter((item) => item.id !== carId));
  }

  function handleBuySingle(car) {
    setSelectedCar(null);
    setCheckoutItems([car]);
  }

  function handleBuyTray() {
    if (trayItems.length === 0) return;
    setCheckoutItems([...trayItems]);
  }

  function handleRemoveCheckoutItem(carId) {
    setCheckoutItems((prev) => (prev ? prev.filter((c) => c.id !== carId) : null));
    setTrayItems((prev) => prev.filter((c) => c.id !== carId));
  }

  function handleOrderComplete() {
    if (checkoutItems && trayItems.length > 0) {
      const purchasedIds = new Set(checkoutItems.map((c) => c.id));
      setTrayItems((prev) => prev.filter((c) => !purchasedIds.has(c.id)));
    }
  }

  function handleSelectTab(tab) {
    setActiveTab(tab);
    setCheckoutItems(null);
  }

  function handleCarListed(newCar) {
    setCars((prev) => [newCar, ...prev]);
  }

  if (checkingSession) {
    return (
      <div className="auth-page">
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Loading CAR-HUB...
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <div className="app-shell">
      <TopNavBar
        brands={brands}
        selectedBrand={selectedBrand}
        onSelectBrand={(brand) => {
          setSelectedBrand(brand);
          setCheckoutItems(null);
          if (activeTab === 'sell') setActiveTab('buy');
        }}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        searchOpen={searchOpen}
        onToggleSearch={() => setSearchOpen((prev) => !prev)}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (checkoutItems) setCheckoutItems(null);
          if (activeTab === 'sell') setActiveTab('buy');
        }}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {checkoutItems ? (
        <PaymentView
          items={checkoutItems}
          user={user}
          onBack={() => setCheckoutItems(null)}
          onRemoveItem={handleRemoveCheckoutItem}
          onOrderComplete={handleOrderComplete}
        />
      ) : activeTab === 'sell' ? (
        <SellCarView
          user={user}
          onBack={() => {
            setActiveTab('buy');
            fetchCars();
          }}
          onCarListed={handleCarListed}
        />
      ) : activeTab === 'explore' ? (
        <ExploreNewCarView
          cars={cars}
          onSelectCar={(c) => setSelectedCar(c)}
          onBuy={handleBuySingle}
          onAddMore={handleAddMore}
        />
      ) : (
        <main className="catalog-main">
          <div className="catalog-toolbar">
            <h1 className="catalog-title">
              {selectedBrand === 'All' ? 'All Hypercars & Luxury Fleet' : `${selectedBrand} Collection`}
            </h1>
            <span className="catalog-count">
              {loadingCars ? 'Updating...' : `${cars.length} vehicle${cars.length === 1 ? '' : 's'} available`}
            </span>
          </div>

          {carsError && <div className="alert-banner alert-error">{carsError}</div>}

          {!loadingCars && cars.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '56px 16px',
                background: 'var(--bg-secondary)',
                borderRadius: 16,
                border: '1px solid var(--border-subtle)'
              }}
            >
              <h3 style={{ margin: '0 0 8px 0' }}>No matching vehicles found</h3>
              <p style={{ margin: '0 0 16px 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Try another brand, model name, or max price such as 700000$.
              </p>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setSelectedBrand('All');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="car-grid">
              {cars.map((car) => (
                <CarCard key={car.id} car={car} onSelect={(c) => setSelectedCar(c)} />
              ))}
            </div>
          )}
        </main>
      )}

      {!checkoutItems && activeTab !== 'sell' && (
        <MiniCartDock
          items={trayItems}
          onRemove={handleRemoveFromTray}
          onBuyAll={handleBuyTray}
        />
      )}

      <CarDetailModal
        car={selectedCar}
        onClose={() => setSelectedCar(null)}
        onBuy={handleBuySingle}
        onAddMore={handleAddMore}
      />

      <SettingsDrawer
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        user={user}
        onLogout={handleLogout}
        activeTheme={theme}
        onApplyTheme={(newTheme) => setTheme(newTheme)}
      />
    </div>
  );
}
