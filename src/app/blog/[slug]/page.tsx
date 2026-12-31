import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getPostBySlug, getRelatedPosts, getAllPosts, slugify } from '@/lib/blog';
import { getWhatsAppUrl, WHATSAPP_MESSAGES } from '@/config/offres';
import ReadingProgressBar from '@/components/blog/ReadingProgressBar';
import TableOfContents from '@/components/blog/TableOfContents';
import ShareButtons from '@/components/blog/ShareButtons';

interface PageProps {
  params: Promise<{ slug: string }>;
}

const SITE = 'https://www.digitechweb.online';

export async function generateStaticParams() {
  const posts = getAllPosts(true);
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug, true);

  if (!post) {
    return {
      title: 'Article introuvable — Digitech Web',
    };
  }

  // Title: keep <= 60 characters
  let title = post.title;
  if (title.length > 60) {
    const parts = title.split('|');
    if (parts[0].trim().length <= 60) {
      title = parts[0].trim();
    } else {
      title = title.substring(0, 57) + '...';
    }
  }

  // Description: keep around 150-160 characters
  let description = post.description;
  if (description.length > 160) {
    description = description.substring(0, 157) + '...';
  }

  const url = `${SITE}/blog/${post.slug}`;
  // Carte de partage 1200×630 générée avec la photo de couverture (opengraph-image.tsx)
  const ogImage = { url: `/blog/${post.slug}/opengraph-image`, width: 1200, height: 630, alt: post.coverAlt || post.title };

  return {
    title,
    description,
    authors: [{ name: post.author, url: `${SITE}/a-propos` }],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      siteName: 'Digitech Web',
      locale: 'fr_FR',
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      authors: [post.author],
      section: post.category,
      tags: post.tags,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [ogImage.url],
    },
  };
}

