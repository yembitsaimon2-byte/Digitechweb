'use client';

/**
 * Transitions entre pages : état partagé entre le rideau (persistant, dans le layout)
 * et src/app/template.tsx (remonté à chaque navigation).
 */
import { gsap } from '@/lib/gsap';

let curtainEl: HTMLElement | null = null;
let covered = false;
let navigated = false;
let safety = 0;

export const isMobileViewport = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function registerCurtain(el: HTMLElement | null) {
  curtainEl = el;
}

/** Une navigation interne a eu lieu depuis le premier chargement (lien ou bouton retour). */
export function markNavigated() {
  navigated = true;
}
export function hasNavigated() {
  return navigated;
}

/** Sortie : le rideau monte depuis le bas et couvre l'écran, puis `then` lance la navigation. */
export function coverThen(then: () => void) {
  navigated = true;
  if (!curtainEl || prefersReducedMotion()) {
    then();
    return;
  }
  const mobile = isMobileViewport();
  covered = true;
  gsap.killTweensOf(curtainEl);
  gsap.set(curtainEl, { visibility: 'visible', yPercent: 100, willChange: 'transform' });
  gsap.to(curtainEl, {
    yPercent: 0,
    duration: mobile ? 0.22 : 0.35,
    ease: 'expo.in',
    onComplete: then,
  });
  // Jamais d'écran bloqué : si la page n'arrive pas, on ouvre quand même
  window.clearTimeout(safety);
  safety = window.setTimeout(() => reveal(), 2500);
}

/** Entrée : le rideau continue vers le haut et découvre la nouvelle page. */
export function reveal(): boolean {
  window.clearTimeout(safety);
  if (!curtainEl || !covered) return false;
  covered = false;
  const mobile = isMobileViewport();
  gsap.to(curtainEl, {
    yPercent: -100,
    duration: mobile ? 0.32 : 0.45,
    ease: 'expo.out',
    onComplete: () => {
      if (curtainEl) gsap.set(curtainEl, { visibility: 'hidden', willChange: 'auto' });
    },
  });
  return true;
}
