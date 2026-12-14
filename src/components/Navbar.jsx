import React from 'react';
import {
  TerminalIcon,
  HomeIcon,
  LayersIcon,
  ActivityIcon,
  ShieldCheckIcon
} from './Icons.jsx';

export default function Navbar({ route, navigate, onPingLive }) {
  const isEndpoints = route === '/endpoints';

  const handleLink = (e, to) => {
    e.preventDefault();
    navigate(to);
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <a href="/" className="brand" onClick={(e) => handleLink(e, '/')}>
          <span className="brand-icon">
            <TerminalIcon size={18} />
          </span>
          <span className="brand-text">
            <strong>SnyderAPI</strong>
            <small>Docs &amp; Playground</small>
          </span>
          <span className="badge-ver">v2.0</span>
        </a>

        <nav className="nav-pill">
          <a
            href="/"
            className={!isEndpoints ? 'active' : ''}
            onClick={(e) => handleLink(e, '/')}
          >
            <HomeIcon size={15} />
            Home
          </a>
          <a
            href="/endpoints"
            className={isEndpoints ? 'active' : ''}
            onClick={(e) => handleLink(e, '/endpoints')}
          >
            <LayersIcon size={15} />
            Endpoints
          </a>
        </nav>

        <div className="nav-actions">
          {isEndpoints ? (
            <a href="/" className="btn-primary" onClick={(e) => handleLink(e, '/')}>
              Home
            </a>
          ) : (
            <>
              <button type="button" className="btn-primary" onClick={onPingLive}>
                <ActivityIcon size={14} />
                Live Status
              </button>
              <a href="#faq" className="icon-btn" title="Security &amp; Status">
                <ShieldCheckIcon size={16} />
              </a>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
