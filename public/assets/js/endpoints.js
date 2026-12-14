let allEndpoints = [];
let currentEndpoint = null;

async function init() {
  const res = await fetch('/src/data/endpoints.json'); // Di produksi bisa di-bundle/ditaruh di /assets/data/
  allEndpoints = await res.json();
  renderEndpoints(allEndpoints);

  document.getElementById('searchInput').addEventListener('input', filterData);
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      filterData();
    });
  });
}

function filterData() {
  const query = document.getElementById('searchInput').value.toLowerCase();
  const activeCat = document.querySelector('.filter-btn.active').dataset.cat;
  const filtered = allEndpoints.filter(ep => {
    const matchCat = activeCat === 'All' || ep.category === activeCat;
    const matchQuery = ep.name.toLowerCase().includes(query) || ep.path.toLowerCase().includes(query);
    return matchCat && matchQuery;
  });
  renderEndpoints(filtered);
}

function renderEndpoints(list) {
  const container = document.getElementById('endpointList');
  container.innerHTML = list.map(ep => `
    <div class="endpoint-item">
      <div>
        <span class="method-tag">${ep.method}</span>
        <strong style="margin-left:8px;">${ep.name}</strong>
        <code style="display:block; color:var(--text-muted); font-size:0.85rem; margin-top:4px;">${ep.path}</code>
        <p style="font-size:0.9rem; color:#555; margin-top:4px;">${ep.description}</p>
      </div>
      <button class="filter-btn" onclick='selectEndpoint("${ep.id}")'>Coba →</button>
    </div>
  `).join('');
}

window.selectEndpoint = (id) => {
  currentEndpoint = allEndpoints.find(e => e.id === id);
  const pg = document.getElementById('playground');
  pg.style.display = 'block';
  document.getElementById('pgTitle').textContent = `${currentEndpoint.method} ${currentEndpoint.path}`;
  document.getElementById('pgParams').innerHTML = currentEndpoint.params.map(p => `
    <input type="text" id="param_${p.name}" placeholder="${p.placeholder}" style="padding:8px 12px; border-radius:8px; border:none; color:#000;">
  `).join('');
  document.getElementById('pgOutput').textContent = '// Klik Execute untuk mencoba...';
  pg.scrollIntoView({ behavior: 'smooth' });
};

window.executeRequest = async () => {
  if (!currentEndpoint) return;
  const params = new URLSearchParams();
  currentEndpoint.params.forEach(p => {
    const val = document.getElementById(`param_${p.name}`).value;
    if (val) params.append(p.name, val);
  });
  const url = `${currentEndpoint.path}?${params.toString()}`;
  document.getElementById('pgOutput').textContent = 'Loading...';
  try {
    const res = await fetch(url);
    const data = await res.json();
    document.getElementById('pgOutput').textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    document.getElementById('pgOutput').textContent = 'Error: ' + err.message;
  }
};

init();
