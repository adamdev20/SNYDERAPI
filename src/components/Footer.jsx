import React from 'react';
import { TerminalIcon } from './Icons.jsx';

export default function Footer({ navigate, compact = false }) {
  const handleNav = (e, to) => {
    e.preventDefault();
    navigate(to);
  };

  return (
    <>
      {compact ? (
        <footer className="footer">
          <div
            className="container"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              fontSize: '.82rem',
              color: 'var(--muted)'
            }}
          >
            <span>© 2026 SnyderAPI · api.adamsnyder.my.id</span>
            <a href="/" style={{ color: '#fff' }} onClick={(e) => handleNav(e, '/')}>
              Kembali ke Home
            </a>
          </div>
        </footer>
      ) : (
        <footer className="footer">
          <div className="container footer-grid">
            <div>
              <div className="brand">
                <span className="brand-icon">
                  <TerminalIcon size={18} />
                </span>
                <strong>SnyderAPI</strong>
              </div>
              <p className="footer-desc">
                Free public REST API for All In One Media Downloader, AI chat,
                developer utilities, and widgets — no API keys required.
              </p>
            </div>
            <div>
              <h4>NAVIGASI</h4>
              <ul>
                <li>
                  <a href="/endpoints" onClick={(e) => handleNav(e, '/endpoints')}>
                    Endpoint Catalog
                  </a>
                </li>
                <li>
                  <a
                    href="/endpoints?cat=Downloader"
                    onClick={(e) => handleNav(e, '/endpoints?cat=Downloader')}
                  >
                    All In One Downloader
                  </a>
                </li>
                <li>
                  <a href="/" onClick={(e) => handleNav(e, '/')}>
                    Home
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4>STATUS</h4>
              <div className="status-line">
                <span className="dot"></span> Operational · 200 OK
              </div>
              <small className="copy">© 2026 SnyderAPI · api.adamsnyder.my.id</small>
            </div>
          </div>
        </footer>
      )}

      <a href="#" className="scroll-top" aria-label="Scroll to top">
        ↑
      </a>
    </>
  );
}
