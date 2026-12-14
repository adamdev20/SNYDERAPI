import { CATEGORIES, ENDPOINTS } from './data.js';
const state = { activeCat: 'All', query: '', openCats: new Set(['AI']), openEps: new Set(['chat-ai']) };
function buildUrl(ep) {
  const params = new URLSearchParams();
  ep.params.forEach(p => {
    const input = document.getElementById('inp_' + ep.id + '_' + p.name);
    const val = input ? input.value : (p.defaultValue || '');
    if (val !== '') params.append(p.name, val);
  });
  const qs = params.toString();
  return ep.path + (qs ? '?' + qs : '');
}
function render() {
  const catBar = document.getElementById('categoryBar');
  const list = document.getElementById('categoryList');
  const totalEl = document.getElementById('totalEndpoints');
  if (totalEl) totalEl.textContent = ENDPOINTS.length;
  catBar.innerHTML = CATEGORIES.map(cat => {
    const count = cat.id === 'All' ? ENDPOINTS.length : ENDPOINTS.filter(e => e.category === cat.id).length;
    return '<button class="cat-pill ' + (state.activeCat === cat.id ? 'active' : '') + '" onclick="window.__setCat(\'' + cat.id + '\')">' + cat.name + ' <span class="cat-count">' + count + '</span></button>';
  }).join('');
  const filtered = ENDPOINTS.filter(ep => {
    const matchCat = state.activeCat === 'All' || ep.category === state.activeCat;
    const q = state.query.toLowerCase();
    return matchCat && (!q || ep.name.toLowerCase().includes(q) || ep.path.toLowerCase().includes(q));
  });
  const cats = CATEGORIES.filter(c => c.id !== 'All' && (state.activeCat === 'All' || state.activeCat === c.id));
  list.innerHTML = cats.map(cat => {
    const eps = filtered.filter(e => e.category === cat.id);
    if (!eps.length && state.activeCat === 'All') return '';
    const open = state.openCats.has(cat.id);
    return '<div class="cat-group ' + (open ? 'open' : '') + '"><button class="cat-group-head" onclick="window.__toggleCat(\'' + cat.id + '\')"><span class="cat-title">' + cat.name + '</span><span class="cat-count-pill">' + eps.length + '</span></button><div class="cat-group-body">' + eps.map(ep => renderEp(ep)).join('') + '</div></div>';
  }).join('');
}
function renderEp(ep) {
  const open = state.openEps.has(ep.id);
  const url = buildUrl(ep);
  return '<div class="ep-item ' + (open ? 'open' : '') + '"><button class="ep-summary" onclick="window.__toggleEp(\'' + ep.id + '\')"><div><span class="method-badge">GET</span> <strong>' + ep.name + '</strong><code class="ep-path">' + ep.path + '</code><p class="ep-desc">' + ep.description + '</p></div></button><div class="ep-body"><div class="url-preview">' + url + '</div>' + ep.params.map(p => '<div class="param-block"><label class="param-name">' + p.name + '</label><input class="param-input" id="inp_' + ep.id + '_' + p.name + '" value="' + (p.defaultValue || '') + '" oninput="window.__onInput(\'' + ep.id + '\')"></div>').join('') + '<button class="btn-execute" onclick="window.__exec(\'' + ep.id + '\')">Execute Request</button><pre class="response-box" id="resp_' + ep.id + '"></pre></div></div>';
}
window.__setCat = (c) => { state.activeCat = c; if (c !== 'All') state.openCats.add(c); render(); };
window.__toggleCat = (c) => { state.openCats.has(c) ? state.openCats.delete(c) : state.openCats.add(c); render(); };
window.__toggleEp = (id) => { state.openEps.has(id) ? state.openEps.delete(id) : state.openEps.add(id); render(); };
window.__onInput = () => render();
window.__exec = async (id) => {
  const ep = ENDPOINTS.find(e => e.id === id);
  const pre = document.getElementById('resp_' + id);
  if (!ep || !pre) return;
  pre.textContent = 'Loading...';
  try {
    const res = await fetch(buildUrl(ep));
    const data = await res.json();
    pre.textContent = JSON.stringify(data, null, 2);
  } catch (e) { pre.textContent = e.message; }
};
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('searchInput');
  if (input) input.addEventListener('input', e => { state.query = e.target.value.trim(); render(); });
  render();
});