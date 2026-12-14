const SNIPPETS = {
  js: 'const res = await fetch("https://api.adamsnyder.my.id/api/chat?text=Hello");\nconst data = await res.json();\nconsole.log(data.result);',
  curl: 'curl -X GET "https://api.adamsnyder.my.id/api/chat?text=Hello" \\\n  -H "Accept: application/json"',
  php: '$json = file_get_contents("https://api.adamsnyder.my.id/api/status");\n$data = json_decode($json, true);\necho $data["service"];',
  shell: 'wget -qO- "https://api.adamsnyder.my.id/api/anime"'
};
window.switchCode = (lang) => {
  const box = document.getElementById('heroCode');
  if (box) box.textContent = SNIPPETS[lang] || SNIPPETS.js;
  document.querySelectorAll('.code-tab').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
};
window.copyHeroCode = () => {
  const box = document.getElementById('heroCode');
  if (box) navigator.clipboard.writeText(box.innerText);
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
  } catch (e) {}
};
document.addEventListener('DOMContentLoaded', () => {
  switchCode('js');
});