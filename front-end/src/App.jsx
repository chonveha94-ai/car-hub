import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { X, FileText } from 'lucide-react';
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
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CustomBackgroundLayer } from './components/CustomBackgroundLayer';
import {
  loadCustomBackground,
  saveCustomBackground,
  clearCustomBackground
} from './utils/backgroundStorage';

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
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [theme, setTheme] = useState(() => localStorage.getItem('carhub_theme') || 'dark');
  const [customBg, setCustomBg] = useState(null); // { url, mediaType, fileName, size }
  const activeBgUrlRef = useRef(null);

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
  const [checkoutItems, setCheckoutItems] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [infoPages, setInfoPages] = useState([]);
  const [activeInfoPage, setActiveInfoPage] = useState(null);

  // Sync theme attribute on documentElement
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('carhub_theme', theme);
  }, [theme]);

  // Sync custom background attribute for translucent glass readability
  useEffect(() => {
    document.documentElement.setAttribute('data-has-custom-bg', customBg?.url ? 'true' : 'false');
  }, [customBg]);

  // Restore saved custom image/video background from IndexedDB on mount
  useEffect(() => {
    let mounted = true;
    loadCustomBackground().then((loaded) => {
      if (!mounted) {
        if (loaded?.url) URL.revokeObjectURL(loaded.url);
        return;
      }
      if (loaded?.url) {
        activeBgUrlRef.current = loaded.url;
        setCustomBg(loaded);
      }
    });
    return () => {
      mounted = false;
      if (activeBgUrlRef.current) {
        URL.revokeObjectURL(activeBgUrlRef.current);
        activeBgUrlRef.current = null;
      }
    };
  }, []);

  async function handleApplyAppearance({ theme: nextTheme, bgAction, file }) {
    if (nextTheme) {
      setTheme(nextTheme);
    }

    if (bgAction === 'reset') {
      await clearCustomBackground();
      if (activeBgUrlRef.current) {
        URL.revokeObjectURL(activeBgUrlRef.current);
        activeBgUrlRef.current = null;
      }
      setCustomBg(null);
      return { ok: true };
    }

    if (bgAction === 'custom' && file) {
      const saveResult = await saveCustomBackground(file);
      const nextUrl = URL.createObjectURL(file);
      if (activeBgUrlRef.current) {
        URL.revokeObjectURL(activeBgUrlRef.current);
      }
      activeBgUrlRef.current = nextUrl;
      setCustomBg({
        url: nextUrl,
        mediaType: saveResult.mediaType,
        fileName: saveResult.fileName,
        size: saveResult.size
      });
      return saveResult;
    }

    return { ok: true };
  }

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

  // Load brands & published CMS info pages once authenticated
  useEffect(() => {
    if (!user) return;
    api
      .getBrands()
      .then((res) => {
        if (Array.isArray(res.brands) && res.brands.length > 0) {
          setBrands(res.brands);
        }
      })
      .catch(() => setBrands(FALLBACK_BRANDS));

    api
      .getPages()
      .then((res) => setInfoPages(res.pages || []))
      .catch(() => setInfoPages([]));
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

  function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
    if (loggedInUser?.role === 'admin') {
      navigate('/admin', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  }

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
    navigate('/', { replace: true });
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
      <>
        <CustomBackgroundLayer background={customBg} />
        <div className="auth-page">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Loading CAR-HUB...
          </div>
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <CustomBackgroundLayer background={customBg} />
        <AuthScreen onLoginSuccess={handleLoginSuccess} theme={theme} />
      </>
    );
  }

  const storefrontView = (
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
        isAdmin={user.role === 'admin'}
        onOpenAdmin={() => navigate('/admin')}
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

      {/* Storefront Footer displaying published CMS Info Pages */}
      {infoPages.length > 0 && !checkoutItems && (
        <footer className="storefront-footer">
          <div className="storefront-footer-inner">
            <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              © {new Date().getFullYear()} CAR-HUB Apex Automotive
            </span>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              {infoPages.map((pg) => (
                <button
                  key={pg._id || pg.slug}
                  type="button"
                  className="btn-link"
                  style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}
                  onClick={() => setActiveInfoPage(pg)}
                >
                  {pg.title}
                </button>
              ))}
            </div>
          </div>
        </footer>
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
        activeBg={customBg}
        onApplyAppearance={handleApplyAppearance}
        onOpenAdmin={() => navigate('/admin')}
      />

      {/* Info Page Modal */}
      {activeInfoPage && (
        <div className="modal-overlay" onClick={() => setActiveInfoPage(null)}>
          <div className="modal-card" style={{ maxWidth: 620, padding: 26 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileText size={20} color="var(--gold)" />
                <div>
                  <h2 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: '1.4rem' }}>
                    {activeInfoPage.title}
                  </h2>
                  {activeInfoPage.subtitle && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--gold)', fontWeight: 600, marginTop: 3 }}>
                      {activeInfoPage.subtitle}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="action-icon-btn"
                style={{ padding: '0 8px', height: 34 }}
                onClick={() => setActiveInfoPage(null)}
              >
                <X size={17} />
              </button>
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {activeInfoPage.content}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <CustomBackgroundLayer background={customBg} />
      <Routes>
        <Route
          path="/admin/*"
          element={
            user.role === 'admin' ? (
              <AdminDashboard
                user={user}
                theme={theme}
                onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                onViewStorefront={() => {
                  fetchCars();
                  api.getPages().then((res) => setInfoPages(res.pages || [])).catch(() => {});
                  navigate('/');
                }}
                onLogout={handleLogout}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={storefrontView} />
      </Routes>
    </>
  );
}
