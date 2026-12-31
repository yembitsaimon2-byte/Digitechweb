'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { BlogPostMeta } from '@/lib/blog';

interface BlogListClientProps {
  initialPosts: BlogPostMeta[];
}

const ALL_CATEGORIES = ['Tous', 'Portrait', 'Services', 'Études de cas', 'Conseils'] as const;

export default function BlogListClient({ initialPosts }: BlogListClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');

  // N'affiche que les catégories qui ont au moins un article (plus "Tous")
  const activeCategories = useMemo(() => {
    const presentCategories = new Set(initialPosts.map((p) => p.category));
    return ALL_CATEGORIES.filter((cat) => cat === 'Tous' || presentCategories.has(cat));
  }, [initialPosts]);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'Tous') return initialPosts;
    return initialPosts.filter((p) => p.category === selectedCategory);
  }, [initialPosts, selectedCategory]);

  const featuredPost = filteredPosts[0];
  const gridPosts = filteredPosts.slice(1);

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div>
      {/* Category filters */}
      {activeCategories.length > 1 && (
        <div
          role="tablist"
          aria-label="Filtrer par catégorie"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '3rem',
          }}
        >
          {activeCategories.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(category)}
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  letterSpacing: '0.04em',
                  padding: '0.5rem 1.15rem',
                  borderRadius: '9999px',
                  backgroundColor: isSelected ? 'var(--color-cream, #f5f5f0)' : 'var(--color-surface, #141414)',
                  color: isSelected ? 'var(--color-black, #0a0a0a)' : 'var(--color-cream-dim, #a3a3a3)',
                  border: isSelected
                    ? '1px solid var(--color-cream, #f5f5f0)'
                    : '1px solid var(--color-border, #262626)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}

      {/* À la une */}
      {featuredPost && (
        <Link href={`/blog/${featuredPost.slug}`} className="bl-feature">
          <div className="bl-feature-media">
            <Image
              src={featuredPost.coverImage}
              alt={featuredPost.coverAlt || featuredPost.title}
              fill
              sizes="(max-width: 1023px) 92vw, 640px"
              priority
              className="bl-zoom"
              style={{ objectFit: 'cover', objectPosition: 'center 15%' }}
            />
            {featuredPost.status === 'draft' && <span className="bl-draft">Brouillon</span>}
          </div>

          <div className="bl-feature-body">
            <div className="bl-feature-top">
              <span className="bl-pill">{featuredPost.category}</span>
              <span className="bl-flag">À la une</span>
            </div>
            <h2 className="bl-feature-title">{featuredPost.title}</h2>
            <p className="bl-feature-desc">{featuredPost.description}</p>
            <div className="bl-foot">
              <span>
                {formatDate(featuredPost.date)} · {featuredPost.readingTime} min de lecture
              </span>
              <span className="bl-more">
                Lire l&apos;article <span aria-hidden="true">→</span>
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Autres articles */}
      {gridPosts.length > 0 && (
        <div className="bl-grid">
          {gridPosts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="bl-card">
              <div className="bl-card-media">
                <Image
                  src={post.coverImage}
                  alt={post.coverAlt || post.title}
                  fill
                  sizes="(max-width: 767px) 92vw, (max-width: 1199px) 46vw, 380px"
                  className="bl-zoom"
                  style={{ objectFit: 'cover', objectPosition: 'center 15%' }}
                />
                {post.status === 'draft' && <span className="bl-draft">Brouillon</span>}
              </div>
              <div className="bl-card-body">
                <span className="bl-pill">{post.category}</span>
                <h3 className="bl-card-title">{post.title}</h3>
                <p className="bl-card-desc">{post.description}</p>
                <div className="bl-foot">
                  <span>
                    {formatDate(post.date)} · {post.readingTime} min
                  </span>
                  <span className="bl-more">
                    Lire <span aria-hidden="true">→</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Empty state */}
      {filteredPosts.length === 0 && (
        <div
          style={{
            padding: '4rem 1rem',
            textAlign: 'center',
            color: 'var(--color-cream-dim, #a3a3a3)',
          }}
        >
          <p>
            {selectedCategory === 'Tous'
              ? 'Aucun article pour le moment. Revenez bientôt.'
              : 'Aucun article trouvé dans cette catégorie pour le moment.'}
          </p>
        </div>
      )}
      <style>{`
        .bl-feature {
          display: grid;
          grid-template-columns: 1fr;
          margin-bottom: 4rem;
          text-decoration: none;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 20px;
          overflow: hidden;
          transition: border-color 0.3s ease;
        }
        .bl-feature:hover { border-color: rgba(200, 240, 74, 0.35); }
        .bl-feature-media {
          position: relative;
          aspect-ratio: 4 / 3;
          overflow: hidden;
          background: var(--color-surface-elevated);
        }
        .bl-feature-body {
          display: flex;
          flex-direction: column;
          padding: 1.5rem;
        }
        @media (min-width: 768px) { .bl-feature-body { padding: 2rem; } }
        @media (min-width: 1024px) {
          .bl-feature { grid-template-columns: 7fr 5fr; }
          .bl-feature-media { aspect-ratio: auto; min-height: 420px; }
          .bl-feature-body { padding: 2.5rem; justify-content: center; }
        }
        .bl-feature-top { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
        .bl-pill {
          display: inline-flex;
          align-items: center;
          align-self: flex-start;
          padding: 0.3rem 0.75rem;
          border-radius: 9999px;
          background: rgba(200, 240, 74, 0.1);
          border: 1px solid rgba(200, 240, 74, 0.28);
          color: var(--color-accent);
          font-family: var(--font-body);
          font-size: 0.6875rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          line-height: 1.2;
        }
        .bl-flag { font-size: 0.75rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-cream-muted); }
        .bl-feature-title {
          margin-top: 1.1rem;
          font-family: var(--font-display);
          font-size: clamp(1.5rem, 1.2rem + 1.3vw, 2.15rem);
          font-weight: 700;
          line-height: 1.15;
          letter-spacing: -0.02em;
          color: var(--color-cream);
          transition: color 0.25s ease;
        }
        .bl-feature-desc, .bl-card-desc {
          margin-top: 0.9rem;
          font-size: 0.975rem;
          line-height: 1.6;
          color: var(--color-cream-dim);
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .bl-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.5rem 1rem;
          margin-top: 1.75rem;
          padding-top: 1.1rem;
          border-top: 1px solid var(--color-border);
          font-size: 0.8125rem;
          color: var(--color-cream-muted);
        }
        .bl-more { display: inline-flex; align-items: center; gap: 0.4rem; font-weight: 600; color: var(--color-cream); transition: color 0.25s ease; }
        .bl-more span { display: inline-block; transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1); }
        .bl-zoom { transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1); }
        .bl-draft {
          position: absolute;
          top: 1rem;
          left: 1rem;
          z-index: 2;
          padding: 0.25rem 0.6rem;
          border-radius: 4px;
          background: rgba(239, 68, 68, 0.9);
          color: #fff;
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .bl-grid { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
        @media (min-width: 768px) { .bl-grid { grid-template-columns: 1fr 1fr; } }
        @media (min-width: 1200px) { .bl-grid { grid-template-columns: repeat(3, 1fr); gap: 2rem; } }
        .bl-card {
          display: flex;
          flex-direction: column;
          text-decoration: none;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 16px;
          overflow: hidden;
          transition: border-color 0.3s ease;
        }
        .bl-card:hover { border-color: rgba(200, 240, 74, 0.35); }
        .bl-card-media { position: relative; aspect-ratio: 16 / 10; overflow: hidden; background: var(--color-surface-elevated); }
        .bl-card-body { display: flex; flex-direction: column; flex-grow: 1; padding: 1.5rem; }
        .bl-card-title {
          margin-top: 0.9rem;
          font-family: var(--font-display);
          font-size: 1.2rem;
          font-weight: 700;
          line-height: 1.25;
          color: var(--color-cream);
          transition: color 0.25s ease;
        }
        .bl-card-desc { -webkit-line-clamp: 2; font-size: 0.9rem; }
        .bl-card .bl-foot { margin-top: auto; padding-top: 1rem; }
        .bl-card-desc + .bl-foot { margin-top: 1.5rem; }

        @media (hover: hover) {
          .bl-feature:hover .bl-zoom, .bl-card:hover .bl-zoom { transform: scale(1.04); }
          .bl-feature:hover .bl-feature-title, .bl-card:hover .bl-card-title { color: var(--color-accent); }
          .bl-feature:hover .bl-more, .bl-card:hover .bl-more { color: var(--color-accent); }
          .bl-feature:hover .bl-more span, .bl-card:hover .bl-more span { transform: translateX(5px); }
        }
        .bl-feature:focus-visible, .bl-card:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 4px; }
        @media (prefers-reduced-motion: reduce) {
          .bl-zoom, .bl-more span { transition: none; }
          .bl-feature:hover .bl-zoom, .bl-card:hover .bl-zoom { transform: none; }
        }
      `}</style>
    </div>
  );
}
