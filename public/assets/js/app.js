export function showToast(msg) {
  let t = document.getElementById('snyd-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'snyd-toast';
    t.style.cssText = 'position:fixed;bottom:24px;right:24px;background:#18181f;color:#fff;border:1px solid #ef4444;padding:12px 18px;border-radius:12px;font-size:.85rem;z-index:9999;box-shadow:0 10px 30px rgba(239,68,68,.25);transition:all .2s;';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { t.style.opacity = '0'; }, 2400);
}

export function initGlobal() {
  // Counter animation
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    let cur = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      cur += step;
      if (cur >= target) {
        cur = target;
        clearInterval(timer);
      }
      el.textContent = prefix + (Number.isInteger(target) ? Math.floor(cur) : cur.toFixed(1)) + suffix;
    }, 25);
  });

  // Hero code switcher
  window.switchHeroCode = (lang) => {
    const snippets = {
      js: `<span class="cm">// JavaScript · Fetch API</span>\n<span class="kw">const</span> res = <span class="kw">await</span> <span class="fn">fetch</span>(<span class="str">"https://api.adamsnyder.my.id/api/chat?text=Hello"</span>);\n<span class="kw">const</span> data = <span class="kw">await</span> res.<span class="fn">json</span>();\nconsole.<span class="fn">log</span>(data.result);`,
      curl: `<span class="cm"># cURL · Terminal</span>\ncurl -X GET <span class="str">"https://api.adamsnyder.my.id/api/tools?action=sha256&text=hello"</span> \\\n  -H <span class="str">"Accept: application/json"</span>`,
      py: `<span class="cm"># Python · requests</span>\n<span class="kw">import</span> requests\nr = requests.<span class="fn">get</span>(<span class="str">"https://api.adamsnyder.my.id/api/anime"</span>)\n<span class="fn">print</span>(r.<span class="fn">json</span>())`,
      php: `<span class="cm">// PHP · file_get_contents</span>\n$json = <span class="fn">file_get_contents</span>(<span class="str">"https://api.adamsnyder.my.id/api/status"</span>);\n$data = <span class="fn">json_decode</span>($json, <span class="kw">true</span>);\n<span class="fn">echo</span> $data[<span class="str">'service'</span>];`
    };
    const box = document.getElementById('heroCode');
    if (box) box.innerHTML = snippets[lang] || snippets.js;
    document.querySelectorAll('.code-tab').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  };

  window.copyHeroCode = () => {
    const text = `const res = await fetch("https://api.adamsnyder.my.id/api/chat?text=Hello");\nconst data = await res.json();\nconsole.log(data.result);`;
    navigator.clipboard?.writeText(text);
    showToast('✅ Snippet disalin ke clipboard!');
  };

  // Hero Live Ping Test
  window.pingLiveApi = async () => {
    const out = document.getElementById('liveHeroOut');
    if (!out) return;
    out.textContent = '⏳ Mengirim request ke /api/status...';
    const start = performance.now();
    try {
      const res = await fetch('/api/status');
      const data = await res.json();
      const ms = Math.round(performance.now() - start);
      out.textContent = `✅ 200 OK (${ms}ms) → ${JSON.stringify(data)}`;
    } catch (e) {
      out.textContent = '❌ Gagal fetch (pastikan deploy di Vercel / lokal server): ' + e.message;
    }
  };
}