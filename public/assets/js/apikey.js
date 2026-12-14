import { showToast } from './app.js';

function generateKey() {
  const chars = 'abcdef0123456789';
  let rand = '';
  for (let i = 0; i < 24; i++) rand += chars[Math.floor(Math.random() * chars.length)];
  return 'snyd_live_' + rand;
}

window.createNewKey = () => {
  const key = generateKey();
  localStorage.setItem('snyder_api_key', key);
  const el = document.getElementById('keyDisplay');
  if (el) el.textContent = key;
  showToast('🔑 API Key baru berhasil dibuat!');
};

window.copyKey = () => {
  const el = document.getElementById('keyDisplay');
  if (!el) return;
  navigator.clipboard?.writeText(el.textContent);
  showToast('✅ API Key disalin!');
};

window.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('snyder_api_key') || 'snyd_live_demo9f8e7d6c5b4a3210';
  const el = document.getElementById('keyDisplay');
  if (el) el.textContent = saved;
});