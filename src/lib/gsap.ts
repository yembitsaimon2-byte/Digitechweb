'use client';

/**
 * DIGITECH WEB — GSAP initialization
 * Registre des plugins GSAP côté client immédiatement à l'import.
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);

  // Configuration globale GSAP
  gsap.defaults({
    ease: 'power3.out',
    duration: 0.8,
  });

  // ScrollTrigger defaults
  ScrollTrigger.defaults({
    toggleActions: 'play none none none',
  });
  // Mobile : pas de recalcul quand la barre d'adresse apparaît / disparaît (aucun saut)
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Rafraîchissement après chargement des polices, des images / vidéos, de l'écran de chargement
  // et au changement d'orientation
  const refresh = () => ScrollTrigger.refresh();
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(refresh);
  }
  if (document.readyState === 'complete') setTimeout(refresh, 0);
  else window.addEventListener('load', refresh, { once: true });
  window.addEventListener('dw-loader-fini', refresh);
  window.addEventListener('orientationchange', () => setTimeout(refresh, 300));
}

export function initGSAP() {
  if (typeof window === 'undefined') return;
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger };
export default gsap;
