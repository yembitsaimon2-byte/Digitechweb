'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from '@/lib/gsap';
import {
  OFFERS_CONFIG,
  CURRENCIES,
  DEFAULT_CURRENCY,
  getWhatsAppUrl,
  WHATSAPP_MESSAGES,
  type CurrencyCode,
} from '@/config/offres';
import { trackWhatsAppClick } from '@/lib/tracking';
import { CURRENCY_CHOICE_KEY } from '@/lib/geo';

export default function OffersSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  const [activeCurrency, setActiveCurrency] = useState<CurrencyCode>(DEFAULT_CURRENCY);
  const [activeCard, setActiveCard] = useState(0);

  // Carrousel mobile : carte visible -> point actif
  useEffect(() => {
    const track = cardsRef.current;
    if (!track) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const cards = Array.from(track.children) as HTMLElement[];
      const left = track.getBoundingClientRect().left;
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((card, i) => {
        const d = Math.abs(card.getBoundingClientRect().left - left - parseFloat(getComputedStyle(track).paddingLeft));
        if (d < bestDist) { bestDist = d; best = i; }
      });
      setActiveCard(best);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => { track.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  const goToCard = (i: number) => {
    const track = cardsRef.current;
    const card = track?.children[i] as HTMLElement | undefined;
    if (!track || !card) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({
      left: card.offsetLeft - (track.children[0] as HTMLElement).offsetLeft,
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  // Synchronisation avec l'attribut data-currency posé par le script inline
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const cur = document.documentElement.getAttribute('data-currency') as CurrencyCode | null;
      if (cur && (cur === 'MAD' || cur === 'FCFA' || cur === 'EUR')) {
        setActiveCurrency(cur);
      }
    }
  }, []);

  const handleCurrencyChange = (newCurrency: CurrencyCode) => {
    setActiveCurrency(newCurrency);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-currency', newCurrency);
      // Choix du visiteur : mémorisé et prioritaire sur le pays détecté
      try {
        localStorage.setItem(CURRENCY_CHOICE_KEY, newCurrency);
      } catch {
        /* stockage indisponible */
      }
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      [headerRef.current, footerRef.current, ...Array.from(cardsRef.current?.children ?? [])].forEach((el) => {
        if (el) (el as HTMLElement).style.opacity = '1';
      });
      return;
    }

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: headerRef.current, start: 'top 85%' },
          }
        );
      }

      if (cardsRef.current) {
        const cards = cardsRef.current.children;
        gsap.fromTo(
          cards,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform', // laisse le survol CSS reprendre la main
            scrollTrigger: { trigger: cardsRef.current, start: 'top 80%' },
          }
        );
      }

      if (footerRef.current) {
        gsap.fromTo(
          footerRef.current,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: { trigger: footerRef.current, start: 'top 90%' },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="formules"
      aria-label="Nos formules et tarifs"
      style={{
        paddingBlock: 'var(--section-md)',
        paddingInline: 'var(--grid-gutter)',
        borderTop: '1px solid var(--color-border)',
        backgroundColor: 'var(--color-black)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ maxWidth: 'var(--container)', margin: '0 auto' }}>
        {/* En-tête de section */}
        <div
          ref={headerRef}
          style={{
            textAlign: 'center',
            maxWidth: '48rem',
            margin: '0 auto clamp(1.75rem, 3vw, 2.5rem)',
            opacity: 0,
          }}
        >
          <span
            className="type-label"
            style={{
              display: 'inline-block',
              marginBottom: '0.75rem',
            }}
          >
            {OFFERS_CONFIG.sectionLabel}
          </span>
          <h2
            className="type-h1"
            style={{
              color: 'var(--color-cream)',
              marginBottom: '0.75rem',
              lineHeight: 1.1,
            }}
          >
            {OFFERS_CONFIG.title}
          </h2>
          <p
            className="type-lead"
            style={{
              color: 'var(--color-cream-dim)',
              fontSize: 'clamp(1rem, 1.2vw, 1.15rem)',
              lineHeight: 1.6,
            }}
          >
            {OFFERS_CONFIG.subtitle}
          </p>

          {/* Sélecteur de devise discret et accessible */}
          <div
            style={{
              marginTop: '1.25rem',
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-full)',
              padding: '4px',
              gap: '4px',
            }}
            role="group"
            aria-label="Sélectionner la devise"
          >
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                className="currency-btn"
                data-cur={code}
                onClick={() => handleCurrencyChange(code)}
                aria-pressed={activeCurrency === code}
              >
                {CURRENCIES[code].symbol}
              </button>
            ))}
          </div>
        </div>

        {/* Grille des 3 formules (carrousel sur mobile) */}
        <div ref={cardsRef} className="offers-grid">
          {OFFERS_CONFIG.plans.map((plan, i) => {
            const whatsappUrl = getWhatsAppUrl(plan.whatsappMessage);
            return (
              <article
                key={plan.id}
                className="offer-card"
                aria-label={`${plan.name} (${i + 1} sur ${OFFERS_CONFIG.plans.length})`}
                style={{ opacity: 0 }}
              >
                <h3 className="offer-title">{plan.name}</h3>
                <p className="offer-tagline">{plan.tagline}</p>

                <div className="offer-price-block">
                  <span className="offer-from" aria-hidden={!plan.startingPricePrefix}>
                    {plan.startingPricePrefix ?? '\u00a0'}
                  </span>
                  <div className={`offer-price${plan.isCustomQuote ? ' offer-price--quote' : ''}`}>
                    {plan.isCustomQuote ? (
                      <>
                        <span>Sur devis</span>
                        {plan.quoteSubtitle && <span className="offer-quote-note">{plan.quoteSubtitle}</span>}
                      </>
                    ) : (
                      (['MAD', 'FCFA', 'EUR'] as const).map((code) => {
                        const raw = plan.prices[code];
                        const cut = raw.lastIndexOf(' ');
                        return (
                          <span key={code} className="price-val" data-currency-val={code}>
                            {raw.slice(0, cut)}
                            <span className="offer-unit">{raw.slice(cut)}</span>
                          </span>
                        );
                      })
                    )}
                  </div>
                  <div className="offer-delay">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span>{plan.deliveryTime}</span>
                  </div>
                </div>

                <ul className="offer-features">
                  {plan.features.slice(0, 4).map((feature) => (
                    <li key={feature}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="offer-actions">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary offer-cta"
                    onClick={() => trackWhatsAppClick(plan.trackingLocation)}
                  >
                    {plan.ctaText}
                  </a>
                  <Link href={plan.exampleUrl} className="offer-example">
                    {plan.exampleLabel} →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Points du carrousel (mobile) */}
        <div className="offers-dots" role="group" aria-label="Choisir une formule">
          {OFFERS_CONFIG.plans.map((plan, i) => (
            <button
              key={plan.id}
              type="button"
              className={`offers-dot${activeCard === i ? ' is-active' : ''}`}
              aria-label={`Voir la formule ${plan.name}`}
              aria-current={activeCard === i}
              onClick={() => goToCard(i)}
            />
          ))}
        </div>

        {/* Ligne d'information hébergement & conseil sous les cartes */}
        <div
          ref={footerRef}
          style={{
            marginTop: 'clamp(1.5rem, 3vw, 2.25rem)',
            textAlign: 'center',
            opacity: 0,
          }}
        >
          {/* Note discrète hébergement, domaine & maintenance */}
          {OFFERS_CONFIG.hostingNote && (
            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.875rem',
                color: 'var(--color-cream-muted)',
                marginBottom: '0.75rem',
                lineHeight: 1.5,
              }}
            >
              {OFFERS_CONFIG.hostingNote}
            </p>
          )}

          <p
            style={{
              fontSize: 'clamp(0.9375rem, 1.1vw, 1.05rem)',
              color: 'var(--color-cream-dim)',
              lineHeight: 1.6,
            }}
          >
            {OFFERS_CONFIG.adviceText}{' '}
            <a
              href={getWhatsAppUrl(WHATSAPP_MESSAGES.advice)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('formule_conseil')}
              style={{
                color: 'var(--color-accent)',
                textDecoration: 'underline',
                textUnderlineOffset: '4px',
                fontWeight: 600,
              }}
            >
              Écris-nous sur WhatsApp
            </a>
          </p>
        </div>
      </div>

      <style>{`
        /* Bouton actif piloté par html[data-currency] : juste dès le premier affichage */
        .currency-btn {
          min-height: 44px;
          min-width: 58px;
          padding: 0.5rem 1.125rem;
          border-radius: var(--radius-full);
          border: none;
          background-color: transparent;
          color: var(--color-cream-dim);
          font-family: var(--font-body);
          font-size: 0.875rem;
          font-weight: 500;
          letter-spacing: 0.02em;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .currency-btn:hover { color: var(--color-cream); }
        html[data-currency="MAD"] .currency-btn[data-cur="MAD"],
        html[data-currency="FCFA"] .currency-btn[data-cur="FCFA"],
        html[data-currency="EUR"] .currency-btn[data-cur="EUR"] {
          background-color: var(--color-surface-high);
          color: var(--color-accent);
          font-weight: 600;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
        }
        .offers-grid {
          display: flex;
          gap: 14px;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          overscroll-behavior-x: contain;
          scrollbar-width: none;
          /* Pleine largeur d'écran ; les cartes gardent la marge du site (section + conteneur) */
          --offers-edge: calc(2 * var(--grid-gutter));
          margin-inline: calc(-1 * var(--offers-edge));
          padding: 4px var(--offers-edge) 8px;
          scroll-padding-inline: var(--offers-edge);
        }
        .offers-grid::-webkit-scrollbar { display: none; }
        .offer-card {
          /* 86 % de l'écran, en laissant toujours voir ~24 px de la carte suivante */
          flex: 0 0 min(86vw, calc(100vw - var(--offers-edge) - 38px), 420px);
          scroll-snap-align: start;
          display: flex;
          flex-direction: column;
          background-color: var(--color-surface-elevated);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 24px;
          box-shadow: var(--shadow-md);
          transition: transform 0.3s ease, border-color 0.3s ease;
        }
        .offer-title {
          font-family: var(--font-display, inherit);
          font-size: 1.35rem;
          font-weight: 700;
          line-height: 1.2;
          color: var(--color-cream);
          margin: 0 0 0.4rem;
        }
        .offer-tagline {
          font-size: 0.95rem;
          line-height: 1.45;
          color: var(--color-cream-dim);
          margin: 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 2.9em;
        }
        .offer-price-block {
          margin: 1rem 0 1rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--color-border);
        }
        .offer-from {
          display: block;
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--color-cream-muted);
          margin-bottom: 0.2rem;
        }
        .offer-price {
          font-family: var(--font-body);
          font-feature-settings: "lnum" 1, "tnum" 1;
          font-size: 2.1rem;
          font-weight: 700;
          line-height: 1.1;
          letter-spacing: -0.02em;
          color: var(--color-cream);
          white-space: nowrap;
          display: flex;
          align-items: baseline;
          gap: 0.5rem;
        }
        .offer-unit {
          font-size: 0.55em;
          font-weight: 600;
          letter-spacing: 0;
          color: var(--color-cream-dim);
        }
        .offer-price--quote { flex-wrap: wrap; column-gap: 0.6rem; row-gap: 0.1rem; }
        .offer-quote-note {
          font-size: 0.8rem;
          font-weight: 500;
          letter-spacing: 0;
          color: var(--color-cream-muted);
        }
        .offer-delay {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-top: 0.45rem;
          font-size: 0.85rem;
          color: var(--color-cream-dim);
        }
        .offer-delay svg { color: var(--color-accent); flex-shrink: 0; }
        .offer-features {
          list-style: none;
          padding: 0;
          margin: 0 0 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .offer-features li {
          display: flex;
          align-items: flex-start;
          gap: 0.55rem;
          font-size: 0.9rem;
          line-height: 1.4;
          color: var(--color-cream);
        }
        .offer-features svg { color: var(--color-accent); flex-shrink: 0; margin-top: 0.2em; }
        .offer-actions {
          margin-top: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
        }
        .offer-cta {
          width: 100%;
          padding-inline: 1rem;
          min-height: 46px;
          height: 46px;
          text-decoration: none;
        }
        .offer-example {
          font-size: 0.8rem;
          color: var(--color-cream-muted);
          text-decoration: none;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          padding: 0 0.75rem;
          transition: color 0.2s ease;
        }
        .offer-example:hover { color: var(--color-cream); }

        .offers-dots {
          display: flex;
          justify-content: center;
          gap: 0;
          margin-top: 0.25rem;
        }
        .offers-dot {
          width: 44px;
          height: 44px;
          border: none;
          background: none;
          padding: 0;
          cursor: pointer;
          display: grid;
          place-items: center;
        }
        .offers-dot::before {
          content: '';
          width: 7px;
          height: 7px;
          border-radius: 999px;
          background: var(--color-border-strong);
          transition: width 0.25s ease, background-color 0.25s ease;
        }
        .offers-dot.is-active::before { width: 20px; background: var(--color-accent); }
        .offers-dot:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; border-radius: 6px; }

        @media (max-width: 379px) {
          .offer-card { padding: 20px; }
          .offer-tagline { font-size: 0.9rem; }
        }
        @media (min-width: 768px) {
          .offers-grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 20px;
            max-width: 1100px;
            margin: 0 auto;
            padding: 0;
            overflow: visible;
            align-items: stretch;
          }
          .offer-card { max-width: none; padding: 28px; }
          .offers-dots { display: none; }
        }
        @media (min-width: 768px) and (max-width: 1099px) {
          .offer-card { padding: 20px; }
          .offer-price { font-size: clamp(1.45rem, 2.9vw, 2.1rem); }
          .offer-features li { font-size: 0.85rem; }
          .offer-tagline { -webkit-line-clamp: 3; min-height: 4.35em; font-size: 0.9rem; }
          .offer-cta { height: auto; padding: 0.45rem 0.9rem; font-size: 0.75rem; letter-spacing: 0.03em; line-height: 1.2; white-space: normal; text-align: center; }
        }
        @media (hover: hover) and (pointer: fine) {
          .offer-card:hover {
            transform: translateY(-4px);
            border-color: rgba(200, 240, 74, 0.35);
          }
        }
      `}</style>
    </section>
  );
}
