'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { gsap } from '@/lib/gsap';
import { getWhatsAppUrl, WHATSAPP_MESSAGES } from '@/config/offres';
import { trackWhatsAppClick } from '@/lib/tracking';
import HeroReel from '@/components/ui/HeroReel';

// Three.js canvas — chargé dynamiquement (no SSR)
const HeroCanvas = dynamic(() => import('@/components/three/HeroCanvas'), {
  ssr: false,
});

const HERO_SERVICES = [
  { label: 'Sites web', href: '/services#sites-web' },
  { label: 'Boutiques en ligne', href: '/services#ecommerce' },
  { label: 'Logiciels sur mesure', href: '/services#logiciels' },
  { label: 'Vidéos motion design', href: '/services#motion-design' },
];

/**
 * HeroSection — Section principale de la page d'accueil.
 * Titre, sous-titre, 2 CTAs, 4 services clés, démo vidéo BOBA CASA,
 * canvas WebGL en fond.
 */
export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const line3Ref = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const servicesRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  // Canvas Three.js : activé uniquement sur Desktop pour maximiser le score Lighthouse mobile
  const [showCanvas, setShowCanvas] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isDesktop = window.innerWidth >= 768;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (isDesktop && !prefersReduced) {
        setShowCanvas(true);
      }
    }
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animated = [
      line1Ref.current,
      line2Ref.current,
      line3Ref.current,
      subtitleRef.current,
      ctasRef.current,
      servicesRef.current,
      mediaRef.current,
      scrollHintRef.current,
    ];
    if (prefersReduced) {
      // Sans animation : tout est affiché directement
      gsap.set(animated, { opacity: 1, y: 0 });
      return;
    }

    // Écran de chargement (public/digitech-loader.js) encore affiché ? On attend sa fin.
    // S'il n'est pas affiché (déjà vu pendant la visite, ou déjà terminé), l'entrée démarre tout de suite.
    const loader = document.getElementById('dw-loader');
    const loaderActive = !!loader && loader.childElementCount > 0 && loader.style.display !== 'none';
    let tl: gsap.core.Timeline | null = null;
    const start = () => tl?.play();

    const ctx = gsap.context(() => {
      tl = gsap.timeline({ delay: 0.3, paused: loaderActive });

      tl.fromTo(
        line1Ref.current,
        { y: '110%', opacity: 0 },
        { y: '0%', opacity: 1, duration: 1, ease: 'power4.out' },
        0.15
      );
      tl.fromTo(
        line2Ref.current,
        { y: '110%', opacity: 0 },
        { y: '0%', opacity: 1, duration: 1, ease: 'power4.out' },
        0.3
      );
      tl.fromTo(
        line3Ref.current,
        { y: '110%', opacity: 0 },
        { y: '0%', opacity: 1, duration: 1, ease: 'power4.out' },
        0.45
      );
      tl.fromTo(
        subtitleRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
        0.6
      );
      tl.fromTo(
        ctasRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
        0.8
      );
      tl.fromTo(
        servicesRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
        0.95
      );
      // Transform seul : l'image d'attente est peinte tout de suite (meilleur LCP)
      tl.fromTo(
        mediaRef.current,
        { y: 25 },
        { y: 0, duration: 0.9, ease: 'power3.out' },
        0.5
      );
      tl.fromTo(
        scrollHintRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.6, ease: 'power2.out' },
        1.2
      );
    }, sectionRef);

    if (loaderActive) window.addEventListener('dw-loader-fini', start, { once: true });

    return () => {
      window.removeEventListener('dw-loader-fini', start);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction Digitech Web"
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        paddingTop: 'clamp(6rem, 10vw, 10rem)',
        paddingBottom: 'clamp(4rem, 6vw, 6rem)',
        paddingInline: 'var(--grid-gutter)',
        overflow: 'hidden',
      }}
    >
      {/* Canvas WebGL — chargé dynamiquement sur desktop, désactivé sur mobile */}
      {showCanvas && <HeroCanvas />}

      {/* Subtle grid lines */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
          `,
          backgroundSize: 'clamp(40px, 6vw, 80px) clamp(40px, 6vw, 80px)',
          pointerEvents: 'none',
        }}
      />

      {/* Gradient overlay — fond vers le bas */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '40%',
          background: 'linear-gradient(to bottom, transparent, var(--color-black))',
          pointerEvents: 'none',
        }}
      />

      {/* Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: 'var(--container)',
          margin: '0 auto',
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gap: 'var(--grid-gutter)',
            alignItems: 'center',
          }}
          className="hero-grid"
        >
          {/* Colonne gauche — Texte */}
          <div className="hero-left">
            {/* Titre principal — coupé en deux lignes fluides pour l'animation GSAP */}
            <h1
              className="type-display"
              style={{
                color: 'var(--color-cream)',
                fontSize: 'clamp(2.2rem, 4.6vw, 4.25rem)',
                lineHeight: 1.08,
                marginBottom: 'clamp(1.5rem, 2.5vw, 2.25rem)',
              }}
            >
              <span
                style={{ display: 'block', overflow: 'hidden' }}
              >
                <span ref={line1Ref} style={{ display: 'block', opacity: 0 }}>
                  On crée le site
                </span>
              </span>
              <span
                style={{ display: 'block', overflow: 'hidden' }}
              >
                <span ref={line2Ref} style={{ display: 'block', opacity: 0 }}>
                  qui fait{' '}
                  <em
                    style={{
                      fontStyle: 'normal',
                      color: 'var(--color-accent)',
                      display: 'inline',
                    }}
                  >
                    vendre
                  </em>
                </span>
              </span>
              <span style={{ display: 'block', overflow: 'hidden' }}>
                <span ref={line3Ref} style={{ display: 'block', opacity: 0 }}>
                  ton business.
                </span>
              </span>
            </h1>

            {/* Sous-titre */}
            <p
              ref={subtitleRef}
              className="type-lead"
              style={{
                fontSize: 'clamp(0.95rem, 1.2vw, 1.2rem)',
                lineHeight: 1.6,
                maxWidth: '52ch',
                marginBottom: 'clamp(2rem, 3.5vw, 2.75rem)',
                opacity: 0,
                color: 'var(--color-cream-dim)',
              }}
            >
              Sites web, boutiques en ligne et logiciels sur mesure, à partir de{' '}
              <span className="price-val" data-currency-val="MAD">2&nbsp;500&nbsp;DH</span>
              <span className="price-val" data-currency-val="FCFA">150&nbsp;000&nbsp;FCFA</span>
              <span className="price-val" data-currency-val="EUR">230&nbsp;€</span>.
            </p>

            {/* CTAs */}
            <div
              ref={ctasRef}
              className="hero-ctas"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1rem',
                opacity: 0,
              }}
            >
              <Link
                href="/contact"
                className="btn-primary"
                id="hero-cta-primary"
                style={{
                  minHeight: '48px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                Démarrer un projet
              </Link>
              <a
                href={getWhatsAppUrl(WHATSAPP_MESSAGES.hero)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp-outline"
                id="hero-cta-whatsapp"
                onClick={() => trackWhatsAppClick('hero')}
                style={{
                  minHeight: '48px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                >
                  <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                  <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
                </svg>
                Écrire sur WhatsApp
              </a>
            </div>
          </div>

          {/* 4 services clés */}
          <div ref={servicesRef} className="hero-services-wrap" style={{ opacity: 0 }}>
            <ul className="hero-services" aria-label="Nos services principaux">
              {HERO_SERVICES.map((service, i) => (
                <li key={service.href}>
                  <Link href={service.href} className="hero-service-link">
                    <span className="hero-service-num" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {service.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/services" className="btn-link" id="hero-all-services">
              Voir tous nos services
              <span aria-hidden="true" style={{ marginLeft: '0.25rem' }}>→</span>
            </Link>
          </div>

          {/* Colonne droite — démo vidéo BOBA CASA */}
          <div ref={mediaRef} className="hero-right">
            <HeroReel />
          </div>
        </div>
      </div>

      <style>{`
        .hero-grid {
          grid-template-areas:
            'copy copy copy copy copy copy copy media media media media media'
            'serv serv serv serv serv serv serv media media media media media';
          row-gap: 2.25rem !important;
        }
        .hero-left { grid-area: copy; align-self: end; }
        .hero-services-wrap { grid-area: serv; align-self: start; }
        .hero-right { grid-area: media; display: flex; justify-content: center; align-items: center; min-width: 0; }
        .hero-services {
          list-style: none;
          margin: 0 0 1rem;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .hero-service-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          min-height: 44px;
          padding: 0.45rem 0.9rem;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border-strong);
          color: var(--color-cream);
          text-decoration: none;
          font-family: var(--font-display);
          font-size: 0.875rem;
          font-weight: 600;
          transition: border-color 0.25s ease, background-color 0.25s ease, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .hero-service-num {
          font-family: var(--font-mono);
          font-size: 0.6875rem;
          letter-spacing: var(--tracking-wider);
          color: var(--color-accent);
        }
        @media (hover: hover) {
          .hero-service-link:hover {
            border-color: rgba(200, 240, 74, 0.5);
            background-color: rgba(200, 240, 74, 0.06);
            transform: translateY(-2px);
          }
        }
        @media (pointer: coarse) {
          .hero-service-link:active {
            border-color: var(--color-accent);
            transform: scale(0.97);
            transition-duration: 0.08s;
          }
        }
        /* Tablette : passe en colonne unique dès ≤ 1024px */
        @media (max-width: 1024px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
            gap: 3rem !important;
          }
          .hero-grid {
            grid-template-areas: 'copy' 'media' 'serv';
          }
          .hero-left, .hero-right, .hero-services-wrap {
            grid-column: 1 / -1 !important;
          }
        }
        /* Mobile : réduit les paddings verticaux du Hero */
        @media (max-width: 768px) {
          .hero-grid {
            gap: 2.5rem !important;
          }
          .hero-scroll-hint { display: none !important; }
        }
      `}</style>

      {/* Scroll hint */}
      <div
        ref={scrollHintRef}
        aria-hidden="true"
        className="hero-scroll-hint"
        style={{
          position: 'absolute',
          bottom: '2.5rem',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.5rem',
          opacity: 0,
        }}
      >
        <span
          style={{
            fontSize: 'var(--text-caption)',
            letterSpacing: 'var(--tracking-widest)',
            textTransform: 'uppercase',
            color: 'var(--color-cream-muted)',
          }}
        >
          Défiler
        </span>
        <div
          style={{
            width: 1,
            height: 40,
            backgroundColor: 'var(--color-cream-muted)',
            animation: 'scrollPulse 2s ease-in-out infinite',
          }}
        />
        <style>{`
          @keyframes scrollPulse {
            0%, 100% { opacity: 0.2; transform: scaleY(1); }
            50% { opacity: 0.8; transform: scaleY(0.6); }
          }
        `}</style>
      </div>
    </section>
  );
}
