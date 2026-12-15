import { useEffect } from 'react';

/**
 * Global, delegated pointer effects (one listener each, no per-card state):
 *  - `.spot`     → sets --mx / --my so the CSS spotlight follows the cursor
 *  - buttons     → material-style ripple on press
 */
export default function usePointerEffects() {
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;

    let frame = 0;
    let lastEvent = null;

    const onMove = (e) => {
      lastEvent = e;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const target = lastEvent?.target;
        if (!(target instanceof Element)) return;
        const spot = target.closest('.spot');
        if (!spot) return;
        const rect = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', `${lastEvent.clientX - rect.left}px`);
        spot.style.setProperty('--my', `${lastEvent.clientY - rect.top}px`);
      });
    };

    const onDown = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const btn = target.closest('.btn-primary, .btn-secondary, .btn-execute, .btn-copy-url, .copy-btn, .btn-status-pill');
      if (!btn || btn.disabled) return;
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ink = document.createElement('span');
      ink.className = 'ripple';
      ink.style.width = ink.style.height = `${size}px`;
      ink.style.left = `${e.clientX - rect.left - size / 2}px`;
      ink.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(ink);
      window.setTimeout(() => ink.remove(), 600);
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerdown', onDown, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerdown', onDown);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
}
