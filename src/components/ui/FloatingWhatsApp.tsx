'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getWhatsAppUrl, WHATSAPP_MESSAGES } from '@/config/offres';
import { trackWhatsAppClick } from '@/lib/tracking';

/** Éléments que le bouton ne doit jamais recouvrir : tout ce qui est cliquable et le pied de page. */
const AVOID_SELECTOR = 'footer, a[href], button, input, select, textarea, [role="button"], [data-avoid-fab]';

/**
 * FloatingWhatsApp — bouton rond 56px en bas à droite, sur toutes les pages.
 * - Apparaît en douceur après 2 s ou 300 px de défilement.
 * - Masqué sur /contact, donc aussi pendant que le ProjectWizard est ouvert
 *   (l'overlay passe l'URL à /contact).
 * - Se retire tant qu'il recouvrirait un lien, un bouton ou le pied de page.
 * - Petite pulsation toutes les 8 s ; respecte env(safe-area-inset-bottom).
 */
export default function FloatingWhatsApp() {
  const pathname = usePathname();
  const isContactPage = pathname === '/contact';
  const btnRef = useRef<HTMLAnchorElement>(null);
  const [ready, setReady] = useState(false);
  const [blocked, setBlocked] = useState(false);

  // Apparition : 2 s ou 300 px de défilement
  useEffect(() => {
    if (isContactPage) return;
    if (window.scrollY > 300) {
      setReady(true);
      return;
    }
    const timer = window.setTimeout(() => setReady(true), 2000);
    const onScroll = () => {
      if (window.scrollY > 300) setReady(true);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isContactPage]);

  // Jamais par-dessus un lien, un bouton ou le pied de page.
  // Contrôle léger : test de quelques points sous le bouton (elementsFromPoint),
  // uniquement au défilement, au redimensionnement et après un clic.
  useEffect(() => {
    if (isContactPage || !ready) return;
    let raf = 0;
    let clickTimer = 0;
    let settleTimer = 0;
    const check = () => {
      raf = 0;
      const btn = btnRef.current;
      if (!btn) return;
      const pad = 10;
      const b = btn.getBoundingClientRect();
      const steps = 5;
      let hit = false;
      outer: for (let ix = 0; ix < steps; ix++) {
        for (let iy = 0; iy < steps; iy++) {
          const x = b.left - pad + ((b.width + pad * 2) * ix) / (steps - 1);
          const y = b.top - pad + ((b.height + pad * 2) * iy) / (steps - 1);
          for (const el of document.elementsFromPoint(x, y)) {
            if (el === btn || btn.contains(el)) continue;
            if (el.closest(AVOID_SELECTOR)) {
              hit = true;
              break outer;
            }
          }
        }
      }
      setBlocked((prev) => (prev === hit ? prev : hit));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    // Re-contrôle quand le défilement s'arrête (les contenus finissent leur animation d'entrée)
    const onScroll = () => {
      schedule();
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(schedule, 900);
    };
    const onClick = () => {
      clearTimeout(clickTimer);
      clickTimer = window.setTimeout(onScroll, 450); // onglets, contenus qui changent
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('click', onClick, true);
    schedule();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('click', onClick, true);
      clearTimeout(clickTimer);
      clearTimeout(settleTimer);
      cancelAnimationFrame(raf);
    };
  }, [isContactPage, pathname, ready]);

  if (isContactPage) return null;

  const visible = ready && !blocked;

  return (
    <a
      ref={btnRef}
      href={getWhatsAppUrl(WHATSAPP_MESSAGES.floating)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Écrire sur WhatsApp"
      onClick={() => trackWhatsAppClick('flottant')}
      id="floating-whatsapp-btn"
      className={`fab-wa ${visible ? 'is-visible' : ''}`}
      tabIndex={visible ? 0 : -1}
      aria-hidden={visible ? undefined : true}
    >
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
      </svg>

      <style>{`
        .fab-wa {
          position: fixed;
          z-index: 45;
          right: clamp(1rem, 3vw, 1.5rem);
          bottom: calc(clamp(1rem, 3vw, 1.5rem) + env(safe-area-inset-bottom, 0px));
          width: 56px;
          height: 56px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #25D366;
          color: #fff;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45), 0 3px 10px rgba(0, 0, 0, 0.3);
          opacity: 0;
          transform: translateY(16px) scale(0.85);
          pointer-events: none;
          transition: opacity 0.4s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.25s ease;
          -webkit-tap-highlight-color: transparent;
        }
        .fab-wa.is-visible {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: auto;
        }
        .fab-wa::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 2px solid #25D366;
          opacity: 0;
          pointer-events: none;
        }
        .fab-wa.is-visible::after { animation: fabPulse 8s ease-out 1.5s infinite; }
        .fab-wa:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 3px; }
        @media (hover: hover) {
          .fab-wa.is-visible:hover { background: #20BD5A; transform: scale(1.06); }
        }
        @keyframes fabPulse {
          0% { opacity: 0.7; transform: scale(1); }
          12% { opacity: 0; transform: scale(1.55); }
          100% { opacity: 0; transform: scale(1.55); }
        }
        @media (max-height: 480px) and (orientation: landscape) {
          .fab-wa { width: 46px; height: 46px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .fab-wa.is-visible::after { animation: none; }
        }
      `}</style>
    </a>
  );
}
