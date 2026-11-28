import React, { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { CartProvider } from './context/CartContext.tsx';
import { fetchMenu, fetchPublicConfig } from './lib/api.ts';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { MenuPage } from './pages/MenuPage.tsx';
import { OrderPage } from './pages/OrderPage.tsx';
import { AppPage, HotelLocation, MenuItem } from './types/index.ts';

const DEFAULT_LOCATION: HotelLocation = {
  id: 0,
  settingKey: 'primary_location',
  addressText: 'Address pending confirmation — configurable hospitality district pin',
  landmark: 'Athira Hotel Flagship Dining Room',
  lat: 13.0827,
  lng: 80.2707,
  isConfigured: false,
};

function AthiraHotelShell() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [location, setLocation] = useState<HotelLocation>(DEFAULT_LOCATION);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    let active = true;

    fetchMenu()
      .then((res) => {
        if (!active) return;
        setMenuItems(res.items);
        setMenuError(null);
      })
      .catch((err: any) => {
        if (!active) return;
        setMenuError(err.message || 'Unable to load menu items.');
      })
      .finally(() => {
        if (active) setMenuLoading(false);
      });

    fetchPublicConfig()
      .then((cfg) => {
        if (!active) return;
        if (cfg.location) {
          setLocation(cfg.location);
        }
      })
      .catch(() => {
        // Keep graceful default location if config fails
      });

    return () => {
      active = false;
    };
  }, []);

  const handleNavigate = useCallback((page: AppPage) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF2] text-[#49352F]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            menuItems={menuItems}
            menuLoading={menuLoading}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'menu' && (
          <MenuPage
            menuItems={menuItems}
            menuLoading={menuLoading}
            menuError={menuError}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'order' && (
          <OrderPage menuItems={menuItems} onNavigate={handleNavigate} />
        )}
        {currentPage === 'about' && (
          <AboutPage onNavigate={handleNavigate} />
        )}
        {currentPage === 'contact' && (
          <ContactPage
            location={location}
            onLocationUpdated={(next) => setLocation(next)}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AthiraHotelShell />
      </CartProvider>
    </AuthProvider>
  );
}
