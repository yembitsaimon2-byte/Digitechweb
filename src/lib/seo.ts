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
 * L'image de partage vient de src/app/opengraph-image.tsx (convention de fichier, héritée).
 */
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
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}
