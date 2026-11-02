import type { Metadata } from 'next';
import { PROJECTS } from '@/lib/data';
import { notFound } from 'next/navigation';
import CaseStudyView from '@/components/sections/CaseStudyView';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PROJECTS.filter((p) => p.video || (p.images && p.images.length > 0)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    return { title: 'Projet introuvable | Digitech Web' };
  }

  const posterImage = project.poster || (project.images && project.images[0]) || '/images/digi-logo.png';
  const canonicalUrl = `https://www.digitechweb.online/realisations/${slug}`;

  return {
    title: `${project.title} — Case Study | Digitech Web`,
    description: project.description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${project.title} — Case Study | Digitech Web`,
      description: project.description,
      url: canonicalUrl,
      siteName: 'Digitech Web',
      locale: 'fr_FR',
      type: 'article',
      images: [
        {
          url: posterImage,
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — Case Study | Digitech Web`,
      description: project.description,
      images: [posterImage],
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = PROJECTS.find(
    (p) => p.slug === slug && (p.video || (p.images && p.images.length > 0))
  );

  if (!project) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    headline: `${project.title} — Case Study | Digitech Web`,
    description: project.description,
    url: `https://www.digitechweb.online/realisations/${slug}`,
    image: project.poster || (project.images && project.images[0]),
    creator: {
      '@type': 'Organization',
      name: 'Digitech Web',
      url: 'https://www.digitechweb.online',
    },
    ...(project.url ? { sameAs: project.url, mainEntityOfPage: project.url } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CaseStudyView project={project} />
    </>
  );
}
