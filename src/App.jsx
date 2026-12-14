import React, { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Toast from './components/Toast.jsx';
import HomePage from './pages/HomePage.jsx';
import EndpointsPage from './pages/EndpointsPage.jsx';

function parseLocation() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  return {
    route: pathname === '/endpoints' ? '/endpoints' : '/',
    cat: params.get('cat') || 'All'
  };
}

export default function App() {
  const [loc, setLoc] = useState(parseLocation);
  const [toast, setToast] = useState({ message: '', visible: false });
  const [liveStatus, setLiveStatus] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message) => {
    setToast({ message, visible: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2400);
  }, []);

  const navigate = useCallback((to) => {
    const url = new URL(to, window.location.origin);
    window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
    setLoc(parseLocation());
    if (!url.hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setLoc(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const pingLive = useCallback(async () => {
    const start = performance.now();
    try {
      const res = await fetch('/api/status', {
        headers: { Accept: 'application/json' }
      });
      const rawText = await res.text();
      const ms = Math.round(performance.now() - start);
      let data;
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`Response bukan JSON (HTTP ${res.status})`);
      }
      setLiveStatus({ data, ms });
      showToast(`Live /api/status: ${res.status} OK (${ms}ms)`);
    } catch (e) {
      showToast('Gagal fetch /api/status: ' + e.message);
    }
  }, [showToast]);

  const isEndpoints = loc.route === '/endpoints';

  return (
    <>
      <Navbar
        route={loc.route}
        navigate={navigate}
        onPingLive={pingLive}
        liveStatus={liveStatus}
      />

      {isEndpoints ? (
        <EndpointsPage initialCat={loc.cat} onToast={showToast} />
      ) : (
        <HomePage
          navigate={navigate}
          onToast={showToast}
          liveStatus={liveStatus}
          onPingLive={pingLive}
        />
      )}

      <Footer navigate={navigate} compact={isEndpoints} />
      <Toast message={toast.message} visible={toast.visible} />
    </>
  );
}