const formatDate = (dateStr: string) => {
  try {
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return dateStr;
  }
};

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug, process.env.NODE_ENV !== 'production');

  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedPosts(post.slug, post.category, 2);
  const articleUrl = `${SITE}/blog/${post.slug}`;
  const isUpdated = !!post.updated && post.updated !== post.date;
  // Sommaire : H2 + H3, sans les questions de la FAQ (affichées en accordéon)
  const faqIds = new Set(post.faqs.map((f) => slugify(f.question)));
  const tocHeadings = post.headings.filter((h) => !faqIds.has(h.id));

  // Données structurées
  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    inLanguage: 'fr-FR',
    articleSection: post.category,
    author: {
      '@type': 'Person',
      name: post.author,
      jobTitle: 'Fondateur de Digitech Web',
      url: `${SITE}/a-propos`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Digitech Web',
      url: SITE,
      foundingDate: '2022',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE}/images/digi-logo.png`,
      },
    },
    image: {
      '@type': 'ImageObject',
      url: `${SITE}${post.coverImage}`,
      caption: post.coverAlt,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    keywords: post.tags.join(', '),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: articleUrl },
    ],
  };

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Yembit Saïmon',
    alternateName: ['Yembit Saimon', 'Saïmon Yembit', 'Saimon Yembit'],
    jobTitle: 'Fondateur & Développeur Web',
    worksFor: {
      '@type': 'Organization',
      name: 'Digitech Web',
      url: SITE,
      foundingDate: '2022',
    },
    url: `${SITE}/a-propos`,
    image: `${SITE}/images/founder.jpg`,
    sameAs: ['https://www.instagram.com/digitech_web1/'],
  };

  const faqJsonLd =
    post.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: post.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        }
      : null;

  return (
    <>
      <ReadingProgressBar />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {(post.category === 'Portrait' || post.author === 'Yembit Saïmon') && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      )}
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}

      {post.status === 'draft' && (
        <div className="post-draft">⚠️ Mode Brouillon — Cet article est visible uniquement en développement local.</div>
      )}

      <article className={`post${post.status === 'draft' ? ' post--draft' : ''}`}>
        <div className="post-wrap">
          {/* ---------- En-tête ---------- */}
          <header className="post-head">
            <nav aria-label="Fil d'Ariane" className="post-crumbs">
              <Link href="/blog">Blog</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{post.category}</span>
            </nav>

            <span className="post-cat">{post.category}</span>

            <h1 className="post-title">{post.title}</h1>

            <p className="post-lead">{post.description}</p>

            <div className="post-byline">
              <span className="post-avatar">
                <Image
                  src="/images/founder.jpg"
                  alt=""
                  width={48}
                  height={48}
                  sizes="48px"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' }}
                />
              </span>
              <span className="post-byline-text">
                <span className="post-author">
                  <Link href="/a-propos">{post.author}</Link>
                  <span className="post-sep post-sep--wide" aria-hidden="true">·</span>
                  <span className="post-role">Fondateur de Digitech Web</span>
                </span>
                <span className="post-meta">
                  <span className="post-meta-group">
                    <span>
                      Publié le <time dateTime={post.date}>{formatDate(post.date)}</time>
                    </span>
                    <span className="post-sep" aria-hidden="true">·</span>
                    <span>{post.readingTime} min de lecture</span>
                  </span>
                  {isUpdated && (
                    <span className="post-meta-group">
                      <span className="post-sep post-sep--wide" aria-hidden="true">·</span>
                      <span>
                        Mis à jour le <time dateTime={post.updated}>{formatDate(post.updated!)}</time>
                      </span>
                    </span>
                  )}
                </span>
              </span>
            </div>
          </header>

          {/* ---------- Couverture ---------- */}
          <figure className="post-cover">
            <Image
              src={post.coverImage}
              alt={post.coverAlt || post.title}
              fill
              priority
              sizes="(max-width: 767px) 92vw, (max-width: 1199px) 720px, 1040px"
              style={{ objectFit: 'cover', objectPosition: 'center 15%' }}
            />
          </figure>

          {/* ---------- Corps + sommaire ---------- */}
          <div className="post-layout">
            <div className="post-main">
              <div className="post-toc-mobile">
                <TableOfContents headings={tocHeadings} variant="collapsible" />
              </div>

              <div className="blog-prose" dangerouslySetInnerHTML={{ __html: post.htmlContent }} />

              {/* ---------- Fin d'article ---------- */}
              <div className="post-share">
                <ShareButtons url={articleUrl} title={post.title} />
              </div>

              <aside className="post-author-box" aria-label="À propos de l'auteur">
                <span className="post-author-photo">
                  <Image
                    src="/images/founder.jpg"
                    alt="Yembit Saïmon, fondateur de Digitech Web"
                    width={72}
                    height={72}
                    sizes="72px"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' }}
                  />
                </span>
                <div>
                  <p className="post-author-name">Yembit Saïmon</p>
                  <p className="post-author-bio">
                    Développeur web et entrepreneur à Casablanca, fondateur de Digitech Web et de Shopishap.
                    Il conçoit des sites, des boutiques en ligne et des logiciels pensés d&apos;abord pour le mobile.
                  </p>
                  <Link href="/a-propos" className="post-author-link">
                    À propos <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </aside>

              <section className="post-cta" aria-labelledby="post-cta-title">
                <h2 id="post-cta-title">Un projet web en tête ?</h2>
                <p>Site vitrine, boutique en ligne, portfolio ou logiciel : parlons-en directement.</p>
                <div className="post-cta-actions">
                  <Link href="/contact" className="btn-primary">
                    Démarrer un projet
                  </Link>
                  <a
                    href={getWhatsAppUrl(WHATSAPP_MESSAGES.ctaFinal)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp-outline"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
                      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
                    </svg>
                    Écrire sur WhatsApp
                  </a>
                </div>
              </section>
            </div>

            <aside className="post-toc-side">
              <TableOfContents headings={tocHeadings} variant="sidebar" />
            </aside>
          </div>

          {/* ---------- Articles recommandés ---------- */}
          {relatedPosts.length > 0 && (
            <section className="post-related">
              <h2>Articles recommandés</h2>
              <div className="post-related-grid">
                {relatedPosts.map((related) => (
                  <Link key={related.slug} href={`/blog/${related.slug}`} className="post-related-card">
                    <span className="post-cat">{related.category}</span>
                    <h3>{related.title}</h3>
                    <p>{related.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>

      <style>{`
        .post-draft {
          background: rgba(239, 68, 68, 0.15);
          border-bottom: 1px solid rgba(239, 68, 68, 0.4);
          color: #fca5a5;
          padding: 6rem var(--grid-gutter) 0.75rem;
          text-align: center;
          font-size: 0.85rem;
          font-weight: 500;
        }
        .post {
          padding: clamp(7rem, 11vw, 10rem) var(--grid-gutter) var(--section-md);
        }
        .post--draft { padding-top: 2rem; }
        .post-wrap { max-width: 720px; margin: 0 auto; }
        @media (min-width: 1200px) { .post-wrap { max-width: 1040px; } }

        /* En-tête */
        .post-head { max-width: 820px; }
        .post-crumbs {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
          color: var(--color-cream-muted);
          margin-bottom: 1.5rem;
        }
        .post-crumbs a { color: var(--color-cream-dim); text-decoration: none; transition: color 0.2s ease; }
        .post-crumbs a:hover { color: var(--color-cream); }
        .post-crumbs [aria-current] { color: var(--color-cream-dim); }
        .post-cat {
          display: inline-flex;
          align-items: center;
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
        .post-title {
          margin-top: 1.1rem;
          font-family: var(--font-display);
          font-size: clamp(2rem, 1.35rem + 2.9vw, 3.4rem);
          font-weight: 700;
          line-height: 1.08;
          letter-spacing: -0.025em;
          color: var(--color-cream);
          overflow-wrap: break-word;
        }
        .post-lead {
          margin-top: 1.25rem;
          max-width: 62ch;
          font-size: clamp(1.1rem, 1.02rem + 0.4vw, 1.3rem);
          line-height: 1.55;
          color: var(--color-cream-dim);
        }
        .post-byline {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          margin-top: 1.75rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--color-border);
        }
        .post-avatar {
          flex-shrink: 0;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          overflow: hidden;
          border: 1px solid var(--color-border-strong);
          background: var(--color-surface);
        }
        .post-byline-text { display: flex; flex-direction: column; gap: 0.2rem; min-width: 0; }
        .post-author { font-size: 0.9375rem; color: var(--color-cream); font-weight: 500; }
        .post-author a { color: inherit; text-decoration: none; }
        .post-author a:hover { color: var(--color-accent); }
        .post-role { color: var(--color-cream-dim); font-weight: 400; }
        .post-meta { display: flex; flex-wrap: wrap; row-gap: 0.15rem; font-size: 0.8125rem; color: var(--color-cream-muted); }
        .post-meta-group { white-space: nowrap; }
        .post-sep { padding-inline: 0.45em; color: var(--color-cream-muted); }
        /* Mobile : fonction et date de mise à jour sur leur propre ligne, sans séparateur orphelin */
        @media (max-width: 767px) {
          .post-author { display: flex; flex-direction: column; }
          .post-sep--wide { display: none; }
          .post-meta { flex-direction: column; }
        }

        /* Couverture */
        .post-cover {
          position: relative;
          margin: 2.25rem 0 0;
          aspect-ratio: 4 / 3;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid var(--color-border);
          background: var(--color-surface);
        }
        @media (min-width: 768px) { .post-cover { aspect-ratio: 16 / 9; margin-top: 2.75rem; } }

        /* Corps + sommaire */
        .post-layout { margin-top: clamp(2.5rem, 5vw, 4rem); }
        .post-main { max-width: 680px; min-width: 0; }
        .post-toc-mobile { margin-bottom: 2.25rem; }
        .post-toc-side { display: none; }
        @media (min-width: 1200px) {
          .post-layout {
            display: grid;
            grid-template-columns: minmax(0, 680px) 240px;
            justify-content: space-between;
            align-items: start;
          }
          .post-toc-mobile { display: none; }
          .post-toc-side { display: block; position: sticky; top: 110px; }
        }

        /* Fin d'article */
        .post-share { margin-top: 3.5rem; padding-top: 1.75rem; border-top: 1px solid var(--color-border); }
        .post-author-box {
          display: flex;
          gap: 1.25rem;
          align-items: flex-start;
          margin-top: 2.5rem;
          padding: 1.5rem;
          border-radius: 16px;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
        }
        .post-author-photo {
          flex-shrink: 0;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid var(--color-accent);
        }
        .post-author-name { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; color: var(--color-cream); }
        .post-author-bio { margin-top: 0.35rem; font-size: 0.9375rem; line-height: 1.6; color: var(--color-cream-dim); }
        .post-author-link {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          min-height: 44px;
          margin-top: 0.25rem;
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-accent);
          text-decoration: none;
        }
        .post-author-link span { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .post-author-link:hover span { transform: translateX(4px); }
        @media (max-width: 479px) {
          .post-author-box { flex-direction: column; gap: 1rem; }
          .post-author-photo { width: 60px; height: 60px; }
        }

        .post-cta {
          margin-top: 3rem;
          padding: clamp(1.75rem, 4vw, 2.75rem) clamp(1.25rem, 4vw, 2.5rem);
          border-radius: 20px;
          background:
            radial-gradient(120% 140% at 0% 0%, rgba(200, 240, 74, 0.09) 0%, rgba(200, 240, 74, 0) 55%),
            var(--color-surface);
          border: 1px solid rgba(200, 240, 74, 0.2);
        }
        .post-cta h2 {
          font-family: var(--font-display);
          font-size: clamp(1.5rem, 1.25rem + 1.2vw, 2rem);
          font-weight: 700;
          line-height: 1.15;
          letter-spacing: -0.02em;
          color: var(--color-cream);
        }
        .post-cta p { margin-top: 0.75rem; max-width: 46ch; font-size: 1rem; line-height: 1.6; color: var(--color-cream-dim); }
        .post-cta-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.75rem; }
        .post-cta-actions > a { min-height: 48px; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; }
        @media (max-width: 479px) { .post-cta-actions > a { width: 100%; } }

        /* Recommandés */
        .post-related { margin-top: 5rem; padding-top: 3rem; border-top: 1px solid var(--color-border); }
        .post-related h2 { font-family: var(--font-display); font-size: 1.5rem; font-weight: 700; color: var(--color-cream); margin-bottom: 1.5rem; }
        .post-related-grid { display: grid; gap: 1.25rem; }
        @media (min-width: 768px) { .post-related-grid { grid-template-columns: 1fr 1fr; } }
        .post-related-card {
          display: block;
          padding: 1.5rem;
          border-radius: 14px;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          text-decoration: none;
          transition: border-color 0.25s ease;
        }
        .post-related-card:hover { border-color: rgba(200, 240, 74, 0.4); }
        .post-related-card h3 { margin-top: 0.85rem; font-family: var(--font-display); font-size: 1.1rem; font-weight: 600; color: var(--color-cream); }
        .post-related-card p { margin-top: 0.5rem; font-size: 0.875rem; line-height: 1.55; color: var(--color-cream-dim); }
      `}</style>
    </>
  );
}
