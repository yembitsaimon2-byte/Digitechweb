/**
 * DIGITECH WEB — Configuration des Formules, Devises, WhatsApp et Garanties
 * Fichier unique de configuration pour modifier les offres sans toucher aux composants.
 */

export type CurrencyCode = 'MAD' | 'FCFA' | 'EUR';

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  MAD: {
    code: 'MAD',
    label: 'MAD',
    symbol: 'MAD',
  },
  FCFA: {
    code: 'FCFA',
    label: 'FCFA',
    symbol: 'FCFA',
  },
  EUR: {
    code: 'EUR',
    label: 'EUR',
    symbol: '€',
  },
};

export const DEFAULT_CURRENCY: CurrencyCode = 'MAD';

/**
 * Numéro WhatsApp officiel Digitech Web (+212 770 742 458)
 */
export const WHATSAPP_PHONE = '212770742458';

/**
 * Génère le lien direct WhatsApp avec message prérempli encodé
 */
export function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

/**
 * Messages WhatsApp préremplis par emplacement
 */
export const WHATSAPP_MESSAGES = {
  hero: 'Bonjour Digitech Web, je souhaite un projet pour mon activité : ',
  ctaFinal: 'Bonjour Digitech Web, je souhaite un projet pour mon activité : ',
  floating: 'Bonjour Digitech Web, je souhaite discuter d’un projet.',
  formuleVitrine: 'Bonjour Digitech Web, je suis intéressé par la formule Site vitrine. Mon activité : ',
  formuleBoutique: 'Bonjour Digitech Web, je suis intéressé par la formule Boutique en ligne. Je vends : ',
  formuleSurMesure: "Bonjour Digitech Web, j'ai besoin d'un outil sur mesure pour : ",
  advice: 'Bonjour Digitech Web, je souhaite être conseillé sur la formule adaptée à mon activité.',
} as const;

/**
 * Mapping Pays (ISO 2 lettres) vers Devise
 * - MA -> MAD
 * - CEMAC & UEMOA -> FCFA
 * - Reste du monde / inconnu -> EUR
 */
export const CEMAC_COUNTRIES = ['CM', 'CF', 'TD', 'CG', 'GQ', 'GA'] as const;
export const UEMOA_COUNTRIES = ['BJ', 'BF', 'CI', 'GW', 'ML', 'NE', 'SN', 'TG'] as const;
export const FCFA_COUNTRIES: readonly string[] = [...CEMAC_COUNTRIES, ...UEMOA_COUNTRIES];

export function resolveCurrencyFromCountry(countryCode?: string | null): CurrencyCode {
  if (!countryCode) return 'EUR';
  const code = countryCode.trim().toUpperCase();
  if (code === 'MA') return 'MAD';
  if (FCFA_COUNTRIES.includes(code)) return 'FCFA';
  return 'EUR';
}

/**
 * Configuration des 3 Formules
 */
export interface OfferFeature {
  text: string;
}

export interface OfferPlan {
  id: string;
  name: string;
  tagline: string;
  isPopular?: boolean;
  popularBadge?: string;
  startingPricePrefix?: string;
  isCustomQuote?: boolean;
  prices: Record<CurrencyCode, string>;
  deliveryTime: string;
  features: string[];
  ctaText: string;
  whatsappMessage: string;
  trackingLocation: 'formule_vitrine' | 'formule_boutique' | 'formule_sur_mesure';
  exampleUrl: string;
  exampleLabel: string;
}

