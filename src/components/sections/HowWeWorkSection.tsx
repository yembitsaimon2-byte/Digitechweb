'use client';

import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { METHOD_STEPS } from '@/lib/data';
import { GUARANTEES_CONFIG } from '@/config/offres';

/**
 * HowWeWorkSection — « Comment on travaille » sur l'accueil.
 * Fusion de « Notre méthode » (4 étapes, une ligne chacune)
 * et « Nos engagements » (4 badges).
 * Les versions détaillées restent sur la page Services.
 */
export default function HowWeWorkSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const badgesRef = useRef<HTMLUListElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headRef.current,
        { opacity: 0, y: 35 },
        { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: headRef.current, start: 'top 85%' } }
      );
      if (stepsRef.current) {
        gsap.fromTo(
          stepsRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: { trigger: stepsRef.current, start: 'top 82%' },
          }
        );
      }
      // Ligne accent qui se remplit au fil du défilement ; chaque étape s'allume quand la ligne l'atteint
      const horizontal = window.matchMedia('(min-width: 900px)').matches;
      const axis = horizontal ? 'scaleX' : 'scaleY';
      const steps = Array.from(stepsRef.current?.children ?? []) as HTMLElement[];
      const track = lineRef.current?.parentElement;
      let marks: number[] = [];
      const measure = () => {
        if (!track) return;
        const len = horizontal ? track.offsetWidth : track.offsetHeight;
        marks = steps.map((s) => {
          const dot = s.querySelector<HTMLElement>('.hw-dot');
          const at = horizontal ? s.offsetLeft : s.offsetTop + (dot?.offsetTop ?? 0);
          return len ? Math.max(0, Math.min(1, (at - (horizontal ? 0 : track.offsetTop)) / len)) : 0;
        });
      };
      sectionRef.current?.classList.add('hw-armed');
      if (horizontal) {
        // Desktop : remplissage lié au défilement (scrub)
        gsap.fromTo(
          lineRef.current,
          { [axis]: 0 },
          {
            [axis]: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: stepsRef.current,
              start: 'top 78%',
              end: 'top 38%',
              scrub: 0.4,
              onRefresh: measure,
              onUpdate: (self) => steps.forEach((s, i) => s.classList.toggle('is-lit', self.progress + 0.02 >= (marks[i] ?? 0))),
            },
          }
        );
      } else {
        // Mobile (ligne à gauche) : la ligne avance par paliers, un déclencheur unique par étape.
        // Plus léger qu'un scrub, qui recalculait la ligne à chaque image du défilement.
        measure();
        gsap.set(lineRef.current, { scaleY: 0 });
        steps.forEach((s, i) => {
          ScrollTrigger.create({
            trigger: s,
            start: 'top 70%',
            once: true,
            onEnter: () => {
              s.classList.add('is-lit');
              const to = i === steps.length - 1 ? 1 : (marks[i] ?? 0);
              gsap.to(lineRef.current, { scaleY: to, duration: 0.6, ease: 'power2.out', overwrite: true });
            },
          });
        });
      }
      if (badgesRef.current) {
        gsap.fromTo(
          badgesRef.current.children,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: { trigger: badgesRef.current, start: 'top 92%' },
          }
        );
      }
    }, sectionRef);
    return () => {
      sectionRef.current?.classList.remove('hw-armed');
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="methode"
      aria-label="Comment on travaille"
      style={{
        paddingBlock: 'var(--section-md)',
        paddingInline: 'var(--grid-gutter)',
        borderTop: '1px solid var(--color-border)',
      }}
    >
      <div style={{ maxWidth: 'var(--container)', margin: '0 auto' }}>
        <div ref={headRef} style={{ marginBottom: 'clamp(2.5rem, 5vw, 4rem)' }}>
          <span className="type-label" style={{ display: 'block', marginBottom: '1rem' }}>
            Méthode
          </span>
          <h2 className="type-h1" style={{ color: 'var(--color-cream)' }}>
            Comment on travaille
          </h2>
        </div>

        <div style={{ position: 'relative' }}>
          <div className="hw-track" aria-hidden="true">
            <div ref={lineRef} className="hw-track-fill" />
          </div>
          <ol ref={stepsRef} className="hw-steps">
            {METHOD_STEPS.map((step) => (
              <li key={step.number} className="hw-step">
                <span className="hw-dot" aria-hidden="true" />
                <span className="hw-num">{step.number}</span>
                <h3 className="hw-title">{step.title}</h3>
                <p className="hw-line">{step.short ?? step.description}</p>
              </li>
            ))}
          </ol>
        </div>

        <ul ref={badgesRef} className="hw-badges" aria-label={GUARANTEES_CONFIG.title}>
          {GUARANTEES_CONFIG.items.map((item) => (
            <li key={item.id} className="hw-badge">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {item.badge}
            </li>
          ))}
        </ul>
      </div>

      <style>{`
        .hw-steps {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.75rem;
          position: relative;
        }
        .hw-step { position: relative; padding-left: 2rem; }
        /* Étapes éteintes tant que la ligne ne les a pas atteintes (seulement si le JS tourne) */
        .hw-armed .hw-dot { transition: background-color 0.35s ease, transform 0.35s ease; }
        .hw-armed .hw-title, .hw-armed .hw-num { transition: opacity 0.35s ease; }
        .hw-armed .hw-step:not(.is-lit) .hw-title,
        .hw-armed .hw-step:not(.is-lit) .hw-num { opacity: 0.45; }
        .hw-armed .hw-step.is-lit .hw-dot { background-color: var(--color-accent); transform: scale(1.15); }
        .hw-dot {
          position: absolute;
          left: 0;
          top: 0.35rem;
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background: var(--color-black);
          border: 2px solid var(--color-accent);
        }
        .hw-track {
          position: absolute;
          left: 5px;
          top: 0.75rem;
          bottom: 0.75rem;
          width: 1px;
          background: var(--color-border);
        }
        .hw-track-fill {
          position: absolute;
          inset: 0;
          background: var(--color-accent);
          transform-origin: top;
        }
        .hw-num {
          display: block;
          font-family: var(--font-mono);
          font-size: var(--text-caption);
          letter-spacing: var(--tracking-widest);
          color: var(--color-accent);
          margin-bottom: 0.35rem;
        }
        .hw-title {
          font-family: var(--font-display);
          font-size: clamp(1.35rem, 2vw, 1.75rem);
          font-weight: 700;
          color: var(--color-cream);
          margin: 0 0 0.35rem;
        }
        .hw-line {
          font-size: 0.975rem;
          line-height: 1.5;
          color: var(--color-cream-dim);
          margin: 0;
          max-width: 34ch;
        }
        .hw-badges {
          list-style: none;
          margin: clamp(2.5rem, 5vw, 3.5rem) 0 0;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 0.625rem;
        }
        .hw-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.95rem;
          border-radius: var(--radius-full);
          border: 1px solid var(--color-border-strong);
          background: var(--color-surface-elevated);
          color: var(--color-cream);
          font-size: 0.875rem;
          font-weight: 500;
        }
        .hw-badge svg { color: var(--color-accent); flex-shrink: 0; }

        @media (min-width: 900px) {
          .hw-steps { grid-template-columns: repeat(4, 1fr); gap: var(--grid-gutter); }
          .hw-step { padding-left: 0; padding-top: 2rem; }
          .hw-dot { top: 0; }
          .hw-track { left: 0; right: 0; top: 5px; bottom: auto; width: auto; height: 1px; }
          .hw-track-fill { transform-origin: left; }
        }
      `}</style>
    </section>
  );
}
