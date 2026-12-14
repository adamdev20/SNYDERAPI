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
  const initialValues = useMemo(() => {
    const init = {};
    ep.params.forEach((p) => {
      init[p.name] = p.defaultValue ?? '';
    });
    return init;
  }, [ep.params]);

  const [paramValues, setParamValues] = useState(initialValues);
  const [lang, setLang] = useState('js');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedResp, setCopiedResp] = useState(false);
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
      return `curl -s "${fullUrl}" \\\n  -H "Accept: application/json"`;
    }
    if (lang === 'py') {
      return `import requests\n\nres = requests.get("${fullUrl}")\nprint(res.json())`;
    }
    if (lang === 'php') {
      return `<?php\n$res = file_get_contents("${fullUrl}");\n$data = json_decode($res, true);\nprint_r($data);`;
    }
    return `const res = await fetch("${fullUrl}");\nconst data = await res.json();\nconsole.log(data);`;
  }, [lang, fullUrl]);

  const handleParamChange = (name, value) => {
    setParamValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleResetParams = () => {
    setParamValues(initialValues);
    onToast('Parameter di-reset ke default');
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

  const handleCopyResp = () => {
    if (!responseState?.body) return;
    navigator.clipboard?.writeText(responseState.body);
    setCopiedResp(true);
    onToast('JSON response disalin');
    setTimeout(() => setCopiedResp(false), 1500);
  };

  const handleExecute = async () => {
    setLoading(true);
    setResponseState({ ok: true, meta: '...', body: 'Mengirim request...' });
    const t0 = performance.now();
    try {
      const res = await fetch(localPath, {
        headers: { Accept: 'application/json' }
      });
      const rawText = await res.text();
      const ms = Math.round(performance.now() - t0);
      let data;
      try {
        data = JSON.parse(rawText);
      } catch {
        const preview = rawText.trim().slice(0, 120);
        throw new Error(
          `Server mengembalikan non-JSON (HTTP ${res.status}). Preview: ${preview}`
        );
      }
      setResponseState({
        ok: res.ok && data?.status !== false,
        meta: `${res.status} ${res.ok ? 'OK' : 'ERR'} · ${ms}ms`,
        body: JSON.stringify(data, null, 2)
      });
    } catch (err) {
      setResponseState({
        ok: false,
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
                Request URL <small>· JSON output</small>
              </div>
              <div className="url-bar">
                <div className="url-preview">
                  <span className="get-tag">{ep.method}</span>
                  <span>{fullUrl}</span>
                </div>
                <div className="url-actions">
                  <button
                    type="button"
                    className={`btn-copy-url ${copiedUrl ? 'copied' : ''}`}
                    onClick={handleCopyUrl}
                  >
                    {copiedUrl ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                    {copiedUrl ? 'Tersalin' : 'Salin URL'}
                  </button>
                  <a
                    href={localPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-copy-url"
                    title="Buka response JSON di tab baru"
                  >
                    Buka ↗
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="step-row">
            <div className="step-num">2</div>
            <div className="step-content">
              <div className="step-title-row">
                <div className="step-title" style={{ marginBottom: 0 }}>
                  Parameter <small>· {ep.params.length} field</small>
                </div>
                {ep.params.length > 0 && (
                  <button
                    type="button"
                    className="btn-reset-mini"
                    onClick={handleResetParams}
                  >
                    Reset default
                  </button>
                )}
              </div>

              {ep.params.length > 0 ? (
                ep.params.map((p) => (
                  <div className="param-block" key={p.name}>
                    <div className="param-head">
                      <label className="param-name" htmlFor={`inp_${ep.id}_${p.name}`}>
                        {p.name}
                        {p.required && <span className="req-tag">required</span>}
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
                        placeholder={p.defaultValue || `Masukkan ${p.name}...`}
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
                  Tanpa parameter. Langsung klik tombol di bawah untuk eksekusi.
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
                    <div className="resp-actions">
                      <span
                        className={`method-badge ${responseState.ok ? '' : 'err-badge'}`}
                      >
                        {responseState.meta}
                      </span>
                      <button
                        type="button"
                        className="resp-mini-btn"
                        onClick={handleCopyResp}
                      >
                        {copiedResp ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        className="resp-mini-btn"
                        onClick={() => setResponseState(null)}
                      >
                        Clear
                      </button>
                    </div>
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
                  { id: 'curl', label: 'cURL' },
                  { id: 'py', label: 'Python' },
                  { id: 'php', label: 'PHP' }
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