export const OFFERS_CONFIG = {
  sectionLabel: 'Formules',
  title: 'Un projet clair, un prix clair.',
  subtitle:
    'Choisissez votre point de départ. Après un premier échange, vous recevez un devis précis, sans surprise.',
  adviceText:
    'Vous ne savez pas quelle formule choisir ? Écrivez-nous, on vous conseille gratuitement.',
  // Note de bas de page (commentée par défaut selon consigne) :
  // footnote: 'Paiement en plusieurs fois possible. Hébergement et nom de domaine expliqués avant de commencer.',
  plans: [
    {
      id: 'vitrine',
      name: 'Site vitrine',
      tagline: 'Soyez trouvé, inspirez confiance, recevez des demandes.',
      startingPricePrefix: 'À partir de',
      isCustomQuote: false,
      prices: {
        MAD: '3 000 MAD',
        FCFA: '180 000 FCFA',
        EUR: '280 €',
      },
      deliveryTime: 'Livré en 2 à 3 semaines',
      features: [
        'Design sur mesure, à l’image de votre marque',
        'Parfait sur téléphone, tablette et ordinateur',
        'Bouton WhatsApp et formulaire de contact',
        'Référencement Google de base',
      ],
      ctaText: 'Je veux mon site',
      whatsappMessage: WHATSAPP_MESSAGES.formuleVitrine,
      trackingLocation: 'formule_vitrine',
      exampleUrl: '/realisations/sushi-sensation',
      exampleLabel: 'Voir un exemple',
    },
    {
      id: 'boutique',
      name: 'Boutique en ligne',
      tagline: 'Vendez 24 h/24, même pendant que vous dormez.',
      isPopular: true,
      popularBadge: 'Recommandée',
      startingPricePrefix: 'À partir de',
      isCustomQuote: false,
      prices: {
        MAD: '5 000 MAD',
        FCFA: '300 000 FCFA',
        EUR: '460 €',
      },
      deliveryTime: 'Livrée en 3 à 5 semaines',
      features: [
        'Catalogue avec photos, prix et stock',
        'Commandes reçues en temps réel sur votre téléphone',
        'Paiement à la livraison ou Mobile Money',
        'Espace d’administration simple à utiliser',
      ],
      ctaText: 'Je lance ma boutique',
      whatsappMessage: WHATSAPP_MESSAGES.formuleBoutique,
      trackingLocation: 'formule_boutique',
      exampleUrl: '/realisations/mbolo-samba',
      exampleLabel: 'Voir un exemple',
    },
    {
      id: 'sur_mesure',
      name: 'Logiciel & application sur mesure',
      tagline: 'Gagnez des heures chaque semaine avec un outil fait pour vous.',
      isCustomQuote: true,
      prices: {
        MAD: 'Sur devis',
        FCFA: 'Sur devis',
        EUR: 'Sur devis',
      },
      deliveryTime: 'Livré en 6 à 10 semaines',
      features: [
        'Analyse de votre fonctionnement actuel',
        'Tableau de bord et statistiques',
        'Comptes utilisateurs et droits d’accès',
        'Accompagnement après la mise en ligne',
      ],
      ctaText: 'Parlons de mon projet',
      whatsappMessage: WHATSAPP_MESSAGES.formuleSurMesure,
      trackingLocation: 'formule_sur_mesure',
      exampleUrl: '/realisations/digiautocars',
      exampleLabel: 'Voir un exemple',
    },
  ] as OfferPlan[],
};

/**
 * Configuration des Garanties (Bande sous les formules)
 */
export interface GuaranteeItem {
  id: string;
  title: string;
  description: string;
  icon: 'calendar' | 'refresh' | 'graduation' | 'shield';
}

export const GUARANTEES_CONFIG = {
  title: 'Nos engagements',
  items: [
    {
      id: 'delais',
      title: 'Délais annoncés dès le départ',
      description: 'Vous savez quand votre projet sera en ligne.',
      icon: 'calendar',
    },
    {
      id: 'retouches',
      title: '2 séries de retouches incluses',
      description: 'On ajuste jusqu’à ce que ce soit juste.',
      icon: 'refresh',
    },
    {
      id: 'formation',
      title: 'Formation à la prise en main',
      description: 'Vous gérez votre site en toute autonomie.',
      icon: 'graduation',
    },
    {
      id: 'suivi',
      title: '1 mois de suivi offert',
      description: 'On reste disponibles après la mise en ligne.',
      icon: 'shield',
    },
  ] as GuaranteeItem[],
};
