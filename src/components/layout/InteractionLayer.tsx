'use client';

import { useEffect } from 'react';

/**
 * Réactions au curseur / au toucher, actives sur tout le site.
 * - Toucher (pointer: coarse) : halo « ripple » discret qui part du point touché (300 ms) ;
 *   la pression (scale 0.97 / 0.98) est en CSS (:active) pour un retour immédiat.
 * - Souris (pointer: fine) : src/lib/desktopEffects.ts est chargé en dynamique (magnétique, inclinaison 3D).
 *   Rien de tout cela n'est téléchargé ni exécuté sur un téléphone.
 */
const RIPPLE = '.btn-primary, .btn-ghost, .btn-whatsapp-outline, .offer-cta';

export default function InteractionLayer() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    if (coarse) {
      // iOS n'applique :active qu'avec un écouteur tactile sur la page
      const noop = () => {};
      const onDown = (e: PointerEvent) => {
        if (reduce || e.pointerType === 'mouse') return;
        const btn = (e.target as Element | null)?.closest?.(RIPPLE) as HTMLElement | null;
        if (!btn) return;
        const r = btn.getBoundingClientRect();
        const size = Math.max(r.width, r.height) * 2;
        const dot = document.createElement('span');
        dot.className = 'tap-ripple';
        dot.setAttribute('aria-hidden', 'true');
        dot.style.width = dot.style.height = `${size}px`;
        dot.style.left = `${e.clientX - r.left - size / 2}px`;
        dot.style.top = `${e.clientY - r.top - size / 2}px`;
        btn.appendChild(dot);
        window.setTimeout(() => dot.remove(), 360);
      };
      document.addEventListener('touchstart', noop, { passive: true });
      document.addEventListener('pointerdown', onDown, { passive: true });
      cleanup = () => {
        document.removeEventListener('touchstart', noop);
        document.removeEventListener('pointerdown', onDown);
      };
    } else if (fine && !reduce) {
      import('@/lib/desktopEffects').then(({ initDesktopEffects }) => {
        if (!cancelled) cleanup = initDesktopEffects();
      });
    }

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return null;
}
