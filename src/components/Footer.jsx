import React from 'react';
import { TerminalIcon, WhatsAppIcon } from './Icons.jsx';
import { SITE_CONFIG } from '../config/site.js';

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
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              fontSize: '.82rem',
              color: 'var(--muted)'
            }}
          >
            <span>© 2026 SnyderAPI · api.adamsnyder.my.id</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <a
                href={SITE_CONFIG.whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#4ade80', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}
              >
                <WhatsAppIcon size={14} />
                {SITE_CONFIG.whatsappChannelLabel}
              </a>
              <a href="/" style={{ color: '#fff' }} onClick={(e) => handleNav(e, '/')}>
                Kembali ke Home
              </a>
            </div>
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
                Free REST API layer for AI chat, media downloads, converters,
                and widgets — all reachable with a simple HTTP request. No API keys.
              </p>
            </div>
            <div>
              <h4>NAVIGASI</h4>
              <ul>
                <li>
                  <a href="/" onClick={(e) => handleNav(e, '/')}>
                    Home
                  </a>
                </li>
                <li>
                  <a href="/endpoints" onClick={(e) => handleNav(e, '/endpoints')}>
                    Endpoints
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.whatsappChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-wa-link"
                  >
                    <WhatsAppIcon size={14} />
                    <span>{SITE_CONFIG.whatsappChannelLabel}</span>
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
