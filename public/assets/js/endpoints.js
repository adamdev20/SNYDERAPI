import { CATEGORIES, ENDPOINTS } from './data.js';

const ICONS = {
  grid: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
  bot: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/></svg>`,
  wrench: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  download: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  sparkles: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/></svg>`,
  palette: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.5-.7 1.5-1.5 0-.4-.1-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.8.7-1.5 1.5-1.5H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.8-10-8.8z"/></svg>`,
  shuffle: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`,
  chevron: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>`,
  play: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  copy: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>`
};

const state = {
  activeCat: 'All',
  query: '',
  openCats: new Set(['Tools']),
  openEps: new Set(['status-health']),
  codeLang: {}
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toast(msg) {
  let t = document.getElementById('snyd-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'snyd-toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.__tToast);
  window.__tToast = setTimeout(() => { t.classList.remove('show'); }, 2200);
}

function buildUrl(ep) {
  const params = new URLSearchParams();
  ep.params.forEach(p => {
    const input = document.getElementById(`inp_${ep.id}_${p.name}`);
    const val = input ? input.value : (p.defaultValue || '');
    if (val !== '') params.append(p.name, val);
  });
  const qs = params.toString();
  const origin = window.location.origin.includes('localhost') || window.location.origin.includes('127.') || window.location.protocol === 'file:'
    ? 'https://api.adamsnyder.my.id'
    : window.location.origin;
  return `${origin}${ep.path}${qs ? '?' + qs : ''}`;
}

function buildSnippet(ep, lang, fullUrl) {
  const localPath = `${ep.path}${fullUrl.includes('?') ? '?' + fullUrl.split('?')[1] : ''}`;
  if (lang === 'curl') return `curl -X GET "${fullUrl}" \\
  -H "Accept: application/json"`;
  if (lang === 'php') return `<?php\n$res = file_get_contents("${fullUrl}");\necho $res;`;
  return `const res = await fetch("${localPath}");\nconst data = await res.json();\nconsole.log(data);`;
}

function render() {
  const catBar = document.getElementById('categoryBar');
  const list = document.getElementById('categoryList');
  const totalEl = document.getElementById('totalEndpoints');
  const catTotalEl = document.getElementById('totalCategories');
  const clearBtn = document.getElementById('searchClear');

  if (totalEl) totalEl.textContent = ENDPOINTS.length;
  if (catTotalEl) catTotalEl.textContent = CATEGORIES.filter(c => c.id !== 'All').length;
  if (clearBtn) clearBtn.style.display = state.query ? 'inline-grid' : 'none';

  catBar.innerHTML = CATEGORIES.map(cat => {
    const count = cat.id === 'All' ? ENDPOINTS.length : ENDPOINTS.filter(e => e.category === cat.id).length;
    return `
      <button class="cat-pill ${state.activeCat === cat.id ? 'active' : ''}" onclick="window.__setCat('${cat.id}')">
        ${ICONS[cat.icon] || ICONS.grid}
        <span>${cat.name}</span>
        <span class="cat-count">${count}</span>
      </button>`;
  }).join('');

  const q = state.query.toLowerCase();
  const filtered = ENDPOINTS.filter(ep => {
    const matchCat = state.activeCat === 'All' || ep.category === state.activeCat;
    const matchQ = !q ||
      ep.name.toLowerCase().includes(q) ||
      ep.path.toLowerCase().includes(q) ||
      ep.description.toLowerCase().includes(q) ||
      ep.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  // Jika memilih kategori spesifik (bukan 'All'), tampilkan langsung daftar endpoint tanpa header kategori berulang
  if (state.activeCat !== 'All') {
    const activeCatObj = CATEGORIES.find(c => c.id === state.activeCat);
    if (!filtered.length) {
      list.innerHTML = `
        <div class="empty-state">
          <p>${q
            ? `Tidak ada endpoint di kategori <strong>${escapeHtml(activeCatObj?.name || state.activeCat)}</strong> yang cocok dengan "<code>${escapeHtml(state.query)}</code>".`
            : 'Belum ada endpoint di kategori ini. Tambahkan di <code>public/assets/js/data.js</code>.'}</p>
          ${q ? `<button class="btn-secondary" style="margin-top:10px;" onclick="window.__clearSearch()">Reset pencarian</button>` : ''}
        </div>`;
      return;
    }

    list.innerHTML = `<div class="ep-direct-list">${filtered.map(ep => renderEndpointCard(ep)).join('')}</div>`;
    return;
  }

  // Jika tab 'Semua' aktif, kelompokkan per kategori dalam accordion
  const catsToShow = CATEGORIES.filter(c => {
    if (c.id === 'All') return false;
    if (!q) return true;
    return filtered.some(e => e.category === c.id);
  });

  if (!catsToShow.length) {
    list.innerHTML = `
      <div class="empty-state">
        <p>Tidak ada endpoint yang cocok dengan "<code>${escapeHtml(state.query)}</code>".</p>
        <button class="btn-secondary" style="margin-top:10px;" onclick="window.__clearSearch()">Reset pencarian</button>
      </div>`;
    return;
  }

  list.innerHTML = catsToShow.map(cat => {
    const eps = filtered.filter(e => e.category === cat.id);
    const isOpen = q ? true : state.openCats.has(cat.id);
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
            : `<div class="empty-cat">Belum ada endpoint di kategori ini. Tambahkan di <code>public/assets/js/data.js</code>.</div>`}
        </div>
      </div>`;
  }).join('');
}

