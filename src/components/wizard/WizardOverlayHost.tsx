'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';

const loadWizard = () => import('./ProjectWizard');
const ProjectWizard = dynamic(loadWizard, { ssr: false });

const STATE_FLAG = 'dwProjectWizard';

function isWizardEntry(): boolean {
  const s = window.history.state as Record<string, unknown> | null;
  return !!s && s[STATE_FLAG] === true && window.location.pathname === '/contact';
}

/**
 * Ouvre le parcours « Démarrer un projet » en surcouche plein écran
 * pour tous les liens internes vers /contact (hors page /contact elle-même).
 * L'URL passe à /contact (history.pushState) : le bouton retour du téléphone ferme l'overlay.
 */
export default function WizardOverlayHost() {
  const [open, setOpen] = useState(false);
  const originRef = useRef('/');
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Précharge le parcours quand le navigateur est inactif
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const run = () => void loadWizard();
    if (w.requestIdleCallback) w.requestIdleCallback(run);
    else window.setTimeout(run, 2500);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target as Element | null;
      const a = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.hasAttribute('data-no-wizard')) return;
      if (a.closest('[data-project-wizard]')) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || url.pathname !== '/contact') return;
      if (window.location.pathname === '/contact') return; // la page gère déjà le parcours

      e.preventDefault();
      e.stopPropagation();
      originRef.current = window.location.pathname + window.location.search;
      returnFocusRef.current = a;
      window.history.pushState({ [STATE_FLAG]: true }, '', '/contact');
      setOpen(true);
    };

    const onPop = () => {
      setOpen(isWizardEntry());
    };

    window.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  // Restaure le focus sur le bouton d'origine à la fermeture
  useEffect(() => {
    if (open) return;
    const el = returnFocusRef.current;
    if (el && document.contains(el)) el.focus({ preventScroll: true });
  }, [open]);

  const close = useCallback(() => {
    if (isWizardEntry()) {
      window.history.back(); // popstate referme l'overlay
    } else {
      setOpen(false);
    }
  }, []);

  return (
    <AnimatePresence>
      {open && <ProjectWizard key="wizard" mode="overlay" origin={originRef.current} onClose={close} />}
    </AnimatePresence>
  );
}
