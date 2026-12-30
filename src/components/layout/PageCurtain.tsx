'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { coverThen, markNavigated, registerCurtain } from '@/lib/pageTransition';

/**
 * Rideau des transitions entre pages (#0A0A0A + fin trait accent).
 * Intercepte les liens internes : rideau qui couvre (sortie), puis navigation ;
 * src/app/template.tsx le relève à l'arrivée de la nouvelle page (entrée).
 * Ignore : nouvel onglet, liens externes, ancres de la même page, /contact (overlay du ProjectWizard).
 */
export default function PageCurtain() {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    registerCurtain(ref.current);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.hasAttribute('download') || a.dataset.noTransition !== undefined) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === '/contact') return; // ouvert en overlay par WizardOverlayHost
      // Même page (ancre ou lien vers soi-même) : pas de rideau
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      e.preventDefault();
      // Le menu mobile se ferme proprement pendant que le rideau monte
      window.dispatchEvent(new Event('dw-close-menu'));
      const href = url.pathname + url.search + url.hash;
      coverThen(() => router.push(href));
    };
    const onPop = () => markNavigated();

    // Phase de capture : avant <Link> de Next, qui annule lui-même le clic puis navigue sans attendre
    window.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPop);
    return () => {
      registerCurtain(null);
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPop);
    };
  }, [router]);

  return (
    <div ref={ref} className="page-curtain" aria-hidden="true">
      <style>{`
        .page-curtain {
          position: fixed;
          inset: 0;
          z-index: 9990;
          background: #0A0A0A;
          visibility: hidden;
          pointer-events: none;
        }
        .page-curtain::before,
        .page-curtain::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          height: 2px;
          background: #C8F04A;
          box-shadow: 0 0 18px rgba(200, 240, 74, 0.45);
        }
        .page-curtain::before { top: 0; }
        .page-curtain::after { bottom: 0; }
      `}</style>
    </div>
  );
}
