'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { getLenis } from '@/hooks/useLenis';
import { usePremiumMotion } from '@/hooks/usePremiumMotion';
import { hasNavigated, isMobileViewport, prefersReducedMotion, reveal } from '@/lib/pageTransition';

/**
 * Remonté à chaque navigation interne (App Router).
 * - Premier chargement : rien (l'écran de chargement s'en charge).
 * - Navigation : retour en haut, le rideau se relève et le contenu monte légèrement (y 16px -> 0).
 * - « Réduire les animations » : simple fondu court.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  usePremiumMotion(ref);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !hasNavigated()) return;

    if (!window.location.hash) {
      getLenis()?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
    }

    const reduce = prefersReducedMotion();
    const mobile = isMobileViewport();
    const tween = reduce
      ? gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power1.out', clearProps: 'opacity' })
      : gsap.fromTo(
          el,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: mobile ? 0.32 : 0.45,
            delay: 0.05,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          }
        );
    requestAnimationFrame(() => reveal());
    return () => {
      // Interrompue (navigation rapide, remontage) : ne jamais laisser la page à opacity 0
      tween.kill();
      gsap.set(el, { clearProps: 'transform,opacity' });
    };
  }, []);

  return <div ref={ref}>{children}</div>;
}
