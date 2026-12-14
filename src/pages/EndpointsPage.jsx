import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CATEGORIES, ENDPOINTS } from '../data/endpoints.js';
import EndpointCard from '../components/EndpointCard.jsx';
import {
  SearchIcon,
  CloseIcon,
  ChevronDownIcon,
  CategoryIcon
} from '../components/Icons.jsx';

export default function EndpointsPage({ initialCat = 'Tools', onToast }) {
  const [activeCat, setActiveCat] = useState(() =>
    CATEGORIES.some((c) => c.id === initialCat) ? initialCat : 'Tools'
  );
  const [query, setQuery] = useState('');
  const [openCats, setOpenCats] = useState(() => {
    return new Set(['Tools']);
  });
  const [openEps, setOpenEps] = useState(() => {
    const preferredCategory = initialCat === 'All' ? 'Tools' : initialCat;
    const firstEndpoint = ENDPOINTS.find((endpoint) => endpoint.category === preferredCategory) || ENDPOINTS[0];
    return firstEndpoint ? new Set([firstEndpoint.id]) : new Set();
  });
  const searchRef = useRef(null);

  useEffect(() => {
    if (initialCat && CATEGORIES.some((c) => c.id === initialCat)) {
      setActiveCat(initialCat);
      const preferredCategory = initialCat === 'All' ? 'Tools' : initialCat;
      const firstEndpoint = ENDPOINTS.find((endpoint) => endpoint.category === preferredCategory) || ENDPOINTS[0];
      if (firstEndpoint) setOpenEps(new Set([firstEndpoint.id]));
    }
  }, [initialCat]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement !== searchRef.current) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchRef.current && query) {
        setQuery('');
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [query]);

  const totalCategories = useMemo(
    () => CATEGORIES.filter((c) => c.id !== 'All').length,
    []
  );

  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return ENDPOINTS.filter((ep) => {
      const matchCat = activeCat === 'All' || ep.category === activeCat;
      const matchQ =
        !q ||
        ep.name.toLowerCase().includes(q) ||
        ep.path.toLowerCase().includes(q) ||
        ep.description.toLowerCase().includes(q) ||
        ep.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [activeCat, q]);

  const selectCategory = (catId) => {
    setActiveCat(catId);
    const preferredCategory = catId === 'All' ? 'Tools' : catId;
    const firstEndpoint = ENDPOINTS.find((endpoint) => endpoint.category === preferredCategory) || ENDPOINTS[0];
    if (firstEndpoint) setOpenEps(new Set([firstEndpoint.id]));
    if (catId === 'All') setOpenCats(new Set(['Tools']));
    const url = new URL(window.location.href);
    if (catId === 'All') url.searchParams.delete('cat');
    else url.searchParams.set('cat', catId);
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  };

  const toggleCat = (catId) => {
    setOpenCats((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  const toggleEp = (epId) => {
    setOpenEps((prev) => {
      const next = new Set(prev);
      if (next.has(epId)) next.delete(epId);
      else next.add(epId);
      return next;
    });
  };

  const expandAllCats = () => {
    const allIds = CATEGORIES.filter((c) => c.id !== 'All').map((c) => c.id);
    setOpenCats(new Set(allIds));
  };

  const collapseAllCats = () => {
    setOpenCats(new Set());
  };

  const clearSearch = () => {
    setQuery('');
    searchRef.current?.focus();
  };

  const activeCatObj = CATEGORIES.find((c) => c.id === activeCat);
  const catsToShow = CATEGORIES.filter((c) => {
    if (c.id === 'All') return false;
    if (!q) return true;
    return filtered.some((e) => e.category === c.id);
  });

  const allExpanded =
    catsToShow.length > 0 && catsToShow.every((c) => openCats.has(c.id));

  return (
    <main className="container">
      <section className="catalog-header">
        <div className="catalog-top-row">
          <div>
            <span className="eyebrow eyebrow-dash">ENDPOINT CATALOG</span>
            <h1>Jelajahi &amp; Uji API</h1>
            <p className="catalog-sub">
              <strong>{ENDPOINTS.length}</strong> endpoint aktif di{' '}
              <strong>{totalCategories}</strong> kategori. Pilih endpoint, isi parameter,
              lalu eksekusi langsung dari browser.
            </p>
          </div>

          {activeCat === 'All' && !q && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={allExpanded ? collapseAllCats : expandAllCats}
            >
              {allExpanded ? 'Tutup Semua' : 'Buka Semua'}
            </button>
          )}
        </div>

        <div className="search-wrap">
          <SearchIcon size={17} />
          <input
            ref={searchRef}
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, path (/api/...), atau deskripsi endpoint..."
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              aria-label="Hapus pencarian"
              onClick={clearSearch}
            >
              <CloseIcon size={14} />
            </button>
          )}
          <span className="search-kbd">/</span>
        </div>

        <div className="cat-pills">
          {CATEGORIES.map((cat) => {
            const count =
              cat.id === 'All'
                ? ENDPOINTS.length
                : ENDPOINTS.filter((e) => e.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                className={`cat-pill ${activeCat === cat.id ? 'active' : ''}`}
                onClick={() => selectCategory(cat.id)}
                aria-pressed={activeCat === cat.id}
              >
                <CategoryIcon name={cat.icon} size={15} />
                <span>{cat.name}</span>
                <span className="cat-count">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section style={{ paddingBottom: '56px' }}>
        {activeCat !== 'All' ? (
          filtered.length > 0 ? (
            <div className="ep-direct-list">
              {filtered.map((ep) => (
                <EndpointCard
                  key={ep.id}
                  ep={ep}
                  isOpen={openEps.has(ep.id)}
                  onToggle={() => toggleEp(ep.id)}
                  onToast={onToast}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>
                {q ? (
                  <>
                    Tidak ada endpoint di kategori{' '}
                    <strong>{activeCatObj?.name || activeCat}</strong> yang cocok dengan "
                    <code>{query}</code>".
                  </>
                ) : (
                  <>
                    Belum ada endpoint yang tersedia di kategori ini.
                  </>
                )}
              </p>
              {q && (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ marginTop: '10px' }}
                  onClick={clearSearch}
                >
                  Reset pencarian
                </button>
              )}
            </div>
          )
        ) : catsToShow.length > 0 ? (
          catsToShow.map((cat) => {
            const eps = filtered.filter((e) => e.category === cat.id);
            const isOpen = q ? true : openCats.has(cat.id);
            return (
              <div
                key={cat.id}
                className={`cat-group ${isOpen ? 'open' : ''}`}
                style={{ '--accent': cat.color, '--accent-soft': cat.soft }}
              >
                <button
                  type="button"
                  className="cat-group-head"
                  onClick={() => toggleCat(cat.id)}
                  aria-expanded={isOpen}
                >
                  <span className="cat-accent-bar"></span>
                  <span className="cat-head-left">
                    <span className="cat-icon-box">
                      <CategoryIcon name={cat.icon} size={18} />
                    </span>
                    <span>
                      <span className="cat-title">{cat.name}</span>
                      <span className="cat-sub">{eps.length} endpoint tersedia</span>
                    </span>
                  </span>
                  <span className="cat-head-right">
                    <span className="cat-count-pill">{eps.length}</span>
                    <span className="chev-btn">
                      <ChevronDownIcon size={15} />
                    </span>
                  </span>
                </button>

                {isOpen && (
                  <div className="cat-group-body">
                    {eps.length > 0 ? (
                      eps.map((ep) => (
                        <EndpointCard
                          key={ep.id}
                          ep={ep}
                          isOpen={openEps.has(ep.id)}
                          onToggle={() => toggleEp(ep.id)}
                          onToast={onToast}
                        />
                      ))
                    ) : (
                      <div className="empty-cat">
                        Belum ada endpoint yang tersedia di kategori ini.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="empty-state">
            <p>
              Tidak ada endpoint yang cocok dengan "<code>{query}</code>".
            </p>
            <button
              type="button"
              className="btn-secondary"
              style={{ marginTop: '10px' }}
              onClick={clearSearch}
            >
              Reset pencarian
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
