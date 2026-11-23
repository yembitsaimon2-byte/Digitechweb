'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { GUARANTEES_CONFIG } from '@/config/offres';

export default function GuaranteesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (containerRef.current) {
        gsap.fromTo(
          containerRef.current.children,
          { opacity: 0, y: 25 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: containerRef.current, start: 'top 88%' },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const renderIcon = (type: string) => {
    switch (type) {
      case 'calendar':
        return (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        );
      case 'refresh':
        return (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21.5 2v6h-6" />
            <path d="M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
          </svg>
        );
      case 'graduation':
        return (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
          </svg>
        );
      case 'shield':
        return (
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <polyline points="9 12 11 14 15 10" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <section
      ref={sectionRef}
      id="engagements"
      aria-label="Nos engagements et garanties"
      style={{
        paddingBottom: 'var(--section-md)',
        paddingTop: '0',
        paddingInline: 'var(--grid-gutter)',
        backgroundColor: 'var(--color-black)',
      }}
    >
      <div style={{ maxWidth: 'var(--container)', margin: '0 auto' }}>
        <div
          style={{
            borderTop: '1px solid var(--color-border)',
            paddingTop: 'clamp(2.5rem, 5vw, 4rem)',
          }}
        >
          {/* Titre discret de la bande */}
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h3
              className="type-label"
              style={{
                color: 'var(--color-cream-dim)',
                letterSpacing: 'var(--tracking-widest)',
              }}
            >
              {GUARANTEES_CONFIG.title}
            </h3>
          </div>

          {/* Grille : 2x2 sur mobile / 4 colonnes sur desktop */}
          <div
            ref={containerRef}
            className="guarantees-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 'clamp(1rem, 2vw, 1.75rem)',
            }}
          >
            {GUARANTEES_CONFIG.items.map((item) => (
              <div
                key={item.id}
                style={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'clamp(1.25rem, 2vw, 1.75rem)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  opacity: 0,
                }}
              >
                <div
                  style={{
                    color: 'var(--color-accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                  }}
                >
                  {renderIcon(item.icon)}
                </div>

                <div>
                  <h4
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: 'clamp(0.9375rem, 1.1vw, 1.05rem)',
                      fontWeight: 600,
                      color: 'var(--color-cream)',
                      marginBottom: '0.35rem',
                      lineHeight: 1.35,
                    }}
                  >
                    {item.title}
                  </h4>
                  <p
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: '0.875rem',
                      lineHeight: 1.5,
                      color: 'var(--color-cream-dim)',
                      margin: 0,
                    }}
                  >
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .guarantees-grid {
            grid-template-columns: repeat(4, 1fr) !important;
          }
        }
        @media (max-width: 480px) {
          .guarantees-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}
