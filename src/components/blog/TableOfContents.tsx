'use client';

import { useEffect, useState } from 'react';
import type { HeadingItem } from '@/lib/blog';
import { getLenis } from '@/hooks/useLenis';

interface TableOfContentsProps {
  headings: HeadingItem[];
  /** 'sidebar' : liste toujours ouverte (colonne collante desktop). 'collapsible' : bloc repliable (mobile/tablette). */
  variant?: 'sidebar' | 'collapsible';
}

const NAV_OFFSET = 100;

/** Section en cours : le dernier titre passé au-dessus du tiers haut de l'écran. */
function useActiveHeading(ids: string[]) {
  const [activeId, setActiveId] = useState('');
  useEffect(() => {
    if (!ids.length) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const limit = window.innerHeight * 0.3;
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top - limit <= 0) current = id;
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ids]);
  return activeId;
}

export default function TableOfContents({ headings, variant = 'sidebar' }: TableOfContentsProps) {
  const [open, setOpen] = useState(false);
  const activeId = useActiveHeading(headings.map((h) => h.id));

  if (!headings.length) return null;

  const go = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { offset: -NAV_OFFSET });
    else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET, behavior: 'smooth' });
    history.replaceState(null, '', `#${id}`);
    setOpen(false);
  };

  const list = (
    <ol className="toc-list">
      {headings.map((h) => (
        <li key={h.id} className={h.level === 3 ? 'toc-sub' : undefined}>
          <a
            href={`#${h.id}`}
            onClick={(e) => go(e, h.id)}
            className={activeId === h.id ? 'is-active' : undefined}
            aria-current={activeId === h.id ? 'location' : undefined}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <nav aria-label="Sommaire" className={`toc toc--${variant}`}>
      {variant === 'collapsible' ? (
        <>
          <button type="button" className="toc-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span className="toc-title">Sommaire</span>
            <span className="toc-chevron" aria-hidden="true" />
          </button>
          <div className="toc-panel" hidden={!open}>
            {list}
          </div>
        </>
      ) : (
        <>
          <p className="toc-title">Sommaire</p>
          {list}
        </>
      )}

      <style>{`
        .toc { font-family: var(--font-body); }
        .toc-title {
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--color-cream-dim);
          margin: 0;
        }
        .toc-list { list-style: none; margin: 0; padding: 0; }
        .toc-list li + li { margin-top: 0.15rem; }
        .toc-list a {
          display: block;
          position: relative;
          padding: 0.4rem 0 0.4rem 1rem;
          font-size: 0.875rem;
          line-height: 1.4;
          color: var(--color-cream-dim);
          text-decoration: none;
          border-left: 1px solid var(--color-border-strong);
          transition: color 0.2s ease, border-color 0.2s ease;
        }
        .toc-list .toc-sub a { padding-left: 1.75rem; font-size: 0.8125rem; color: var(--color-cream-muted); }
        .toc-list a:hover { color: var(--color-cream); }
        .toc-list a.is-active { color: var(--color-accent); border-left-color: var(--color-accent); }

        .toc--sidebar .toc-title { margin-bottom: 1rem; }
        .toc--sidebar .toc-list { max-height: calc(100vh - 260px); overflow-y: auto; scrollbar-width: thin; }

        .toc--collapsible {
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 12px;
        }
        .toc-toggle {
          width: 100%;
          min-height: 52px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 1.25rem;
          background: none;
          border: 0;
          color: var(--color-cream);
          cursor: pointer;
        }
        .toc-toggle .toc-title { color: var(--color-cream); }
        .toc-chevron {
          width: 9px;
          height: 9px;
          border-right: 1.5px solid var(--color-accent);
          border-bottom: 1.5px solid var(--color-accent);
          transform: translateY(-3px) rotate(45deg);
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .toc-toggle[aria-expanded='true'] .toc-chevron { transform: translateY(2px) rotate(-135deg); }
        .toc-panel { padding: 0 1.25rem 1.1rem; }
        .toc-panel .toc-list a { padding-block: 0.55rem; }
        @media (prefers-reduced-motion: reduce) {
          .toc-chevron { transition: none; }
        }
      `}</style>
    </nav>
  );
}
