import React, { useState, useMemo } from 'react';
import {
  ChevronDownIcon,
  PlayIcon,
  CopyIcon,
  CheckIcon
} from './Icons.jsx';

function getDisplayOrigin() {
  if (typeof window === 'undefined') return 'https://api.adamsnyder.my.id';
  const { origin, protocol } = window.location;
  if (origin.includes('localhost') || origin.includes('127.') || protocol === 'file:') {
    return 'https://api.adamsnyder.my.id';
  }
  return origin;
}

export default function EndpointCard({ ep, isOpen, onToggle, onToast }) {
  const [paramValues, setParamValues] = useState(() => {
    const init = {};
    ep.params.forEach((p) => {
      init[p.name] = p.defaultValue ?? '';
    });
    return init;
  });
  const [lang, setLang] = useState('js');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [responseState, setResponseState] = useState(null);

  const queryString = useMemo(() => {
    const qs = new URLSearchParams();
    ep.params.forEach((p) => {
      const val = paramValues[p.name] ?? '';
      if (val !== '') qs.append(p.name, val);
    });
    return qs.toString();
  }, [ep.params, paramValues]);

  const fullUrl = useMemo(() => {
    const origin = getDisplayOrigin();
    return `${origin}${ep.path}${queryString ? `?${queryString}` : ''}`;
  }, [ep.path, queryString]);

  const localPath = `${ep.path}${queryString ? `?${queryString}` : ''}`;

  const snippet = useMemo(() => {
    if (lang === 'curl') {
      return `curl -X GET "${fullUrl}" \\\n  -H "Accept: application/json"`;
    }
    if (lang === 'php') {
      return `<?php\n$res = file_get_contents("${fullUrl}");\necho $res;`;
    }
    return `const res = await fetch("${localPath}");\nconst data = await res.json();\nconsole.log(data);`;
  }, [lang, fullUrl, localPath]);

  const handleParamChange = (name, value) => {
    setParamValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(fullUrl);
    setCopiedUrl(true);
    onToast('URL berhasil disalin');
    setTimeout(() => setCopiedUrl(false), 1500);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(snippet);
    setCopiedCode(true);
    onToast('Kode integrasi disalin');
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const handleExecute = async () => {
    setLoading(true);
    setResponseState({ meta: '...', body: 'Mengirim request...' });
    const t0 = performance.now();
    try {
      const res = await fetch(localPath);
      const data = await res.json();
      const ms = Math.round(performance.now() - t0);
      setResponseState({
        meta: `${res.status} OK · ${ms}ms`,
        body: JSON.stringify(data, null, 2)
      });
    } catch (err) {
      setResponseState({
        meta: 'ERROR',
        body: JSON.stringify({ status: false, error: err.message }, null, 2)
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`ep-item ${isOpen ? 'open' : ''}`}>
      <button type="button" className="ep-summary" onClick={onToggle}>
        <div style={{ minWidth: 0 }}>
          <div className="ep-method-row">
            <span className="method-badge">{ep.method}</span>
            <strong className="ep-title">{ep.name}</strong>
          </div>
          <code className="ep-path">{ep.path}</code>
          <p className="ep-desc">{ep.description}</p>
        </div>
        <span className="ep-expand-btn">
          <ChevronDownIcon size={15} />
        </span>
      </button>

      {isOpen && (
        <div className="ep-body">
          <div className="step-row">
            <div className="step-num">1</div>
            <div className="step-content">
              <div className="step-title">
                Request <small>· JSON output</small>
              </div>
              <div className="url-bar">
                <div className="url-preview">
                  <span className="get-tag">GET</span>
                  <span>{fullUrl}</span>
                </div>
                <button
                  type="button"
                  className={`btn-copy-url ${copiedUrl ? 'copied' : ''}`}
                  onClick={handleCopyUrl}
                >
                  {copiedUrl ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  {copiedUrl ? 'Tersalin' : 'Salin URL'}
                </button>
              </div>
            </div>
          </div>

          <div className="step-row">
            <div className="step-num">2</div>
            <div className="step-content">
              <div className="step-title">
                Parameter <small>· {ep.params.length} field</small>
              </div>

              {ep.params.length > 0 ? (
                ep.params.map((p) => (
                  <div className="param-block" key={p.name}>
                    <div className="param-head">
                      <label className="param-name" htmlFor={`inp_${ep.id}_${p.name}`}>
                        {p.name}
                        {p.required ? ' *' : ''}
                      </label>
                      <span className="param-type">{p.type || 'string'}</span>
                    </div>

                    {Array.isArray(p.options) && p.options.length > 0 ? (
                      <select
                        id={`inp_${ep.id}_${p.name}`}
                        className="param-input param-select"
                        value={paramValues[p.name] ?? ''}
                        onChange={(e) => handleParamChange(p.name, e.target.value)}
                      >
                        {p.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`inp_${ep.id}_${p.name}`}
                        className="param-input"
                        value={paramValues[p.name] ?? ''}
                        onChange={(e) => handleParamChange(p.name, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleExecute();
                        }}
                      />
                    )}

                    {p.helper && <div className="param-helper">{p.helper}</div>}
                  </div>
                ))
              ) : (
                <div className="empty-cat" style={{ marginBottom: '10px' }}>
                  Tanpa parameter. Langsung eksekusi.
                </div>
              )}

              <div className="exec-row">
                <button
                  type="button"
                  className="btn-execute"
                  onClick={handleExecute}
                  disabled={loading}
                >
                  <PlayIcon size={14} />
                  {loading ? 'Executing...' : 'Execute Request'}
                </button>
                <span className="exec-hint">Tekan Enter di field untuk eksekusi</span>
              </div>

              {responseState && (
                <div className="response-box">
                  <div className="response-meta">
                    <span>LIVE RESPONSE</span>
                    <span className="method-badge">{responseState.meta}</span>
                  </div>
                  <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {responseState.body}
                  </pre>
                </div>
              )}
            </div>
          </div>

          <div className="step-row" style={{ marginBottom: 0 }}>
            <div className="step-num">3</div>
            <div className="step-content">
              <div className="step-title">Kode integrasi</div>
              <div className="code-tabs">
                {[
                  { id: 'js', label: 'fetch.js' },
                  { id: 'curl', label: 'curl' },
                  { id: 'php', label: 'php' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`code-tab-btn ${lang === t.id ? 'active' : ''}`}
                    onClick={() => setLang(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="code-pre">
                <button
                  type="button"
                  className={`code-copy-mini ${copiedCode ? 'copied' : ''}`}
                  onClick={handleCopyCode}
                >
                  {copiedCode ? 'Copied!' : 'Copy'}
                </button>
                <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{snippet}</pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
