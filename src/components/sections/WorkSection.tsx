'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { gsap } from '@/lib/gsap';
import { PROJECTS, MOTION_VIDEOS } from '@/lib/data';
import { ProjectVisual } from '@/components/sections/ProjectsSection';
import MotionLightbox from '@/components/ui/MotionLightbox';

type Tab = 'sites' | 'videos';

const TABS: { id: Tab; label: string; count: number }[] = [
  { id: 'sites', label: 'Sites', count: PROJECTS.filter((p) => p.status !== 'draft').length },
  { id: 'videos', label: 'Vidéos', count: MOTION_VIDEOS.length },
];

/**
 * WorkSection — « Nos réalisations » sur l'accueil.
 * Fusion des anciennes sections Réalisations et Motion design,
 * avec deux onglets animés : Sites / Vidéos.
 */
export default function WorkSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>('sites');
  const [lightbox, setLightbox] = useState<number | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power4.out',
          scrollTrigger: { trigger: headingRef.current, start: 'top 85%' },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next: Tab = tab === 'sites' ? 'videos' : 'sites';
    setTab(next);
    document.getElementById(`work-tab-${next}`)?.focus();
  };

  return (
    <section
      ref={sectionRef}
      id="realisations"
      aria-label="Nos réalisations"
      style={{
        paddingBlock: 'var(--section-md)',
        borderTop: '1px solid var(--color-border)',
        backgroundColor: 'var(--color-surface)',
        overflow: 'hidden',
      }}
    >
      <div style={{ maxWidth: 'var(--container)', margin: '0 auto', paddingInline: 'var(--grid-gutter)' }}>
        <div ref={headingRef} className="work-head">
          <div>
            <span className="type-label" style={{ display: 'block', marginBottom: '1rem' }}>
              Réalisations
            </span>
            <h2 className="type-h1" style={{ color: 'var(--color-cream)' }}>
              Nos réalisations
            </h2>
          </div>

          <div role="tablist" aria-label="Type de réalisation" className="work-tabs" onKeyDown={onTabKey}>
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  id={`work-tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`work-panel-${t.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  className={`work-tab ${active ? 'is-active' : ''}`}
                >
                  {active && (
                    <motion.span
                      layoutId="work-tab-pill"
                      className="work-tab-pill"
                      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="work-tab-text">
                    {t.label}
                    <span className="work-tab-count">{t.count}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          id={`work-panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`work-tab-${tab}`}
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
          transition={{ duration: reduce ? 0.01 : 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          {tab === 'sites' ? <SitesGrid /> : <VideosGrid onOpen={setLightbox} />}
        </motion.div>
      </AnimatePresence>

      <div style={{ textAlign: 'center', marginTop: 'clamp(2rem, 4vw, 3rem)', paddingInline: 'var(--grid-gutter)' }}>
        <Link href="/realisations" className="btn-ghost" id="projects-cta">
          Voir toutes les réalisations
        </Link>
      </div>

      <MotionLightbox
        videos={MOTION_VIDEOS}
        currentIndex={lightbox}
        onClose={() => setLightbox(null)}
        onSelectIndex={setLightbox}
      />

      <style>{`
        .work-head {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-end;
          justify-content: space-between;
          gap: 1.5rem 2rem;
          margin-bottom: clamp(2rem, 4vw, 3rem);
        }
        .work-tabs {
          display: inline-flex;
          padding: 4px;
          gap: 4px;
          border-radius: var(--radius-full);
          background: var(--color-surface-elevated);
          border: 1px solid var(--color-border-strong);
        }
        .work-tab {
          position: relative;
          min-height: 44px;
          min-width: 104px;
          padding: 0.5rem 1.25rem;
          border: 0;
          border-radius: var(--radius-full);
          background: transparent;
          color: var(--color-cream-dim);
          font-family: var(--font-body);
          font-size: 0.9375rem;
          font-weight: 500;
          cursor: pointer;
          transition: color 0.25s ease;
          -webkit-tap-highlight-color: transparent;
        }
        .work-tab.is-active { color: var(--color-black); font-weight: 600; }
        .work-tab:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }
        .work-tab-pill {
          position: absolute;
          inset: 0;
          border-radius: var(--radius-full);
          background: var(--color-accent);
        }
        .work-tab-text { position: relative; display: inline-flex; align-items: center; gap: 0.5rem; }
        .work-tab-count {
          font-family: var(--font-mono);
          font-size: 0.75rem;
          opacity: 0.7;
        }

        /* Rail : défilement horizontal sur mobile, grille sur desktop */
        .work-rail {
          display: flex;
          gap: 1rem;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          padding-inline: var(--grid-gutter);
          scroll-padding-inline: var(--grid-gutter);
          padding-bottom: 0.5rem;
          scrollbar-width: none;
          overscroll-behavior-x: contain;
        }
        .work-rail::-webkit-scrollbar { display: none; }
        .work-rail > * { scroll-snap-align: start; flex: 0 0 82%; }
        .work-rail--videos > * { flex-basis: 70%; }

        .work-card {
          display: flex;
          flex-direction: column;
          color: inherit;
          text-decoration: none;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          background: var(--color-black);
          overflow: hidden;
          transition: border-color 0.3s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        /* Couches média : zoom d'entrée, puis parallaxe (desktop) dans un cadre overflow hidden */
        .work-media-layer, .work-media-parallax { position: absolute; inset: 0; display: block; }
        @media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
          .work-media-parallax { inset: -5% 0; }
        }
        .work-card-visual {
          position: relative;
          aspect-ratio: 4 / 3;
          background: var(--color-surface-elevated);
          overflow: hidden;
        }
        .work-card-body { padding: 1rem 1.125rem 1.25rem; display: flex; flex-direction: column; gap: 0.35rem; }
        .work-card-cat {
          font-family: var(--font-mono);
          font-size: 0.75rem;
          letter-spacing: var(--tracking-wider);
          text-transform: uppercase;
          color: var(--color-accent);
        }
        .work-card-title {
          font-family: var(--font-display);
          font-size: 1.125rem;
          font-weight: 700;
          color: var(--color-cream);
          margin: 0;
        }
        .work-card-line {
          font-size: 0.9rem;
          line-height: 1.45;
          color: var(--color-cream-dim);
          margin: 0;
        }

        .work-video-card {
          padding: 0;
          text-align: left;
          cursor: pointer;
          font: inherit;
        }
        .work-video {
          position: relative;
          display: block;
          aspect-ratio: 4 / 5;
          overflow: hidden;
          background: #111214;
        }
        .work-video img, .work-video video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .work-video video { opacity: 0; transition: opacity 0.3s ease; }
        .work-video-card.is-playing video { opacity: 1; }
        .work-video-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 40%);
        }
        .work-video-play {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 52px;
          height: 52px;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          background: rgba(255,255,255,0.18);
          border: 1px solid rgba(255,255,255,0.3);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          transition: transform 0.25s ease, background 0.25s ease, color 0.25s ease;
        }
        .work-card:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 3px; }

        @media (hover: hover) and (pointer: fine) {
          /* Inclinaison 3D (--rx / --ry posées par desktopEffects) + élévation */
          .work-card { transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--lift, 0px)); }
          .work-card:hover { border-color: rgba(200, 240, 74, 0.35); --lift: -4px; }
        }
        @media (hover: hover) {
          .work-video-card:hover .work-video-play { background: var(--color-accent); color: #000; transform: translate(-50%, -50%) scale(1.1); }
        }

        @media (min-width: 640px) {
          .work-rail > * { flex-basis: 46%; }
          .work-rail--videos > * { flex-basis: 36%; }
        }
        @media (min-width: 1024px) {
          .work-rail {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1.5rem;
            overflow: visible;
            max-width: var(--container);
            margin: 0 auto;
            padding-bottom: 0;
          }
          .work-rail > * { flex: none; }
          .work-rail--videos { grid-template-columns: repeat(4, 1fr); }
        }
      `}</style>
    </section>
  );
}

function SitesGrid() {
  const projects = PROJECTS.filter((p) => p.status !== 'draft');
  return (
    <div className="work-rail">
      {projects.map((project) => {
        const body = (
          <>
            <div className="work-card-visual" data-reveal-media>
              <div className="work-media-layer" data-reveal-scale>
                <div className="work-media-parallax" data-parallax-media>
                  <ProjectVisual project={project} />
                </div>
              </div>
            </div>
            <div className="work-card-body">
              <span className="work-card-cat">{project.category}</span>
              <h3 className="work-card-title">{project.title}</h3>
              <p className="work-card-line">{project.tagline ?? project.description}</p>
            </div>
          </>
        );
        const label = `${project.title} : ${project.tagline ?? project.category}`;
        return project.linkExternal && project.url ? (
          <a
            key={project.id}
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="work-card"
            data-cursor="project"
            aria-label={`${label} (nouvel onglet)`}
          >
            {body}
          </a>
        ) : (
          <Link
            key={project.id}
            href={`/realisations/${project.slug}`}
            className="work-card"
            data-cursor="project"
            aria-label={label}
          >
            {body}
          </Link>
        );
      })}
      {/* Carte « portfolio » seulement pour compléter une rangée de 3 */}
      {projects.length % 3 !== 0 && (
      <Link href="/realisations" className="work-card work-card-more" aria-label="Voir toutes les réalisations">
        <div
          style={{
            flex: 1,
            minHeight: '220px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'flex-end',
            gap: '0.75rem',
            padding: '1.5rem',
            background: 'radial-gradient(circle at 80% 20%, rgba(200,240,74,0.12), transparent 60%)',
          }}
        >
          <span className="work-card-cat">Et d’autres projets</span>
          <span className="work-card-title" style={{ fontSize: '1.5rem' }}>
            Voir tout le portfolio <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
      )}
    </div>
  );
}

function VideosGrid({ onOpen }: { onOpen: (i: number) => void }) {
  const [playing, setPlaying] = useState<number | null>(null);
  const refs = useRef<(HTMLVideoElement | null)[]>([]);

  const start = (i: number) => {
    if (window.matchMedia('(hover: none)').matches) return;
    const v = refs.current[i];
    if (!v) return;
    v.play().then(() => setPlaying(i)).catch(() => {});
  };
  const stop = (i: number) => {
    refs.current[i]?.pause();
    setPlaying((p) => (p === i ? null : p));
  };

  return (
    <div className="work-rail work-rail--videos">
      {MOTION_VIDEOS.map((video, i) => (
        <button
          key={video.id}
          type="button"
          className={`work-card work-video-card ${playing === i ? 'is-playing' : ''}`}
          aria-label={`Lire la vidéo ${video.title}`}
          onClick={() => onOpen(i)}
          onMouseEnter={() => start(i)}
          onMouseLeave={() => stop(i)}
          onFocus={() => start(i)}
          onBlur={() => stop(i)}
        >
          <span className="work-video" data-reveal-media>
          <span className="work-media-layer" data-reveal-scale>
          <span className="work-media-parallax" data-parallax-media>
          <picture>
            <source srcSet={video.posterAvif} type="image/avif" />
            <source srcSet={video.posterWebp} type="image/webp" />
            <img src={video.posterJpg} alt="" loading="lazy" />
          </picture>
          <video
            ref={(el) => {
              refs.current[i] = el;
            }}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
          >
            {video.teaserWebm && <source src={video.teaserWebm} type="video/webm" />}
            <source src={video.teaserMp4} type="video/mp4" />
          </video>
          </span>
          </span>
          <span className="work-video-shade" />
          <span className="work-video-play" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'translateX(1.5px)' }}>
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </span>
          </span>
          <span className="work-card-body">
            <span className="work-card-cat">{video.category}</span>
            <span className="work-card-title">{video.title}</span>
            <span className="work-card-line">{video.tagline}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
