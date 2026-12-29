'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap } from '@/lib/gsap';

/**
 * AboutSection — Le fondateur, version courte pour l'accueil.
 * La vision et le portrait complet sont sur la page À propos.
 */
export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLQuoteElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        leftRef.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power4.out',
          scrollTrigger: { trigger: leftRef.current, start: 'top 80%' },
        }
      );
      gsap.fromTo(
        rightRef.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          delay: 0.15,
          ease: 'power4.out',
          scrollTrigger: { trigger: rightRef.current, start: 'top 80%' },
        }
      );
      gsap.fromTo(
        quoteRef.current,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: quoteRef.current, start: 'top 85%' },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="a-propos"
      aria-label="À propos de Digitech Web"
      style={{
        paddingBlock: 'var(--section-md)',
        paddingInline: 'var(--grid-gutter)',
        borderTop: '1px solid var(--color-border)',
      }}
    >
      <div style={{ maxWidth: 'var(--container)', margin: '0 auto' }}>
        <span className="type-label" style={{ display: 'block', marginBottom: 'clamp(2rem, 4vw, 3rem)' }}>
          Le fondateur
        </span>

        {/* Grille fondateur */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gap: 'var(--grid-gutter)',
            alignItems: 'center',
          }}
          className="about-founder-grid"
        >
          {/* Portrait — emplacement identifiable */}
          <div
            ref={leftRef}
            style={{
              gridColumn: 'span 4',
              opacity: 0,
            }}
            className="about-portrait-col"
          >
            <div
              aria-label="Portrait de Yembit Saïmon"
              style={{
                width: '100%',
                aspectRatio: '3/4',
                backgroundColor: 'var(--color-surface-elevated)',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--color-border)',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '1rem',
              }}
              className="about-portrait-frame"
            >
              <img
                src="/images/founder.jpg"
                alt="Yembit Saïmon — Fondateur de Digitech Web"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center top',
                }}
              />
              {/* Barre accent en bas */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  backgroundColor: 'var(--color-accent)',
                }}
              />
            </div>
          </div>

          {/* Texte fondateur */}
          <div
            ref={rightRef}
            style={{
              gridColumn: '6 / span 7',
              opacity: 0,
            }}
            className="about-text-col"
          >
            <p
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.125rem, 2vw, 1.375rem)',
                fontWeight: 600,
                color: 'var(--color-cream)',
                letterSpacing: 'var(--tracking-normal)',
                marginBottom: '0.25rem',
              }}
            >
              Yembit Saïmon
            </p>
            <p
              className="type-small"
              style={{ color: 'var(--color-accent)', marginBottom: '2rem' }}
            >
              Fondateur &amp; directeur créatif
            </p>

            {/* Citation */}
            <blockquote
              ref={quoteRef}
              style={{
                borderLeft: '2px solid var(--color-accent)',
                paddingLeft: '1.5rem',
                marginBottom: '2rem',
                opacity: 0,
              }}
            >
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.125rem, 2vw, 1.375rem)',
                  fontWeight: 500,
                  color: 'var(--color-cream)',
                  fontStyle: 'italic',
                  letterSpacing: 'var(--tracking-normal)',
                  lineHeight: 1.4,
                }}
              >
                «&nbsp;Le digital ne devrait pas seulement fonctionner.
                Il devrait laisser une impression.&nbsp;»
              </p>
            </blockquote>

            <p className="type-body" style={{ color: 'var(--color-cream-dim)', marginBottom: '1.75rem', maxWidth: '52ch' }}>
              Passionné de design et de technologie, il a fondé Digitech Web pour réunir
              créativité, technique et stratégie dans un même studio.
            </p>
            <Link href="/a-propos" className="btn-link" id="about-link">
              En savoir plus
              <span aria-hidden="true" style={{ marginLeft: '0.25rem' }}>→</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 1024px) {
          .about-founder-grid {
            grid-template-columns: 1fr !important;
          }
          .about-portrait-col {
            grid-column: span 12 !important;
            grid-row: 1 !important;
          }
          .about-portrait-frame {
            max-width: 320px;
            aspect-ratio: 4 / 5 !important;
          }
          .about-text-col {
            grid-column: span 12 !important;
            grid-row: 2 !important;
            padding-top: 0 !important;
          }
        }
      `}</style>
    </section>
  );
}
