function render() {
  const catBar = document.getElementById('categoryBar');
  const list = document.getElementById('categoryList');
  const totalEl = document.getElementById('totalEndpoints');
  const catTotalEl = document.getElementById('totalCategories');
  if (totalEl) totalEl.textContent = ENDPOINTS.length;
  if (catTotalEl) catTotalEl.textContent = CATEGORIES.filter(c => c.id !== 'All').length;

  catBar.innerHTML = CATEGORIES.map(cat => {
    const count = cat.id === 'All' ? ENDPOINTS.length : ENDPOINTS.filter(e => e.category === cat.id).length;
    return `
      <button class="cat-pill ${state.activeCat === cat.id ? 'active' : ''}" onclick="window.__setCat('${cat.id}')">
        ${ICONS[cat.icon] || ICONS.grid}
        <span>${cat.name}</span>
        <span class="cat-count">${count}</span>
      </button>`;
  }).join('');

  const filtered = ENDPOINTS.filter(ep => {
    const matchCat = state.activeCat === 'All' || ep.category === state.activeCat;
    const q = state.query.toLowerCase();
    const matchQ = !q || ep.name.toLowerCase().includes(q) || ep.path.toLowerCase().includes(q) || ep.description.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const catsToShow = CATEGORIES.filter(c => c.id !== 'All' && (state.activeCat === 'All' || state.activeCat === c.id));

  list.innerHTML = catsToShow.map(cat => {
    const eps = filtered.filter(e => e.category === cat.id);
    const isOpen = state.openCats.has(cat.id);
    return `
      <div class="cat-group ${isOpen ? 'open' : ''}" style="--accent:${cat.color};--accent-soft:${cat.soft};">
        <button class="cat-group-head" onclick="window.__toggleCat('${cat.id}')">
          <span class="cat-accent-bar"></span>
          <span class="cat-head-left">
            <span class="cat-icon-box">${ICONS[cat.icon]}</span>
            <span>
              <span class="cat-title">${cat.name}</span>
              <span class="cat-sub">${eps.length} endpoint</span>
            </span>
          </span>
          <span class="cat-head-right">
            <span class="cat-count-pill">${eps.length}</span>
            <span class="chev-btn">${ICONS.chevron}</span>
          </span>
        </button>
        <div class="cat-group-body">
          ${eps.length
            ? eps.map(ep => renderEndpointCard(ep)).join('')
            : `<div style="color:var(--muted);font-size:.84rem;padding:14px 0 4px;">Belum ada endpoint di kategori ini. Tambahkan di <code>public/assets/js/data.js</code>.</div>`}
        </div>
      </div>`;
  }).join('');
}
