import React, { useState, useEffect, useRef } from 'react';
import { CATEGORIES, ENDPOINTS } from '../data/endpoints.js';
import {
  ArrowRightIcon,
  ActivityIcon,
  BoltIcon,
  CopyIcon,
  CheckIcon,
  CodeBracketsIcon,
  ServerIcon,
  ClockIcon,
  PlugIcon,
  ShieldCheckIcon,
  FlameIcon,
  CategoryIcon,
  WhatsAppIcon
} from '../components/Icons.jsx';
import { SITE_CONFIG } from '../config/site.js';
import { copyText } from '../utils/clipboard.js';

const HERO_SNIPPETS = {
  js: {
    plain: `// JavaScript · Fetch API\nconst res = await fetch("https://api.adamsnyder.my.id/api/chat?text=Halo");\nconst data = await res.json();\nconsole.log(data.result);`,
    render: () => (
      <>
        <span className="ln">1</span> <span className="cm">// JavaScript · Fetch API</span>
        {'\n'}
        <span className="ln">2</span> <span className="kw">const</span> res = <span className="kw">await</span>{' '}
        <span className="fn">fetch</span>(
        <span className="str">"https://api.adamsnyder.my.id/api/chat?text=Halo"</span>);
        {'\n'}
        <span className="ln">3</span> <span className="kw">const</span> data = <span className="kw">await</span> res.
        <span className="fn">json</span>();
        {'\n'}
        <span className="ln">4</span> console.<span className="fn">log</span>(data.result);
      </>
    )
  },
  curl: {
    plain: `# cURL · Terminal\ncurl -s "https://api.adamsnyder.my.id/api/chat?text=Halo" \\\n  -H "Accept: application/json"`,
    render: () => (
      <>
        <span className="ln">1</span> <span className="cm"># cURL · Terminal</span>
        {'\n'}
        <span className="ln">2</span> curl -s{' '}
        <span className="str">"https://api.adamsnyder.my.id/api/chat?text=Halo"</span> \{'\n'}
        <span className="ln">3</span>   -H <span className="str">"Accept: application/json"</span>
      </>
    )
  },
  py: {
    plain: `# Python · requests\nimport requests\nres = requests.get("https://api.adamsnyder.my.id/api/chat", params={"text": "Halo"})\nprint(res.json()["result"])`,
    render: () => (
      <>
        <span className="ln">1</span> <span className="cm"># Python · requests</span>
        {'\n'}
        <span className="ln">2</span> <span className="kw">import</span> requests
        {'\n'}
        <span className="ln">3</span> res = requests.<span className="fn">get</span>(
        <span className="str">"https://api.adamsnyder.my.id/api/chat"</span>, params={'{'}
        <span className="str">"text"</span>: <span className="str">"Halo"</span>
        {'}'})
        {'\n'}
        <span className="ln">4</span> <span className="fn">print</span>(res.<span className="fn">json</span>()[
        <span className="str">"result"</span>])
      </>
    )
  },
  php: {
    plain: `// PHP · file_get_contents\n$json = file_get_contents("https://api.adamsnyder.my.id/api/status");\n$data = json_decode($json, true);\necho $data['service'];`,
    render: () => (
      <>
        <span className="ln">1</span> <span className="cm">// PHP · file_get_contents</span>
        {'\n'}
        <span className="ln">2</span> $json = <span className="fn">file_get_contents</span>(
        <span className="str">"https://api.adamsnyder.my.id/api/status"</span>);
        {'\n'}
        <span className="ln">3</span> $data = <span className="fn">json_decode</span>($json,{' '}
        <span className="kw">true</span>);
        {'\n'}
        <span className="ln">4</span> <span className="kw">echo</span> $data[
        <span className="str">'service'</span>];
      </>
    )
  }
};

const CATEGORY_DESCRIPTIONS = {
  Tools: 'Utilitas pemrosesan teks seperti hashing SHA-256/MD5, encoding Base64, UUID, dan status server.',
  AI: 'Layanan percakapan berbasis AI dan pembuatan metadata musik dari parameter teks.',
  Downloader: 'Ekstraksi tautan unduhan media video, gambar, maupun audio dari berbagai platform publik.',
  Anime: 'Koleksi kutipan acak lengkap dengan nama karakter dan judul serial anime.',
  Canvas: 'Generator konfigurasi kartu banner dinamis dengan pilihan tema tampilan.',
  Random: 'Pembuat token heksadesimal acak untuk kebutuhan pengujian dan sistem.'
};

