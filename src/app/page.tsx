import type { Metadata } from 'next';
import HeroSection from '@/components/sections/HeroSection';
import WorkSection from '@/components/sections/WorkSection';
import OffersSection from '@/components/sections/OffersSection';
import HowWeWorkSection from '@/components/sections/HowWeWorkSection';
import AboutSection from '@/components/sections/AboutSection';
import TestimonialsSection from '@/components/sections/TestimonialsSection';
import CtaSection from '@/components/sections/CtaSection';
import { SITE_URL, MOTION_VIDEOS } from '@/lib/data';

const HOME_TITLE = 'Digitech Web — Sites web, boutiques en ligne et logiciels sur mesure';
const HOME_DESCRIPTION =
  'On crée le site qui fait vendre ton business : sites web, boutiques en ligne et logiciels sur mesure, à partir de 3 000 DH, avec un devis clair et sans surprise.';

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: 'https://www.digitechweb.online',
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://www.digitechweb.online',
    siteName: 'Digitech Web',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Digitech Web' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ['/og-image.jpg'],
  },
};

const videoObjectsLd = {
  '@context': 'https://schema.org',
  '@graph': MOTION_VIDEOS.map((video) => ({
    '@type': 'VideoObject',
    name: `${video.title} — ${video.category}`,
    description: video.jsonLdDescription,
    thumbnailUrl: `${SITE_URL}${video.posterJpg}`,
    uploadDate: `${video.uploadDate}T00:00:00+00:00`,
    duration: `PT${video.duration}S`,
    contentUrl: `${SITE_URL}${video.fullMp4}`,
  })),
};

/**
 * Page d'accueil — 6 sections : Hero (+ 4 services), Réalisations,
 * Formules, Comment on travaille, Fondateur, Appel à l'action.
 * Les contenus détaillés vivent sur /services, /realisations et /a-propos.
 */
export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoObjectsLd) }}
      />
      <HeroSection />
      <WorkSection />
      <OffersSection />
      <HowWeWorkSection />
      <AboutSection />
      {/* N'affiche rien tant qu'il n'y a pas de vrais témoignages */}
      <TestimonialsSection />
      <CtaSection />
    </>
  );
}
