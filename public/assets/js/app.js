const SNIPPETS = {
  js: `<span class="ln">1</span> <span class="cm">// Javascript · Fetch API</span>
<span class="ln">2</span> <span class="kw">const</span> res = <span class="kw">await</span> <span class="fn">fetch</span>(<span class="str">"https://api.adamsnyder.my.id/api/chat?text=Hello"</span>);
<span class="ln">3</span> <span class="kw">const</span> data = <span class="kw">await</span> res.<span class="fn">json</span>();
<span class="ln">4</span> console.<span class="fn">log</span>(data.result);`,
  curl: `<span class="ln">1</span> <span class="cm"># cURL · Terminal</span>
<span class="ln">2</span> curl -X GET <span class="str">"https://api.adamsnyder.my.id/api/chat?text=Hello"</span> \\
<span class="ln">3</span>   -H <span class="str">"Accept: application/json"</span>`,
  php: `<span class="ln">1</span> <span class="cm">// PHP · file_get_contents</span>
<span class="ln">2</span> $json = <span class="fn">file_get_contents</span>(<span class="str">"https://api.adamsnyder.my.id/api/status"</span>);
<span class="ln">3</span> $data = <span class="fn">json_decode</span>($json, <span class="kw">true</span>);
<span class="ln">4</span> <span class="kw">echo</span> $data[<span class="str">'service'</span>];`,
  shell: `<span class="ln">1</span> <span class="cm"># Shell · wget</span>
<span class="ln">2</span> wget -qO- <span class="str">"https://api.adamsnyder.my.id/api/anime"</span>`
};

window.switchCode = (lang) => {
  const box = document.getElementById('heroCode');
  if (box) box.innerHTML = SNIPPETS[lang] || SNIPPETS.js;
  document.querySelectorAll('.code-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
  const resp = document.getElementById('heroResp');
  if (resp && lang === 'php') {
    resp.innerHTML = `{ <span class="str-key">"status"</span>: <span class="bool">true</span>, <span class="str-key">"service"</span>: <span class="str">"SnyderAPI"</span> }`;
  }
};

window.copyHeroCode = () => {
  const box = document.getElementById('heroCode');
  if (box) navigator.clipboard?.writeText(box.innerText);
  toast('Snippet disalin ke clipboard');
};

window.pingLive = async () => {
  const start = performance.now();
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    const ms = Math.round(performance.now() - start);
    const lat = document.getElementById('liveLatency');
    if (lat) lat.textContent = ms + 'ms';
    const resp = document.getElementById('heroResp');
    if (resp) resp.textContent = JSON.stringify(data, null, 2);
    toast(`Live /api/status: 200 OK (${ms}ms)`);
  } catch (e) {
    toast('Gagal fetch /api/status: ' + e.message);
  }
};

function toast(msg) {
  let t = document.getElementById('snyd-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'snyd-toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  clearTimeout(window.__toastT);
  window.__toastT = setTimeout(() => { t.style.opacity = '0'; }, 2200);
}

// Counter animation
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    let cur = 0;
    const step = target / 38;
    const timer = setInterval(() => {
      cur += step;
      if (cur >= target) {
        cur = target;
        clearInterval(timer);
      }
      el.textContent = prefix + (Number.isInteger(target) ? Math.floor(cur) : cur.toFixed(1)) + suffix;
    }, 24);
  });
}

// Reveal on scroll
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        if (en.target.querySelector('[data-count]')) animateCounters();
        obs.unobserve(en.target);
      }
    });
  }, { threshold: 0.15 });
  els.forEach(el => obs.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  switchCode('js');
  animateCounters();
  initReveal();
});
