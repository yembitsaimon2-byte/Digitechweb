import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/data';

interface PageSeo {
  /** Chemin de la page, ex. '/services' ('/' pour l'accueil). */
  path: string;
  title: string;
  description: string;
}

/**
 * Canonique + Open Graph propres à une page, toujours sur https://www.digitechweb.online.
 * openGraph est réécrit en entier : Next fusionne les métadonnées de façon superficielle,
 * un objet partiel ferait perdre siteName, locale… hérités du layout.
 * Images : routes générées src/app/opengraph-image.tsx et twitter-image.tsx. Elles sont citées
 * explicitement car un openGraph/twitter défini par la page remplace celui du parent, image comprise.
 */
export const SHARE_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: 'Digitech Web — Agence Digitale Premium' };
export const TWITTER_IMAGE = '/twitter-image';

export function pageSeo({ path, title, description }: PageSeo): Metadata {
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      siteName: 'Digitech Web',
      url,
      title,
      description,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [TWITTER_IMAGE],
    },
  };
}
