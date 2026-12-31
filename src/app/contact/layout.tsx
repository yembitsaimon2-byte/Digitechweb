import type { Metadata } from 'next';
import { pageSeo } from '@/lib/seo';

export const metadata: Metadata = pageSeo({
  path: '/contact',
  title: 'Contact — Digitech Web',
  description:
    'Parlons de votre projet. Contactez Digitech Web pour démarrer votre projet digital : site web, logiciel, application ou identité visuelle.',
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
