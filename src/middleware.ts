import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { resolveCurrencyFromCountry, type CurrencyCode } from './config/offres';

/**
 * Middleware léger pour initialiser la devise selon le pays (en-tête Vercel x-vercel-ip-country)
 * Ne réécrit pas la page et ne la rend pas dynamique (la page d'accueil reste statique).
 */
export function middleware(request: NextRequest) {
  // Support du paramètre de test ?devise=MAD|FCFA|EUR
  const deviseParam = request.nextUrl.searchParams.get('devise');
  let forcedCurrency: CurrencyCode | null = null;
  if (deviseParam) {
    const upper = deviseParam.trim().toUpperCase();
    if (upper === 'MAD' || upper === 'FCFA' || upper === 'EUR') {
      forcedCurrency = upper as CurrencyCode;
    }
  }

  const hasCookie = request.cookies.has('dw_currency');

  // Si le cookie existe déjà et qu'aucune devise n'est forcée dans l'URL, ne pas écraser
  if (hasCookie && !forcedCurrency) {
    return NextResponse.next();
  }

  // Détermination de la devise : paramètre forcé > pays Vercel > reste/inconnu -> EUR
  const country = request.headers.get('x-vercel-ip-country');
  const currency: CurrencyCode = forcedCurrency || resolveCurrencyFromCountry(country);

  const response = NextResponse.next();

  response.cookies.set('dw_currency', currency, {
    maxAge: 30 * 24 * 60 * 60, // 30 jours
    path: '/',
    sameSite: 'lax',
  });

  return response;
}

export const config = {
  matcher: [
    /*
     * Matcher ciblant uniquement les pages HTML.
     * Exclut expressément :
     * - api routes
     * - _next/static (fichiers statiques JS/CSS)
     * - _next/image (optimisation d'images)
     * - fichiers avec extensions (favicon, sitemap, robots, images, vidéos, etc.)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|mp4|webm|ico|css|js|txt|xml)$).*)',
  ],
};
