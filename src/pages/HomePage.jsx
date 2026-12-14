import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRightIcon,
  ActivityIcon,
  BoltIcon,
  CopyIcon,
  CodeBracketsIcon,
  ServerIcon,
  ClockIcon,
  PlugIcon,
  ShieldCheckIcon,
  FlameIcon,
  MessageCircleIcon,
  CategoryIcon
} from '../components/Icons.jsx';

const HERO_SNIPPETS = {
  js: {
    plain: `// Javascript · Fetch API\nconst res = await fetch("https://api.adamsnyder.my.id/api/chat?text=Hello");\nconst data = await res.json();\nconsole.log(data.result);`,
    render: () => (
      <>
        <span className="ln">1</span> <span className="cm">// Javascript · Fetch API</span>
        {'\n'}
        <span className="ln">2</span> <span className="kw">const</span> res = <span className="kw">await</span>{' '}
        <span className="fn">fetch</span>(
        <span className="str">"https://api.adamsnyder.my.id/api/chat?text=Hello"</span>);
        {'\n'}
        <span className="ln">3</span> <span className="kw">const</span> data = <span className="kw">await</span> res.
        <span className="fn">json</span>();
        {'\n'}
        <span className="ln">4</span> console.<span className="fn">log</span>(data.result);
      </>
    )
  },
  curl: {
    plain: `# cURL · Terminal\ncurl -X GET "https://api.adamsnyder.my.id/api/chat?text=Hello" \\\n  -H "Accept: application/json"`,
    render: () => (
      <>
        <span className="ln">1</span> <span className="cm"># cURL · Terminal</span>
        {'\n'}
        <span className="ln">2</span> curl -X GET{' '}
        <span className="str">"https://api.adamsnyder.my.id/api/chat?text=Hello"</span> \{'\n'}
        <span className="ln">3</span>   -H <span className="str">"Accept: application/json"</span>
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
  },
  shell: {
    plain: `# Shell · wget\nwget -qO- "https://api.adamsnyder.my.id/api/anime"`,
    render: () => (
      <>
        <span className="ln">1</span> <span className="cm"># Shell · wget</span>
        {'\n'}
        <span className="ln">2</span> wget -qO-{' '}
        <span className="str">"https://api.adamsnyder.my.id/api/anime"</span>
      </>
    )
  }
};

function CountUp({ target, prefix = '', suffix = '' }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let cur = 0;
    const step = target / 38;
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
      { threshold: 0.12 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const handleCopyHero = () => {
    const current = HERO_SNIPPETS[codeLang] || HERO_SNIPPETS.js;
    navigator.clipboard?.writeText(current.plain);
    onToast('Snippet disalin ke clipboard');
  };

  const handleGoEndpoints = (e) => {
    e.preventDefault();
    navigate('/endpoints');
  };

  return (
    <main ref={mainRef}>
      <section className="hero-wrap">
        <div className="container hero">
          <div className="hero-left">
            <div className="status-pill">
              <span className="dot"></span>
              <span>All systems operational</span>
              <span className="pill-free">FREE</span>
            </div>
            <h1>
              The API portal
              <br />
              built for <span className="accent">builders.</span>
            </h1>
            <p className="hero-desc">
              Endpoint API gratis #1 yang siap pakai buat project website, bot, dan lainnya.
              Download, AI, Tools, Canvas — semua sudah ada di{' '}
              <strong>api.adamsnyder.my.id</strong>.
            </p>
            <div className="hero-cta">
              <a href="/endpoints" className="btn-primary btn-lg" onClick={handleGoEndpoints}>
                Explore Endpoints
                <ArrowRightIcon size={15} />
              </a>
              <button type="button" className="btn-secondary btn-lg" onClick={onPingLive}>
                <ActivityIcon size={15} />
                Test Live /api/status
              </button>
            </div>
            <div className="trust-row">
              <span>
                <i className="check">✓</i> No credit card
              </span>
              <span>
                <i className="check">✓</i> No API key required
              </span>
              <span>
                <i className="check">✓</i> &lt;200ms latency
              </span>
            </div>
          </div>

          <div className="hero-right">
            <div className="code-card">
              <div className="float-badge float-tl">
                <span className="fb-icon green-bg">
                  <BoltIcon size={14} />
                </span>
                <div>
                  <strong>{liveStatus ? `${liveStatus.ms}ms` : '142ms'}</strong>
                  <small>response time</small>
                </div>
              </div>

              <div className="code-tabs">
                <div className="tabs-left">
                  {[
                    { id: 'js', label: 'fetch.js' },
                    { id: 'curl', label: 'curl' },
                    { id: 'php', label: 'curl.php' },
                    { id: 'shell', label: 'shell' }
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
                <button type="button" className="copy-btn" onClick={handleCopyHero}>
                  <CopyIcon size={13} />
                  Copy
                </button>
              </div>

              <pre className="code-body">{(HERO_SNIPPETS[codeLang] || HERO_SNIPPETS.js).render()}</pre>

              <div className="code-response">
                <div className="resp-head">
                  <span>RESPONSE</span>
                  <span className="status-200">● 200 OK</span>
                </div>
                {liveStatus ? (
                  <pre>{JSON.stringify(liveStatus.data, null, 2)}</pre>
                ) : (
                  <pre>
                    {'{\n  '}
                    <span className="str-key">"status"</span>: <span className="bool">true</span>,
                    {'\n  '}
                    <span className="str-key">"result"</span>:{' '}
                    <span className="str">"Hello! How can I help you today?"</span>
                    {'\n}'}
                  </pre>
                )}
              </div>

              <div className="float-badge float-br">
                <span className="fb-icon amber-bg">
                  <CodeBracketsIcon size={14} />
                </span>
                <div>
                  <strong>142+ endpoints</strong>
                  <small>ready to call</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="ticker-bar">
        <div className="ticker-track">
          <span><i className="dot"></i> GET /api/chat <b>200</b></span>
          <span><i className="dot"></i> GET /api/music <b>200</b></span>
          <span><i className="dot"></i> GET /api/tools?action=sha256 <b>200</b></span>
          <span><i className="dot"></i> GET /api/downloader <b>200</b></span>
          <span><i className="dot"></i> GET /api/anime <b>200</b></span>
          <span><i className="dot"></i> GET /api/canvas <b>200</b></span>
          <span><i className="dot"></i> GET /api/random <b>200</b></span>
          <span><i className="dot"></i> GET /api/status <b>200</b></span>
          <span><i className="dot"></i> GET /api/chat <b>200</b></span>
          <span><i className="dot"></i> GET /api/music <b>200</b></span>
          <span><i className="dot"></i> GET /api/tools?action=sha256 <b>200</b></span>
          <span><i className="dot"></i> GET /api/downloader <b>200</b></span>
        </div>
      </div>

      <section className="container stats-section" id="stats">
        <div className="stats-grid">
          <div className="card stat-card reveal">
            <span className="stat-icon green-bg">
              <ActivityIcon size={18} />
            </span>
            <CountUp target={50} suffix="K+" />
            <strong>Total requests</strong>
            <p>Successful hits logged monthly</p>
          </div>
          <div className="card stat-card reveal">
            <span className="stat-icon blue-bg">
              <ServerIcon size={18} />
            </span>
            <CountUp target={99.9} suffix="%" />
            <strong>System uptime</strong>
            <p>Consistent operational status</p>
          </div>
          <div className="card stat-card reveal">
            <span className="stat-icon red-bg">
              <ClockIcon size={18} />
            </span>
            <CountUp target={200} prefix="<" suffix="ms" />
            <strong>Avg latency</strong>
            <p>Hyper-fast response metrics</p>
          </div>
          <div className="card stat-card reveal">
            <span className="stat-icon amber-bg">
              <PlugIcon size={18} />
            </span>
            <CountUp target={142} suffix="+" />
            <strong>Live endpoints</strong>
            <p>Fully-operational developer APIs</p>
          </div>
        </div>
      </section>

      <section className="container advantages-section" id="advantages">
        <div className="adv-left">
          <span className="eyebrow eyebrow-dash">SNYDER ADVANTAGES</span>
          <h2>
            Built for speed,
            <br />
            styled for
            <br />
            power.
          </h2>
          <p>
            Everything a full-stack developer expects from a next-gen API portal,
            packed into one streamlined sandbox.
          </p>
          <a href="/endpoints" className="btn-dark" onClick={handleGoEndpoints}>
            Lihat semua endpoint
            <ArrowRightIcon size={15} />
          </a>
        </div>

        <div className="adv-grid">
          <div className="card feature-card reveal">
            <span className="feat-icon purple-bg">&lt;/&gt;</span>
            <h3>Clean REST layers</h3>
            <p>
              Consistent JSON responses, clear query parameters, and predictable outputs.
              Integrate in minutes, not days.
            </p>
          </div>
          <div className="card feature-card reveal">
            <span className="feat-icon amber-bg">
              <BoltIcon size={18} />
            </span>
            <h3>Hyper-speed channels</h3>
            <p>
              Under 200ms average latency, served from fast edge clusters engineered to
              handle heavy request bursts.
            </p>
          </div>
          <div className="card feature-card reveal">
            <span className="feat-icon red-bg">
              <ShieldCheckIcon size={18} />
            </span>
            <h3>Reliable &amp; secure</h3>
            <p>
              SSL everywhere with open CORS. No API key required for standard endpoints —
              langsung panggil.
            </p>
          </div>
          <div className="card feature-card reveal">
            <span className="feat-icon green-bg">
              <CategoryIcon name="sparkles" size={18} />
            </span>
            <h3>Indie &amp; free forever</h3>
            <p>
              No credit card prompts, no monthly invoices, no API key, no trial gates. Test
              or deploy straight from your shell.
            </p>
          </div>
        </div>
      </section>

      <section className="container pricing-section" id="pricing">
        <span className="eyebrow center eyebrow-dash">PRICING · SINGLE TIER</span>
        <h2 className="center">No surprise invoices.</h2>
        <p className="sub center">
          One transparent plan for hobbyists, indie developers, and system designers.
        </p>

        <div className="pricing-card reveal">
          <div className="pricing-top">
            <div className="pricing-title">
              <FlameIcon size={18} />
              <strong>Free Forever</strong>
            </div>
            <span className="pill-free">FREE</span>
          </div>
          <p className="pricing-desc">For developers, students, and teams of any size.</p>

          <div className="price-row">
            <span className="price">$0</span>
            <span className="per">/ month</span>
          </div>

          <hr className="divider" />

          <ul className="pricing-list">
            <li>
              <span className="tick">✓</span> Unlimited API execution requests
            </li>
            <li>
              <span className="tick">✓</span> Full access to all catalog categories
            </li>
            <li>
              <span className="tick">✓</span> No API keys required — completely open
            </li>
            <li>
              <span className="tick">✓</span> Real-time sandboxed playground console
            </li>
          </ul>

          <a href="/endpoints" className="btn-primary btn-full" onClick={handleGoEndpoints}>
            Start building now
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
              What is Snyder API? <span className="chev">⌄</span>
            </summary>
            <p>
              SnyderAPI adalah lapisan REST API gratis yang berjalan di cloud edge pada
              domain api.adamsnyder.my.id untuk kebutuhan AI, tools, media, dan utilitas
              developer.
            </p>
          </details>
          <details className="faq-item">
            <summary>
              Is it really free? <span className="chev">⌄</span>
            </summary>
            <p>
              Ya, gratis tanpa kartu kredit, tanpa tagihan bulanan, dan tanpa API key.
              Semua endpoint standar bisa dipanggil langsung.
            </p>
          </details>
          <details className="faq-item">
            <summary>
              Which languages are supported? <span className="chev">⌄</span>
            </summary>
            <p>
              Semua bahasa yang mendukung HTTP request: JavaScript, PHP, Python, Go,
              Shell/cURL, dan lainnya.
            </p>
          </details>
        </div>
      </section>

      <section className="container cta-section">
        <div className="cta-banner reveal">
          <h2>Siap membangun sesuatu?</h2>
          <p>
            Pilih endpoint, isi parameter, lalu eksekusi langsung dari browser. Tanpa
            install apa pun.
          </p>
          <div className="cta-buttons">
            <a href="/endpoints" className="btn-primary btn-lg" onClick={handleGoEndpoints}>
              Buka Playground →
            </a>
            <a
              href="https://wa.me/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost btn-lg"
            >
              <MessageCircleIcon size={15} />
              Saluran WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