function renderParamField(ep, p) {
  if (Array.isArray(p.options) && p.options.length) {
    return `
      <select class="param-input param-select" id="inp_${ep.id}_${p.name}"
        onchange="window.__onParamInput('${ep.id}')">
        ${p.options.map(opt => `<option value="${escapeHtml(opt)}" ${opt === (p.defaultValue || '') ? 'selected' : ''}>${escapeHtml(opt)}</option>`).join('')}
      </select>`;
  }
  return `
    <input class="param-input" id="inp_${ep.id}_${p.name}" value="${escapeHtml(p.defaultValue || '')}"
      oninput="window.__onParamInput('${ep.id}')"
      onkeydown="if(event.key==='Enter') window.__execute('${ep.id}')" />`;
}

function renderEndpointCard(ep) {
  const isOpen = state.openEps.has(ep.id);
  const fullUrl = buildUrl(ep);
  const lang = state.codeLang[ep.id] || 'js';
  const snippet = buildSnippet(ep, lang, fullUrl);

  return `
    <div class="ep-item ${isOpen ? 'open' : ''}">
      <button class="ep-summary" onclick="window.__toggleEp('${ep.id}')">
        <div style="min-width:0;">
          <div class="ep-method-row">
            <span class="method-badge">${escapeHtml(ep.method)}</span>
            <strong class="ep-title">${escapeHtml(ep.name)}</strong>
          </div>
          <code class="ep-path">${escapeHtml(ep.path)}</code>
          <p class="ep-desc">${escapeHtml(ep.description)}</p>
        </div>
        <span class="ep-expand-btn">${ICONS.chevron}</span>
      </button>
      <div class="ep-body">
        <div class="step-row">
          <div class="step-num">1</div>
          <div class="step-content">
            <div class="step-title">Request <small>· JSON output</small></div>
            <div class="url-bar">
              <div class="url-preview" id="url_${ep.id}"><span class="get-tag">GET</span><span>${escapeHtml(fullUrl)}</span></div>
              <button class="btn-copy-url" id="copy_url_btn_${ep.id}" onclick="window.__copyUrl('${ep.id}')">${ICONS.copy} Salin URL</button>
            </div>
          </div>
        </div>
        <div class="step-row">
          <div class="step-num">2</div>
          <div class="step-content">
            <div class="step-title">Parameter <small>· ${ep.params.length} field</small></div>
            ${ep.params.length ? ep.params.map(p => `
              <div class="param-block">
                <div class="param-head">
                  <label class="param-name" for="inp_${ep.id}_${p.name}">${escapeHtml(p.name)}${p.required ? ' *' : ''}</label>
                  <span class="param-type">${escapeHtml(p.type || 'string')}</span>
                </div>
                ${renderParamField(ep, p)}
                <div class="param-helper">${escapeHtml(p.helper || '')}</div>
              </div>`).join('') : `<div class="empty-cat" style="margin-bottom:10px;">Tanpa parameter. Langsung eksekusi.</div>`}
            <div class="exec-row">
              <button class="btn-execute" onclick="window.__execute('${ep.id}')">${ICONS.play} Execute Request</button>
              <span class="exec-hint">Tekan Enter di field untuk eksekusi</span>
            </div>
            <div id="resp_wrap_${ep.id}" style="display:none;" class="response-box">
              <div class="response-meta">
                <span>LIVE RESPONSE</span>
                <span id="resp_meta_${ep.id}" class="method-badge">200 OK</span>
              </div>
              <pre id="resp_${ep.id}" style="white-space:pre-wrap;word-break:break-word;"></pre>
            </div>
          </div>
        </div>
        <div class="step-row" style="margin-bottom:0;">
          <div class="step-num">3</div>
          <div class="step-content">
            <div class="step-title">Kode integrasi</div>
            <div class="code-tabs">
              ${['js', 'curl', 'php'].map(l => `<button class="code-tab-btn ${lang === l ? 'active' : ''}" onclick="window.__setLang('${ep.id}','${l}')">${l === 'js' ? 'fetch.js' : l}</button>`).join('')}
            </div>
            <div class="code-pre">
              <button class="code-copy-mini" id="copy_code_btn_${ep.id}" onclick="window.__copyCode('${ep.id}')">Copy</button>
              <pre id="code_${ep.id}" style="white-space:pre-wrap;word-break:break-word;">${escapeHtml(snippet)}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

window.__setCat = (cat) => {
  state.activeCat = cat;
  if (cat !== 'All') {
    state.openCats.add(cat);
    const catEps = ENDPOINTS.filter(e => e.category === cat);
    if (catEps.length && !catEps.some(e => state.openEps.has(e.id))) {
      state.openEps.add(catEps[0].id);
    }
  }
  render();
};

window.__toggleCat = (cat) => {
  state.openCats.has(cat) ? state.openCats.delete(cat) : state.openCats.add(cat);
  render();
};

window.__toggleEp = (id) => {
  state.openEps.has(id) ? state.openEps.delete(id) : state.openEps.add(id);
  render();
};

window.__setLang = (id, lang) => {
  state.codeLang[id] = lang;
  render();
};

window.__clearSearch = () => {
  state.query = '';
  const input = document.getElementById('searchInput');
  if (input) {
    input.value = '';
    input.focus();
  }
  render();
};

window.__onParamInput = (id) => {
  const ep = ENDPOINTS.find(e => e.id === id);
  if (!ep) return;
  const fullUrl = buildUrl(ep);
  const urlEl = document.getElementById(`url_${id}`);
  if (urlEl) urlEl.innerHTML = `<span class="get-tag">GET</span><span>${escapeHtml(fullUrl)}</span>`;
  const codeEl = document.getElementById(`code_${id}`);
  if (codeEl) codeEl.textContent = buildSnippet(ep, state.codeLang[id] || 'js', fullUrl);
};

window.__copyUrl = (id) => {
  const ep = ENDPOINTS.find(e => e.id === id);
  if (!ep) return;
  navigator.clipboard?.writeText(buildUrl(ep));
  const btn = document.getElementById(`copy_url_btn_${id}`);
  if (btn) {
    btn.classList.add('copied');
    btn.innerHTML = `${ICONS.check} Tersalin`;
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = `${ICONS.copy} Salin URL`;
    }, 1500);
  }
  toast('URL berhasil disalin');
};

window.__copyCode = (id) => {
  const el = document.getElementById(`code_${id}`);
  if (el) navigator.clipboard?.writeText(el.textContent);
  const btn = document.getElementById(`copy_code_btn_${id}`);
  if (btn) {
    btn.classList.add('copied');
    btn.textContent = 'Copied!';
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.textContent = 'Copy';
    }, 1500);
  }
  toast('Kode integrasi disalin');
};

window.__execute = async (id) => {
  const ep = ENDPOINTS.find(e => e.id === id);
  if (!ep) return;
  const wrap = document.getElementById(`resp_wrap_${id}`);
  const pre = document.getElementById(`resp_${id}`);
  const meta = document.getElementById(`resp_meta_${id}`);
  wrap.style.display = 'block';
  pre.textContent = 'Mengirim request...';
  meta.textContent = '...';
  const qs = buildUrl(ep).split('?')[1] || '';
  const target = `${ep.path}${qs ? '?' + qs : ''}`;
  const t0 = performance.now();
  try {
    const res = await fetch(target);
    const data = await res.json();
    const ms = Math.round(performance.now() - t0);
    meta.textContent = `${res.status} OK · ${ms}ms`;
    pre.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    meta.textContent = 'ERROR';
    pre.textContent = JSON.stringify({ status: false, error: err.message }, null, 2);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('cat');
  if (catParam && CATEGORIES.some(c => c.id === catParam)) {
    state.activeCat = catParam;
    state.openCats.add(catParam);
    const catEps = ENDPOINTS.filter(e => e.category === catParam);
    if (catEps.length) state.openEps.add(catEps[0].id);
  }
  const input = document.getElementById('searchInput');
  const clearBtn = document.getElementById('searchClear');
  input?.addEventListener('input', (e) => {
    state.query = e.target.value.trim();
    render();
  });
  clearBtn?.addEventListener('click', () => window.__clearSearch());
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input) {
      e.preventDefault();
      input?.focus();
    } else if (e.key === 'Escape' && document.activeElement === input && state.query) {
      window.__clearSearch();
    }
  });
  render();
});