function CountUp({ target, prefix = '', suffix = '' }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let cur = 0;
    const step = Math.max(target / 32, 0.1);
    const timer = setInterval(() => {
      cur += step;
      if (cur >= target) {
        cur = target;
        clearInterval(timer);
      }
      setVal(cur);
    }, 24);
    return () => clearInterval(timer);
  }, [target]);

  const formatted = Number.isInteger(target) ? Math.floor(val) : val.toFixed(1);
  return (
    <div className="stat-num">
      {prefix}
      {formatted}
      {suffix}
    </div>
  );
}

export default function HomePage({ navigate, onToast, liveStatus, onPingLive, checkingStatus = false }) {
  const [codeLang, setCodeLang] = useState('js');
  const [copied, setCopied] = useState(false);
  const mainRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    const els = root.querySelectorAll('.reveal');
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            obs.unobserve(en.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const handleCopyHero = async () => {
    const current = HERO_SNIPPETS[codeLang] || HERO_SNIPPETS.js;
    try {
      await copyText(current.plain);
      setCopied(true);
      onToast('Snippet berhasil disalin');
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      onToast(error.message || 'Gagal menyalin snippet');
    }
  };

  const handleGoTo = (e, path) => {
    e.preventDefault();
    navigate(path);
  };

  const showcaseCats = CATEGORIES.filter((c) => c.id !== 'All');

  return (
    <main ref={mainRef}>
      <section className="hero-wrap">
        <div className="container hero">
          <div className="hero-left">
            <div className="status-pill" aria-live="polite">
              <span className={`dot ${liveStatus ? (liveStatus.ok ? 'dot-ok' : 'dot-error') : 'dot-idle'} ${checkingStatus ? 'dot-checking' : ''}`}></span>
              <span>
                {checkingStatus
                  ? 'Checking API status…'
                  : liveStatus
                    ? (liveStatus.ok ? 'API Operational' : 'API Unavailable')
                    : 'API status not checked'}
              </span>
              <span className="pill-free">FREE</span>
            </div>
            <h1>
              The API portal
              <br />
              built for <span className="accent">builders.</span>
            </h1>
            <p className="hero-desc">
              REST API publik gratis dengan format respons JSON yang siap diintegrasikan
              ke website, bot Telegram maupun WhatsApp, serta alur automasi — tersedia di{' '}
              <strong>api.adamsnyder.my.id</strong>.
            </p>
            <div className="hero-cta">
              <a
                href="/endpoints"
                className="btn-primary btn-lg"
                onClick={(e) => handleGoTo(e, '/endpoints')}
              >
                Explore Endpoints ({ENDPOINTS.length})
                <ArrowRightIcon size={15} />
              </a>
              <button type="button" className="btn-secondary btn-lg" onClick={onPingLive} disabled={checkingStatus}>
                <ActivityIcon size={15} />
                {checkingStatus ? 'Checking API…' : 'Test Live /api/status'}
              </button>
            </div>
            <div className="trust-row">
              <span>
                <i className="check">✓</i> Tanpa API key
              </span>
              <span>
                <i className="check">✓</i> Open CORS
              </span>
              <span>
                <i className="check">✓</i> Cloudflare Workers
              </span>
            </div>
          </div>

          <div className="hero-right">
            <div className="code-card">
              <div className="terminal-topbar">
                <div className="win-dots">
                  <span className="wd red"></span>
                  <span className="wd yellow"></span>
                  <span className="wd green"></span>
                </div>
                <span className="win-title">api.adamsnyder.my.id</span>
                <span className={`win-latency ${liveStatus ? (liveStatus.ok ? '' : 'win-latency-error') : 'win-latency-idle'}`}>
                  <BoltIcon size={12} />
                  {checkingStatus ? 'Checking…' : liveStatus ? (liveStatus.ok ? `${liveStatus.ms}ms` : 'Offline') : 'Not checked'}
                </span>
              </div>

              <div className="code-tabs">
                <div className="tabs-left">
                  {[
                    { id: 'js', label: 'fetch.js' },
                    { id: 'curl', label: 'cURL' },
                    { id: 'py', label: 'python' },
                    { id: 'php', label: 'php' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className={`code-tab ${codeLang === tab.id ? 'active' : ''}`}
                      onClick={() => setCodeLang(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={`copy-btn ${copied ? 'copied' : ''}`}
                  onClick={handleCopyHero}
                >
                  {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <pre className="code-body">{(HERO_SNIPPETS[codeLang] || HERO_SNIPPETS.js).render()}</pre>

              <div className="code-response">
                <div className="resp-head">
                  <span>{liveStatus ? 'LIVE /api/status RESPONSE' : 'EXAMPLE RESPONSE'}</span>
                  {liveStatus && (
                    <span className={`status-200 ${liveStatus.ok ? '' : 'status-error'}`}>
                      {liveStatus.httpStatus ? `HTTP ${liveStatus.httpStatus}` : 'OFFLINE'}
                    </span>
                  )}
                </div>
                {liveStatus ? (
                  <pre>{JSON.stringify(liveStatus.data ?? { status: false, error: liveStatus.error || 'API tidak dapat dijangkau' }, null, 2)}</pre>
                ) : (
                  <pre>
                    {'{\n  '}
                    <span className="str-key">"status"</span>: <span className="bool">true</span>,
                    {'\n  '}
                    <span className="str-key">"model"</span>:{' '}
                    <span className="str">"snyder-fast-v2"</span>,
                    {'\n  '}
                    <span className="str-key">"result"</span>:{' '}
                    <span className="str">"Halo! Saya SnyderAI. Ada yang bisa dibantu?"</span>
                    {'\n}'}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="ticker-bar">
        <div className="ticker-track">
          <span><i className="dot"></i> GET /api/status <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/chat <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/tools?action=sha256 <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/downloader <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/music <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/anime <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/canvas <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/random <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/status <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/chat <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/tools?action=sha256 <b>ROUTE</b></span>
          <span><i className="dot"></i> GET /api/downloader <b>ROUTE</b></span>
        </div>
      </div>

      <section className="container stats-section" id="stats">
        <div className="stats-grid">
          <div className="card stat-card reveal">
            <span className="stat-icon green-bg">
              <PlugIcon size={18} />
            </span>
            <CountUp target={ENDPOINTS.length} />
            <strong>Documented endpoints</strong>
            <p>Endpoint yang tercantum di katalog SnyderAPI</p>
          </div>
          <div className="card stat-card reveal">
            <span className="stat-icon blue-bg">
              <ServerIcon size={18} />
            </span>
            <div className="stat-num">Edge</div>
            <strong>Cloudflare Workers</strong>
            <p>Runtime serverless untuk pemrosesan API</p>
          </div>
          <div className="card stat-card reveal">
            <span className="stat-icon red-bg">
              <ClockIcon size={18} />
            </span>
            <div className="stat-num">JSON</div>
            <strong>Response format</strong>
            <p>Format respons terstruktur untuk integrasi HTTP</p>
          </div>
          <div className="card stat-card reveal">
            <span className="stat-icon amber-bg">
              <CodeBracketsIcon size={18} />
            </span>
            <CountUp target={showcaseCats.length} />
            <strong>API categories</strong>
            <p>Mencakup Tools, AI, Downloader, Media &amp; lainnya</p>
          </div>
        </div>
      </section>

      <section className="container categories-showcase" id="categories">
        <div className="section-head-row">
          <div>
            <span className="eyebrow eyebrow-dash">API CATEGORIES</span>
            <h2>Pilih kategori layanan</h2>
          </div>
          <a
            href="/endpoints"
            className="btn-secondary"
            onClick={(e) => handleGoTo(e, '/endpoints')}
          >
            Semua Endpoint
            <ArrowRightIcon size={14} />
          </a>
        </div>

        <div className="cat-cards-grid">
          {showcaseCats.map((cat) => {
            const count = ENDPOINTS.filter((ep) => ep.category === cat.id).length;
            return (
              <a
                key={cat.id}
                href={`/endpoints?cat=${encodeURIComponent(cat.id)}`}
                className="card cat-showcase-card reveal"
                style={{ '--cat-color': cat.color, '--cat-soft': cat.soft }}
                onClick={(e) => handleGoTo(e, `/endpoints?cat=${encodeURIComponent(cat.id)}`)}
              >
                <div className="cat-sc-top">
                  <span className="cat-sc-icon">
                    <CategoryIcon name={cat.icon} size={18} />
                  </span>
                  <span className="cat-sc-badge">{count} API</span>
                </div>
                <h3>{cat.name}</h3>
                <p>{CATEGORY_DESCRIPTIONS[cat.id] || `Lihat & uji endpoint kategori ${cat.name} di playground.`}</p>
              </a>
            );
          })}
        </div>
      </section>

      <section className="container advantages-section" id="advantages">
        <div className="adv-left">
          <span className="eyebrow eyebrow-dash">PLATFORM OVERVIEW</span>
          <h2>
            Built for speed,
            <br />
            styled for
            <br />
            builders.
          </h2>
          <p>
            Setiap endpoint dirancang dengan struktur respons yang konsisten agar mudah
            diintegrasikan ke berbagai aplikasi, layanan bot, maupun skrip automasi.
          </p>
          <a
            href="/endpoints"
            className="btn-dark"
            onClick={(e) => handleGoTo(e, '/endpoints')}
          >
            Buka API Playground
            <ArrowRightIcon size={15} />
          </a>
        </div>

        <div className="adv-grid">
          <div className="card feature-card reveal">
            <span className="feat-icon purple-bg">&lt;/&gt;</span>
            <h3>Consistent JSON Schema</h3>
            <p>
              Seluruh endpoint mengembalikan format JSON terstruktur sehingga mudah
              diparsing di klien web maupun server.
            </p>
          </div>
          <div className="card feature-card reveal">
            <span className="feat-icon amber-bg">
              <BoltIcon size={18} />
            </span>
            <h3>Low-Latency Edge</h3>
            <p>
              Diproses melalui jaringan edge global untuk menjaga waktu respons tetap
              cepat dan stabil.
            </p>
          </div>
          <div className="card feature-card reveal">
            <span className="feat-icon red-bg">
              <ShieldCheckIcon size={18} />
            </span>
            <h3>Open CORS &amp; HTTPS</h3>
            <p>
              Mendukung akses lintas domain dan enkripsi HTTPS sehingga dapat langsung
              dipanggil dari browser maupun backend.
            </p>
          </div>
          <div className="card feature-card reveal">
            <span className="feat-icon green-bg">
              <CategoryIcon name="sparkles" size={18} />
            </span>
            <h3>No API Key Required</h3>
            <p>
              Dapat diakses langsung tanpa pendaftaran akun maupun token autentikasi,
              dilengkapi konsol uji coba interaktif.
            </p>
          </div>
        </div>
      </section>

      <section className="container pricing-section" id="pricing">
        <span className="eyebrow center eyebrow-dash">PRICING · SINGLE TIER</span>
        <h2 className="center">No surprise invoices.</h2>
        <p className="sub center">
          Tersedia gratis untuk kebutuhan pengembangan, bot, dan proyek komunitas.
        </p>

        <div className="pricing-card reveal">
          <div className="pricing-top">
            <div className="pricing-title">
              <FlameIcon size={18} />
              <strong>Free Access</strong>
            </div>
            <span className="pill-free">FREE</span>
          </div>
          <p className="pricing-desc">Akses terbuka ke seluruh endpoint dan dokumentasi interaktif.</p>

          <div className="price-row">
            <span className="price">$0</span>
            <span className="per">/ month</span>
          </div>

          <hr className="divider" />

          <ul className="pricing-list">
            <li>
              <span className="tick">✓</span> Akses semua kategori endpoint aktif
            </li>
            <li>
              <span className="tick">✓</span> Tanpa API key &amp; tanpa registrasi
            </li>
            <li>
              <span className="tick">✓</span> Live sandbox console dengan snippet multi-bahasa
            </li>
            <li>
              <span className="tick">✓</span> Mendukung GET query &amp; POST JSON body
            </li>
          </ul>

          <a
            href="/endpoints"
            className="btn-primary btn-full"
            onClick={(e) => handleGoTo(e, '/endpoints')}
          >
            Mulai Eksplorasi Endpoint
            <ArrowRightIcon size={15} />
          </a>
        </div>
      </section>

      <section className="container faq-section" id="faq">
        <span className="eyebrow center eyebrow-dash">KNOWLEDGE BASE</span>
        <h2 className="center">Common questions.</h2>

        <div className="faq-list">
          <details className="faq-item" open>
            <summary>
              Bagaimana cara memanggil endpoint di SnyderAPI? <span className="chev">⌄</span>
            </summary>
            <p>
              Pilih endpoint pada halaman katalog, isi parameter yang diperlukan, lalu
              kirim permintaan HTTP menggunakan metode GET maupun POST. Respons akan
              dikembalikan dalam format JSON.
            </p>
          </details>
          <details className="faq-item">
            <summary>
              Apakah perlu API key untuk memanggil endpoint? <span className="chev">⌄</span>
            </summary>
            <p>
              Tidak perlu. Semua endpoint publik langsung merespons JSON dengan header
              CORS terbuka.
            </p>
          </details>
          <details className="faq-item">
            <summary>
              Bahasa pemrograman apa saja yang didukung? <span className="chev">⌄</span>
            </summary>
            <p>
              Semua bahasa yang mendukung HTTP request: JavaScript/TypeScript, Python,
              PHP, Go, Rust, maupun cURL di terminal.
            </p>
          </details>
        </div>
      </section>

      <section className="container cta-section">
        <div className="cta-banner reveal">
          <h2>Siap membangun sesuatu?</h2>
          <p>
            Pilih endpoint, isi parameter, lalu eksekusi langsung dari browser tanpa
            install apa pun.
          </p>
          <div className="cta-buttons">
            <a
              href="/endpoints"
              className="btn-primary btn-lg"
              onClick={(e) => handleGoTo(e, '/endpoints')}
            >
              Buka Playground →
            </a>
            <a
              href={SITE_CONFIG.whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp btn-lg"
            >
              <WhatsAppIcon size={17} />
              {SITE_CONFIG.whatsappChannelLabel}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
