/**
 * DIGITECH WEB — Types globaux
 */

export type ServiceId =
  | 'sites-web'
  | 'logiciels'
  | 'applications'
  | 'ecommerce'
  | 'branding'
  | 'strategie'
  | 'referencement'
  | 'motion-design';

export interface Service {
  id: ServiceId;
  number: string;
  title: string;
  description: string;
  items: string[];
}

export interface MotionVideo {
  id: string;
  title: string;
  category: string;
  slug: string;
  teaserMp4: string;
  teaserWebm?: string;
  fullMp4: string;
  posterJpg: string;
  posterWebp: string;
  posterAvif: string;
  duration: number; // in seconds
  uploadDate: string;
  jsonLdDescription: string;
  /** Une ligne, affichée sur l'accueil */
  tagline?: string;
}

export interface Project {
  id: string;
  number: string;
  title: string;
  category: string;
  location?: string;
  year?: string;
  description: string;
  /** Une ligne, affichée sur l'accueil */
  tagline?: string;
  slug: string;
  video?: string;
  videoOrientation?: 'horizontal' | 'vertical';
  videoAlt?: string;
  poster?: string;
  posterWebp?: string;
  posterAvif?: string;
  images?: string[];
  highlights?: string[];
  placeholder?: boolean;
  status?: 'published' | 'draft';
  url?: string;
  /** « Voir le projet » ouvre `url` dans un nouvel onglet au lieu de l'étude de cas */
  linkExternal?: boolean;
  challenge?: string;
  solution?: string;
  technologies?: string[];
}

export interface MethodStep {
  number: string;
  title: string;
  description: string;
  /** Une ligne, affichée sur l'accueil */
  short?: string;
}

export interface Technology {
  name: string;
  category: 'frontend' | 'backend' | 'design' | 'infra';
}

export type CursorState = 'default' | 'link' | 'project' | 'image' | 'button';
