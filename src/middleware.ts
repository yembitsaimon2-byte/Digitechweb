import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { COUNTRY_COOKIE } from './lib/geo';

/**
 * Recopie le pays détecté par Vercel (en-tête x-vercel-ip-country) dans le cookie dw_country.
 * Le script inline du layout en déduit la monnaie et l'indicatif avant le premier affichage.
 * Ne réécrit pas la page et ne la rend pas dynamique (les pages restent statiques).
 * Sans en-tête (local, autre hébergeur) : rien n'est posé, le navigateur sert de repli.
 */
const CANONICAL_ORIGIN = 'https://www.digitechweb.online';

export function middleware(request: NextRequest) {
  // Secours SEO : l'adresse *.vercel.app de production renvoie vers le vrai domaine (308, même chemin et paramètres).
  // Les déploiements de prévisualisation (VERCEL_ENV 'preview') et localhost ne sont pas concernés.
  const host = (request.headers.get('host') || '').split(':')[0].toLowerCase();
  if (host.endsWith('.vercel.app') && process.env.VERCEL_ENV === 'production') {
    const { pathname, search } = request.nextUrl;
    return NextResponse.redirect(`${CANONICAL_ORIGIN}${pathname}${search}`, 308);
  }

  const response = NextResponse.next();
  const header = request.headers.get('x-vercel-ip-country');
  const country = header && /^[A-Za-z]{2}$/.test(header) ? header.toUpperCase() : null;

  if (country && request.cookies.get(COUNTRY_COOKIE)?.value !== country) {
    response.cookies.set(COUNTRY_COOKIE, country, {
      maxAge: 30 * 24 * 60 * 60, // 30 jours
      path: '/',
      sameSite: 'lax',
    });
  }
  // Ancien cookie de devise posé automatiquement : remplacé par dw_country + le choix mémorisé du visiteur
  if (request.cookies.has('dw_currency')) response.cookies.delete('dw_currency');

  return response;
}

export const config = {
  matcher: [
    /*
     * Pages HTML uniquement. Exclut : api, _next/static, _next/image et les fichiers
     * avec extension (favicon, sitemap, robots, images, vidéos, scripts…).
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|mp4|webm|ico|css|js|txt|xml)$).*)',
  ],
};
