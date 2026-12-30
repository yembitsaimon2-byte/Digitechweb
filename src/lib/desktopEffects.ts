/**
 * Effets souris (desktop uniquement, pointer: fine) — chargé en import dynamique,
 * jamais téléchargé ni exécuté sur mobile.
 *  - Boutons principaux : effet magnétique léger (max 7 px), retour élastique.
 *    Utilise la propriété CSS `translate` : le `transform` des survols CSS (scale) reste intact.
 *  - Cartes de réalisations : inclinaison 3D (max 4°) via les variables --rx / --ry.
 * Délégation d'événements sur le document : fonctionne sur toutes les pages, sans re-câblage.
 */
import { gsap } from 'gsap';

const MAGNETIC = '[data-magnetic], #nav-cta, #final-cta, #final-cta-whatsapp, .hero-ctas > a, #mobile-nav-cta';
const TILT = '.work-card[data-cursor="project"], [data-tilt]';
const MAX_PULL = 7;
const MAX_TILT = 4;

export function initDesktopEffects(): () => void {
  let magnet: HTMLElement | null = null;
  const pos = new WeakMap<HTMLElement, { x: number; y: number }>();
  let tiltEl: HTMLElement | null = null;
  let tiltTarget = { rx: 0, ry: 0 };
  const tiltNow = { rx: 0, ry: 0 };
  let raf = 0;

  const setTranslate = (el: HTMLElement, p: { x: number; y: number }) => {
    el.style.translate = `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`;
  };

  const release = (el: HTMLElement) => {
    const p = pos.get(el) || { x: 0, y: 0 };
    gsap.to(p, {
      x: 0,
      y: 0,
      duration: 0.7,
      ease: 'elastic.out(1, 0.4)',
      onUpdate: () => setTranslate(el, p),
      onComplete: () => {
        el.style.translate = '';
      },
    });
  };

  const tick = () => {
    raf = 0;
    if (!tiltEl) return;
    tiltNow.rx += (tiltTarget.rx - tiltNow.rx) * 0.18;
    tiltNow.ry += (tiltTarget.ry - tiltNow.ry) * 0.18;
    tiltEl.style.setProperty('--rx', `${tiltNow.rx.toFixed(2)}deg`);
    tiltEl.style.setProperty('--ry', `${tiltNow.ry.toFixed(2)}deg`);
    const settled = Math.abs(tiltTarget.rx - tiltNow.rx) < 0.02 && Math.abs(tiltTarget.ry - tiltNow.ry) < 0.02;
    if (!settled) raf = requestAnimationFrame(tick);
    else if (tiltTarget.rx === 0 && tiltTarget.ry === 0) {
      tiltEl.style.removeProperty('--rx');
      tiltEl.style.removeProperty('--ry');
      tiltEl = null;
    }
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const target = e.target as Element | null;

    // Magnétique
    const m = target?.closest?.(MAGNETIC) as HTMLElement | null;
    if (m !== magnet) {
      if (magnet) release(magnet);
      magnet = m;
    }
    if (m) {
      const r = m.getBoundingClientRect();
      const p = pos.get(m) || { x: 0, y: 0 };
      pos.set(m, p);
      gsap.killTweensOf(p);
      const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * MAX_PULL;
      const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * MAX_PULL;
      gsap.to(p, {
        x: Math.max(-MAX_PULL, Math.min(MAX_PULL, dx)),
        y: Math.max(-MAX_PULL, Math.min(MAX_PULL, dy)),
        duration: 0.35,
        ease: 'power3.out',
        onUpdate: () => setTranslate(m, p),
      });
    }

    // Inclinaison 3D
    const t = target?.closest?.(TILT) as HTMLElement | null;
    if (t !== tiltEl && tiltEl) {
      // retour à plat de la carte quittée
      const old = tiltEl;
      old.style.removeProperty('--rx');
      old.style.removeProperty('--ry');
      tiltNow.rx = tiltNow.ry = 0;
    }
    if (t) {
      tiltEl = t;
      const r = t.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      tiltTarget = { rx: -py * 2 * MAX_TILT, ry: px * 2 * MAX_TILT };
      schedule();
    } else if (tiltEl) {
      tiltTarget = { rx: 0, ry: 0 };
      schedule();
    }
  };

  const onLeaveDoc = () => {
    if (magnet) release(magnet);
    magnet = null;
    tiltTarget = { rx: 0, ry: 0 };
    schedule();
  };

  document.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeaveDoc);
  return () => {
    document.removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeaveDoc);
    cancelAnimationFrame(raf);
  };
}
