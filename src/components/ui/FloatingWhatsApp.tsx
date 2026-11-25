'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getWhatsAppUrl, WHATSAPP_MESSAGES } from '@/config/offres';
import { trackWhatsAppClick } from '@/lib/tracking';

/**
 * FloatingWhatsApp — Bouton flottant rond 56px en bas à droite.
 * - Apparaît en douceur après avoir dépassé le Hero.
 * - Masqué sur la page /contact.
 * - Respecte la zone de sécurité iPhone (env(safe-area-inset-bottom)).
 * - Se surélève automatiquement au-dessus du footer pour ne jamais masquer de texte ou de bouton.
 */
export default function FloatingWhatsApp() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);
  const [footerOffset, setFooterOffset] = useState(0);

  // Masqué sur /contact
  const isContactPage = pathname === '/contact';

  useEffect(() => {
    if (isContactPage) return;

    // Détection du passage après le Hero
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const heroThreshold = 400; // dépassement du hero
      setIsVisible(scrollY > heroThreshold);

      // Détection de l'intersection avec le footer pour éviter tout chevauchement
      const footer = document.querySelector('footer');
      if (footer) {
        const footerRect = footer.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        // Si le haut du footer entre dans l'écran
        if (footerRect.top < windowHeight) {
          const overlap = windowHeight - footerRect.top;
          const maxAllowedOffset = windowHeight - 160;
          const targetOffset = Math.min(footerRect.height, Math.max(0, overlap + 16));
          setFooterOffset(Math.min(maxAllowedOffset, targetOffset));
        } else {
          setFooterOffset(0);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [isContactPage]);

  if (isContactPage) {
    return null;
  }

  const url = getWhatsAppUrl(WHATSAPP_MESSAGES.floating);

  return (
    <aside aria-label="Assistance WhatsApp">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Discuter sur WhatsApp"
        onClick={() => trackWhatsAppClick('flottant')}
        id="floating-whatsapp-btn"
        className="floating-whatsapp-btn"
        style={{
          position: 'fixed',
          borderRadius: '50%',
          backgroundColor: '#25D366',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 45,
          cursor: 'pointer',
          textDecoration: 'none',
          opacity: isVisible ? 1 : 0,
          pointerEvents: isVisible ? 'auto' : 'none',
          transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.9)',
          transition:
            'opacity 0.35s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), bottom 0.15s ease-out, background-color 0.25s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#20BD5A';
          e.currentTarget.style.transform = 'scale(1.06)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#25D366';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        <svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
          <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
        </svg>
      </a>

      <style>{`
        .floating-whatsapp-btn {
          width: 56px;
          height: 56px;
          min-width: 56px;
          min-height: 56px;
          right: clamp(1.25rem, 3vw, 2rem);
          bottom: calc(clamp(1.25rem, 3vw, 2rem) + env(safe-area-inset-bottom, 0px) + ${footerOffset}px);
          box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        }

        @media (min-width: 1024px) {
          .floating-whatsapp-btn {
            width: 52px !important;
            height: 52px !important;
            min-width: 52px !important;
            min-height: 52px !important;
            right: 24px !important;
            bottom: calc(24px + env(safe-area-inset-bottom, 0px) + ${footerOffset}px) !important;
            box-shadow: 0 10px 32px rgba(0, 0, 0, 0.55), 0 4px 12px rgba(0, 0, 0, 0.35) !important;
          }
        }

        @media (max-height: 480px) and (orientation: landscape) {
          .floating-whatsapp-btn {
            width: 44px !important;
            height: 44px !important;
            min-width: 44px !important;
            min-height: 44px !important;
            right: 16px !important;
            bottom: calc(12px + env(safe-area-inset-bottom, 0px) + ${footerOffset}px) !important;
          }
        }
      `}</style>
    </aside>
  );
}
