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

export default function OffersSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);

  const [activeCurrency, setActiveCurrency] = useState<CurrencyCode>(DEFAULT_CURRENCY);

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
      document.cookie = `dw_currency=${newCurrency}; path=/; max-age=2592000; SameSite=Lax`;
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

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
            stagger: 0.15,
            ease: 'power3.out',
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
        paddingBlock: 'var(--section-lg)',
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
            margin: '0 auto clamp(3rem, 5vw, 4.5rem)',
            opacity: 0,
          }}
        >
          <span
            className="type-label"
            style={{
              display: 'inline-block',
              marginBottom: '1rem',
            }}
          >
            {OFFERS_CONFIG.sectionLabel}
          </span>
          <h2
            className="type-h1"
            style={{
              color: 'var(--color-cream)',
              marginBottom: '1.25rem',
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
              marginTop: '2rem',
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
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
              const isSelected = activeCurrency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleCurrencyChange(code)}
                  aria-pressed={isSelected}
                  style={{
                    minHeight: '44px',
                    minWidth: '58px',
                    padding: '0.5rem 1.125rem',
                    borderRadius: 'var(--radius-full)',
                    border: 'none',
                    backgroundColor: isSelected ? 'var(--color-surface-high)' : 'transparent',
                    color: isSelected ? 'var(--color-accent)' : 'var(--color-cream-dim)',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.875rem',
                    fontWeight: isSelected ? 600 : 500,
                    letterSpacing: '0.02em',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: isSelected ? '0 2px 8px rgba(0, 0, 0, 0.4)' : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.color = 'var(--color-cream)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.color = 'var(--color-cream-dim)';
                    }
                  }}
                >
                  {CURRENCIES[code].symbol}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grille des 3 formules */}
        <div
          ref={cardsRef}
          className="offers-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: 'clamp(1.5rem, 2.5vw, 2rem)',
            alignItems: 'stretch',
            width: '100%',
          }}
        >
          {OFFERS_CONFIG.plans.map((plan) => {
            const isPopular = plan.isPopular;
            const whatsappUrl = getWhatsAppUrl(plan.whatsappMessage);

            return (
              <div
                key={plan.id}
                className={`offer-card ${isPopular ? 'offer-card-popular' : ''}`}
                style={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  border: isPopular
                    ? '1.5px solid var(--color-accent)'
                    : '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-xl)',
                  padding: 'clamp(1.5rem, 3vw, 2.25rem)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  boxShadow: isPopular
                    ? '0 12px 36px rgba(200, 240, 74, 0.08)'
                    : 'var(--shadow-md)',
                  opacity: 0,
                  transition: 'border-color 0.3s ease, transform 0.3s ease',
                  maxWidth: '560px',
                  marginInline: 'auto',
                  width: '100%',
                }}
              >
                {/* Badge Recommandée pour la boutique */}
                {isPopular && plan.popularBadge && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '-13px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: 'var(--color-accent)',
                      color: 'var(--color-black)',
                      fontSize: '0.875rem',
                      fontWeight: 700,
                      letterSpacing: 'var(--tracking-wider)',
                      textTransform: 'uppercase',
                      padding: '0.35rem 1.15rem',
                      borderRadius: 'var(--radius-full)',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.5)',
                      zIndex: 2,
                    }}
                  >
                    {plan.popularBadge}
                  </div>
                )}

                <div>
                  {/* Titre & Accroche */}
                  <h3
                    className="type-h3 offer-title"
                    style={{
                      color: 'var(--color-cream)',
                      fontSize: 'clamp(1.35rem, 1.8vw, 1.625rem)',
                      marginBottom: '0.5rem',
                      marginTop: 0,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {plan.name}
                  </h3>
                  <p
                    className="offer-tagline"
                    style={{
                      fontSize: '0.9375rem',
                      lineHeight: 1.5,
                      color: 'var(--color-cream-dim)',
                      marginBottom: '1.5rem',
                      display: 'flex',
                      alignItems: 'flex-start',
                    }}
                  >
                    {plan.tagline}
                  </p>

                  {/* Bloc Prix */}
                  <div
                    style={{
                      paddingBottom: '1.25rem',
                      marginBottom: '1.25rem',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    {/* Ligne au-dessus du prix (À partir de) */}
                    <div style={{ height: '1.25rem', marginBottom: '0.35rem', display: 'flex', alignItems: 'center' }}>
                      {plan.startingPricePrefix ? (
                        <span
                          className="type-caption"
                          style={{
                            display: 'block',
                            color: 'var(--color-cream-muted)',
                            fontSize: '0.875rem',
                          }}
                        >
                          {plan.startingPricePrefix}
                        </span>
                      ) : (
                        <span style={{ visibility: 'hidden' }} aria-hidden="true">
                          &nbsp;
                        </span>
                      )}
                    </div>

                    <div
                      className="offer-price-val"
                      style={{
                        fontFamily: 'var(--font-body)',
                        fontVariantNumeric: 'lining-nums tabular-nums',
                        fontFeatureSettings: '"lnum" 1, "tnum" 1',
                        fontSize: 'clamp(1.75rem, 2.4vw, 2.5rem)',
                        fontWeight: 700,
                        color: isPopular ? 'var(--color-accent)' : 'var(--color-cream)',
                        lineHeight: 1.1,
                        letterSpacing: '-0.02em',
                        height: '2.75rem',
                        display: 'flex',
                        alignItems: 'baseline',
                        marginBottom: '0.35rem',
                      }}
                    >
                      {plan.isCustomQuote ? (
                        <span>Sur devis</span>
                      ) : (
                        <>
                          <span className="price-val" data-currency-val="MAD">
                            {plan.prices.MAD}
                          </span>
                          <span className="price-val" data-currency-val="FCFA">
                            {plan.prices.FCFA}
                          </span>
                          <span className="price-val" data-currency-val="EUR">
                            {plan.prices.EUR}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Ligne sous le prix (Devis gratuit pour carte sur mesure) */}
                    <div style={{ height: '1.25rem', display: 'flex', alignItems: 'center' }}>
                      {plan.quoteSubtitle ? (
                        <span
                          className="type-caption"
                          style={{
                            display: 'block',
                            color: 'var(--color-cream-muted)',
                            fontSize: '0.875rem',
                          }}
                        >
                          {plan.quoteSubtitle}
                        </span>
                      ) : (
                        <span style={{ visibility: 'hidden' }} aria-hidden="true">
                          &nbsp;
                        </span>
                      )}
                    </div>

                    {/* Délai de livraison */}
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        fontSize: '0.875rem',
                        color: 'var(--color-cream-dim)',
                        marginTop: '0.75rem',
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        style={{ color: 'var(--color-accent)', flexShrink: 0 }}
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>{plan.deliveryTime}</span>
                    </div>
                  </div>

                  {/* Liste des points inclus */}
                  <ul
                    className="offer-features-list"
                    style={{
                      listStyle: 'none',
                      padding: 0,
                      margin: '0 0 1.5rem 0',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.875rem',
                    }}
                  >
                    {plan.features.map((feature, idx) => (
                      <li
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.75rem',
                          fontSize: '0.9375rem',
                          lineHeight: 1.5,
                          color: 'var(--color-cream)',
                        }}
                      >
                        <svg
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          style={{
                            color: 'var(--color-accent)',
                            flexShrink: 0,
                            marginTop: '3px',
                          }}
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bouton d'action et lien exemple alignés en bas */}
                <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={isPopular ? 'btn-primary' : 'btn-ghost'}
                    style={{
                      width: '100%',
                      minHeight: '48px',
                      textDecoration: 'none',
                    }}
                    onClick={() => trackWhatsAppClick(plan.trackingLocation)}
                  >
                    {plan.ctaText}
                  </a>

                  <div style={{ textAlign: 'center' }}>
                    <Link
                      href={plan.exampleUrl}
                      className="btn-link"
                      style={{
                        fontSize: '0.875rem',
                        color: 'var(--color-cream-dim)',
                        textDecoration: 'none',
                        minHeight: '44px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0.5rem 1rem',
                      }}
                    >
                      <span>{plan.exampleLabel}</span>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Ligne d'information hébergement & conseil sous les cartes */}
        <div
          ref={footerRef}
          style={{
            marginTop: 'clamp(2.5rem, 5vw, 4rem)',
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
              Écrivez-nous sur WhatsApp
            </a>
          </p>
        </div>
      </div>

      <style>{`
        /* Sur mobile et tablette (< 1100px) : 1 seule colonne centrée, hauteurs fluides naturelles */
        .offer-title {
          min-height: auto;
        }
        .offer-tagline {
          min-height: auto;
        }
        .offer-features-list {
          min-height: auto;
          margin-bottom: 1.5rem !important;
        }

        /* Sur grand écran (≥ 1100px) : 3 colonnes de front, hauteurs calibrées pour alignement parfait */
        @media (min-width: 1100px) {
          .offers-grid {
            grid-template-columns: repeat(3, 1fr) !important;
          }
          .offer-card {
            max-width: 100% !important;
            margin-inline: 0 !important;
            height: 100% !important;
          }
          .offer-title {
            min-height: 2.25rem !important;
          }
          .offer-tagline {
            min-height: 2.8rem !important;
          }
          .offer-features-list {
            min-height: 14rem !important;
            margin-bottom: 2.25rem !important;
          }
          .offer-card-popular:hover {
            transform: translateY(-4px) !important;
          }
        }
      `}</style>
    </section>
  );
}
