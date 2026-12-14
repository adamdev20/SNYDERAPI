import { CATEGORIES, ENDPOINTS } from './data.js';
import { showToast } from './app.js';

let activeCat = 'All';
let searchQuery = '';
let selectedEp = ENDPOINTS[0];

function init() {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('cat')) activeCat = urlParams.get('cat');

  renderCategories();
  renderEndpoints();
  openPlayground(selectedEp.id);

  const input = document.getElementById('searchInput');
  input?.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderEndpoints();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      input?.focus();
    }
  });
}

function renderCategories() {
  const wrap = document.getElementById('categoryBar');
  if (!wrap) return;
  wrap.innerHTML = CATEGORIES.map(cat => {
    const count = cat.id === 'All' ? ENDPOINTS.length : ENDPOINTS.filter(e => e.category === cat.id).length;
    return `<button class="cat-pill ${activeCat === cat.id ? 'active' : ''}" onclick="window.setCat('${cat.id}')">
      <span>${cat.icon} ${cat.name}</span>
      <span class="cat-count">${count}</span>
    </button>`;
  }).join('');
}

function renderEndpoints() {
  const list = document.getElementById('endpointList');
  if (!list) return;
  const filtered = ENDPOINTS.filter(ep => {
    const matchCat = activeCat === 'All' || ep.category === activeCat;
    const matchText = ep.name.toLowerCase().includes(searchQuery) ||
                      ep.path.toLowerCase().includes(searchQuery) ||
                      ep.description.toLowerCase().includes(searchQuery);
    return matchCat && matchText;
  });

  if (!filtered.length) {
    list.innerHTML = `<div class="card" style="text-align:center;padding:40px;">Tidak ada endpoint yang cocok dengan pencarian.</div>`;
    return;
  }

  list.innerHTML = filtered.map(ep => `
    <div class="ep-card ${selectedEp?.id === ep.id ? 'selected' : ''}" onclick="window.openPlayground('${ep.id}')">
      <div class="ep-top">
        <div class="ep-badges">
          <span class="method-tag">${ep.method}</span>
          <span class="cat-tag">${ep.category}</span>
        </div>
        <span class="ep-try">Coba di Playground →</span>
      </div>
      <h3>${ep.name}</h3>
      <code class="ep-path">${ep.path}</code>
      <p class="ep-desc">${ep.description}</p>
    </div>
  `).join('');
}

window.setCat = (cat) => {
  activeCat = cat;
  renderCategories();
  renderEndpoints();
};

window.openPlayground = (id) => {
  selectedEp = ENDPOINTS.find(e => e.id === id) || ENDPOINTS[0];
  renderEndpoints();
  const pg = document.getElementById('playgroundPanel');
  if (!pg) return;
  pg.innerHTML = `
    <div class="pg-head">
      <div>
        <span class="method-tag">${selectedEp.method}</span>
        <strong style="margin-left:8px;font-size:1.1rem;">${selectedEp.name}</strong>
        <code style="display:block;color:#f87171;font-size:.82rem;margin-top:4px;">https://api.adamsnyder.my.id${selectedEp.path}</code>
      </div>
      <span class="status-200">● READY</span>
    </div>
    <div class="pg-params">
      ${selectedEp.params.length ? selectedEp.params.map(p => `
        <label class="param-field">
          <span>${p.name}</span>
          <input type="text" id="pg_${p.name}" value="${p.defaultValue || ''}" placeholder="${p.placeholder}" />
        </label>
      `).join('') : '<div style="color:#9ca3af;font-size:.85rem;">Endpoint ini tidak membutuhkan parameter.</div>'}
    </div>
    <div class="pg-actions">
      <button class="btn-primary" onclick="window.runPlayground()">⚡ Execute Live Request</button>
      <button class="btn-secondary" onclick="window.copyPlaygroundCode()">❐ Copy Code</button>
    </div>
    <div class="pg-grid">
      <div>
        <div class="pg-label">REQUEST SNIPPET (fetch.js)</div>
        <pre id="pgCode" class="pg-pre"></pre>
      </div>
      <div>
        <div class="pg-label">LIVE RESPONSE <span id="pgLatency" class="lat-badge"></span></div>
        <pre id="pgResponse" class="pg-pre">// Klik Execute Live Request...</pre>
      </div>
    </div>
  `;
  updateCodeSnippet();
};

function buildQueryString() {
  const params = new URLSearchParams();
  selectedEp.params.forEach(p => {
    const el = document.getElementById('pg_' + p.name);
    if (el && el.value) params.append(p.name, el.value);
  });
  const qs = params.toString();
  return qs ? '?' + qs : '';
}

function updateCodeSnippet() {
  const codeEl = document.getElementById('pgCode');
  if (!codeEl) return;
  const fullUrl = `https://api.adamsnyder.my.id${selectedEp.path}${buildQueryString()}`;
  codeEl.textContent = `const res = await fetch("${fullUrl}");\nconst data = await res.json();\nconsole.log(data);`;
}

window.runPlayground = async () => {
  updateCodeSnippet();
  const respEl = document.getElementById('pgResponse');
  const latEl = document.getElementById('pgLatency');
  if (!respEl) return;
  respEl.textContent = '⏳ Sending request...';
  latEl.textContent = '';
  const start = performance.now();
  try {
    const res = await fetch(selectedEp.path + buildQueryString());
    const data = await res.json();
    const ms = Math.round(performance.now() - start);
    latEl.textContent = `${res.status} OK · ${ms}ms`;
    respEl.textContent = JSON.stringify(data, null, 2);
    showToast(`✅ ${selectedEp.name} sukses (${ms}ms)`);
  } catch (err) {
    respEl.textContent = JSON.stringify({
      status: false,
      error: err.message,
      note: "Jika dibuka via file:// lokal, jalankan lewat server/Vercel agar /api aktif."
    }, null, 2);
  }
};

window.copyPlaygroundCode = () => {
  updateCodeSnippet();
  const txt = document.getElementById('pgCode')?.textContent || '';
  navigator.clipboard?.writeText(txt);
  showToast('✅ Kode request disalin!');
};

init();