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
  CategoryIcon
} from '../components/Icons.jsx';

const HERO_SNIPPETS = {
  js: {
    plain: `// JavaScript · Fetch API\nconst res = await fetch("https://api.adamsnyder.my.id/api/downloader?url=https://vt.tiktok.com/ZS2x9a9d");\nconst data = await res.json();\nconsole.log(data.downloads);`,
    render: () => (
      <>
        <span className="ln">1</span> <span className="cm">// JavaScript · Fetch API</span>
        {'\n'}
        <span className="ln">2</span> <span className="kw">const</span> res = <span className="kw">await</span>{' '}
        <span className="fn">fetch</span>(
        <span className="str">"https://api.adamsnyder.my.id/api/downloader?url=..."</span>);
        {'\n'}
        <span className="ln">3</span> <span className="kw">const</span> data = <span className="kw">await</span> res.
        <span className="fn">json</span>();
        {'\n'}
        <span className="ln">4</span> console.<span className="fn">log</span>(data.downloads);
      </>
    )
  },
  curl: {
    plain: `# cURL · Terminal\ncurl -s "https://api.adamsnyder.my.id/api/downloader?url=https://vt.tiktok.com/ZS2x9a9d" \\\n  -H "Accept: application/json"`,
    render: () => (
      <>
        <span className="ln">1</span> <span className="cm"># cURL · Terminal</span>
        {'\n'}
        <span className="ln">2</span> curl -s{' '}
        <span className="str">"https://api.adamsnyder.my.id/api/downloader?url=..."</span> \{'\n'}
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

export default function HomePage({ navigate, onToast, liveStatus, onPingLive }) {
  const [codeLang, setCodeLang] = useState('js');
  const [copied, setCopied] = useState(false);
  const mainRef = useRef(null);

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

  const handleCopyHero = () => {
    const current = HERO_SNIPPETS[codeLang] || HERO_SNIPPETS.js;
    navigator.clipboard?.writeText(current.plain);
    setCopied(true);
    onToast('Snippet disalin ke clipboard');
    setTimeout(() => setCopied(false), 1500);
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
            <div className="status-pill">
              <span className="dot"></span>
              <span>All Systems Operational</span>
              <span className="pill-free">FREE</span>
            </div>
            <h1>
              The API portal
              <br />
              built for <span className="accent">builders.</span>
            </h1>
            <p className="hero-desc">
              Layanan REST API publik gratis untuk website, bot WhatsApp &amp; Telegram,
              hingga automasi. Dilengkapi All In One Media Downloader, AI Chat, dan
              Developer Tools di <strong>api.adamsnyder.my.id</strong>.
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
              <button type="button" className="btn-secondary btn-lg" onClick={onPingLive}>
                <ActivityIcon size={15} />
                Test Live /api/status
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
                <i className="check">✓</i> &lt;50ms Global Latency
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
                <span className="win-latency">
                  <BoltIcon size={12} />
                  {liveStatus ? `${liveStatus.ms}ms` : '38ms'}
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
                  <span>{liveStatus ? 'LIVE /api/status RESPONSE' : 'SAMPLE RESPONSE'}</span>
                  <span className="status-200">● 200 OK</span>
                </div>
                {liveStatus ? (
                  <pre>{JSON.stringify(liveStatus.data, null, 2)}</pre>
                ) : (
                  <pre>
                    {'{\n  '}
                    <span className="str-key">"status"</span>: <span className="bool">true</span>,
                    {'\n  '}
                    <span className="str-key">"service"</span>:{' '}
                    <span className="str">"All In One Downloader"</span>,
                    {'\n  '}
                    <span className="str-key">"platform"</span>:{' '}
                    <span className="str">"tiktok"</span>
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
          <span><i className="dot"></i> GET /api/downloader <b>200</b></span>
          <span><i className="dot"></i> GET /api/chat <b>200</b></span>
          <span><i className="dot"></i> GET /api/tools?action=sha256 <b>200</b></span>
          <span><i className="dot"></i> GET /api/status <b>200</b></span>
          <span><i className="dot"></i> GET /api/music <b>200</b></span>
          <span><i className="dot"></i> GET /api/anime <b>200</b></span>
          <span><i className="dot"></i> GET /api/canvas <b>200</b></span>
          <span><i className="dot"></i> GET /api/random <b>200</b></span>
          <span><i className="dot"></i> GET /api/downloader <b>200</b></span>
          <span><i className="dot"></i> GET /api/chat <b>200</b></span>
          <span><i className="dot"></i> GET /api/tools?action=sha256 <b>200</b></span>
          <span><i className="dot"></i> GET /api/status <b>200</b></span>
        </div>
      </div>

      <section className="container stats-section" id="stats">
        <div className="stats-grid">
          <div className="card stat-card reveal">
            <span className="stat-icon green-bg">
              <PlugIcon size={18} />
            </span>
            <CountUp target={ENDPOINTS.length} />
            <strong>Active endpoints</strong>
            <p>Siap dipanggil langsung via HTTP</p>
          </div>
          <div className="card stat-card reveal">
            <span className="stat-icon blue-bg">
              <ServerIcon size={18} />
            </span>
            <CountUp target={99.9} suffix="%" />
            <strong>Global uptime</strong>
            <p>Infrastruktur edge terdistribusi</p>
          </div>
          <div className="card stat-card reveal">
            <span className="stat-icon red-bg">
              <ClockIcon size={18} />
            </span>
            <CountUp target={50} prefix="<" suffix="ms" />
            <strong>Avg latency</strong>
            <p>Respons instan tanpa delay berat</p>
          </div>
          <div className="card stat-card reveal">
            <span className="stat-icon amber-bg">
              <CodeBracketsIcon size={18} />
            </span>
            <CountUp target={showcaseCats.length} />
            <strong>API categories</strong>
            <p>Downloader, AI, Tools, Media &amp; lainnya</p>
          </div>
        </div>
      </section>

      <section className="container categories-showcase" id="categories">
        <div className="section-head-row">
          <div>
            <span className="eyebrow eyebrow-dash">API CATEGORIES</span>
            <h2>Fitur siap pakai</h2>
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
                <p>Jelajahi &amp; uji langsung endpoint kategori {cat.name}.</p>
              </a>
            );
          })}
        </div>
      </section>

      <section className="container advantages-section" id="advantages">
        <div className="adv-left">
          <span className="eyebrow eyebrow-dash">WHY SNYDERAPI</span>
          <h2>
            Built for speed,
            <br />
            styled for
            <br />
            builders.
          </h2>
          <p>
            Semua kebutuhan API untuk bot, website, dan aplikasi kamu tersedia dalam
            satu portal dengan respons JSON yang bersih dan konsisten.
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
            <h3>Clean JSON Output</h3>
            <p>
              Format respons JSON terstruktur dan konsisten di setiap endpoint — mudah
              diparsing di berbagai bahasa pemrograman.
            </p>
          </div>
          <div className="card feature-card reveal">
            <span className="feat-icon amber-bg">
              <BoltIcon size={18} />
            </span>
            <h3>High-Speed Edge</h3>
            <p>
              Dijalankan pada jaringan global berkecepatan tinggi dengan latensi rendah
              untuk kebutuhan real-time.
            </p>
          </div>
          <div className="card feature-card reveal">
            <span className="feat-icon red-bg">
              <ShieldCheckIcon size={18} />
            </span>
            <h3>Open CORS &amp; HTTPS</h3>
            <p>
              Bisa langsung dipanggil dari browser, frontend web, maupun backend server
              tanpa hambatan CORS.
            </p>
          </div>
          <div className="card feature-card reveal">
            <span className="feat-icon green-bg">
              <CategoryIcon name="sparkles" size={18} />
            </span>
            <h3>100% Free, No API Key</h3>
            <p>
              Tanpa registrasi akun, tanpa kartu kredit, dan tanpa API key — langsung
              integrasikan ke project kamu.
            </p>
          </div>
        </div>
      </section>

      <section className="container pricing-section" id="pricing">
        <span className="eyebrow center eyebrow-dash">PRICING · SINGLE TIER</span>
        <h2 className="center">No surprise invoices.</h2>
        <p className="sub center">
          Gratis untuk developer, bot creator, dan project komunitas.
        </p>

        <div className="pricing-card reveal">
          <div className="pricing-top">
            <div className="pricing-title">
              <FlameIcon size={18} />
              <strong>Free Forever</strong>
            </div>
            <span className="pill-free">FREE</span>
          </div>
          <p className="pricing-desc">Akses penuh ke seluruh endpoint &amp; playground interaktif.</p>

          <div className="price-row">
            <span className="price">$0</span>
            <span className="per">/ month</span>
          </div>

          <hr className="divider" />

          <ul className="pricing-list">
            <li>
              <span className="tick">✓</span> All In One Media Downloader (TikTok, IG Reels, YT, FB, X)
            </li>
            <li>
              <span className="tick">✓</span> Tanpa API key &amp; tanpa registrasi akun
            </li>
            <li>
              <span className="tick">✓</span> Live sandbox console dengan snippet multi-bahasa
            </li>
            <li>
              <span className="tick">✓</span> Mendukung HTTP GET &amp; POST JSON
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
              Platform apa saja yang didukung All In One Downloader? <span className="chev">⌄</span>
            </summary>
            <p>
              Mendukung TikTok (Video HD No Watermark, Slideshow, Audio), Instagram
              (Reels, Post, Carousel), YouTube, Facebook, X/Twitter, Threads, Pinterest,
              dan SoundCloud dalam satu endpoint.
            </p>
          </details>
          <details className="faq-item">
            <summary>
              Apakah perlu API key atau pendaftaran? <span className="chev">⌄</span>
            </summary>
            <p>
              Tidak perlu. Semua endpoint publik langsung merespons JSON dengan header
              CORS terbuka dan tanpa autentikasi rumit.
            </p>
          </details>
          <details className="faq-item">
            <summary>
              Bahasa pemrograman apa saja yang didukung? <span className="chev">⌄</span>
            </summary>
            <p>
              Semua bahasa dan platform yang mendukung HTTP request: JavaScript/Node.js,
              Python, PHP, Go, bot WhatsApp/Telegram, maupun cURL.
            </p>
          </details>
        </div>
      </section>

      <section className="container cta-section">
        <div className="cta-banner reveal">
          <h2>Siap integrasikan ke project-mu?</h2>
          <p>
            Pilih endpoint, isi parameter, lalu uji langsung dari browser tanpa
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
              href="/endpoints?cat=Downloader"
              className="btn-ghost btn-lg"
              onClick={(e) => handleGoTo(e, '/endpoints?cat=Downloader')}
            >
              Coba All In One Downloader
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
