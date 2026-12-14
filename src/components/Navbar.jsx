import React from 'react';
import {
  TerminalIcon,
  HomeIcon,
  LayersIcon
} from './Icons.jsx';

export default function Navbar({ route, navigate, onPingLive, liveStatus, checkingStatus = false }) {
  const isEndpoints = route === '/endpoints';

  const handleLink = (e, to) => {
    e.preventDefault();
    navigate(to);
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <div className="nav-top-row">
          <a href="/" className="brand" onClick={(e) => handleLink(e, '/')}>
            <span className="brand-icon">
              <TerminalIcon size={17} />
            </span>
            <span className="brand-text">
              <strong>SnyderAPI</strong>
              <small>api.adamsnyder.my.id</small>
            </span>
            <span className="badge-ver">v2.0</span>
          </a>

          <div className="nav-actions">
            <button
              type="button"
              className="btn-status-pill"
              onClick={onPingLive}
              disabled={checkingStatus}
              title="Cek status live /api/status"
              aria-label="Periksa status API"
            >
              <span className={`dot ${liveStatus ? (liveStatus.ok ? 'dot-ok' : 'dot-error') : 'dot-idle'} ${checkingStatus ? 'dot-checking' : ''}`}></span>
              <span className="status-label" aria-live="polite">
                {checkingStatus ? 'Checking…' : liveStatus ? (liveStatus.ok ? `${liveStatus.ms}ms` : 'API Offline') : 'Ping API'}
              </span>
            </button>
          </div>
        </div>

        <nav className="nav-pill" aria-label="Main navigation">
          <a
            href="/"
            className={!isEndpoints ? 'active' : ''}
            onClick={(e) => handleLink(e, '/')}
          >
            <HomeIcon size={14} />
            <span>Home</span>
          </a>
          <a
            href="/endpoints"
            className={isEndpoints ? 'active' : ''}
            onClick={(e) => handleLink(e, '/endpoints')}
          >
            <LayersIcon size={14} />
            <span>Endpoints</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
