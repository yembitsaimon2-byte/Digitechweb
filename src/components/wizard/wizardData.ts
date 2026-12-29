/**
 * ProjectWizard — données du parcours de qualification (5 étapes).
 * Toutes les options, devises et indicatifs sont centralisés ici.
 */

export type CurrencyCode = 'MAD' | 'FCFA' | 'EUR';
export type CountryCode =
  | 'MA' | 'SN' | 'CI' | 'CM' | 'GA' | 'CG' | 'ML' | 'BF' | 'BJ' | 'TG' | 'GN' | 'CD'
  | 'FR' | 'BE' | 'CH' | 'CA' | 'OTHER';

export type IconName =
  | 'layout-template'
  | 'shopping-bag'
  | 'code'
  | 'smartphone'
  | 'pen-tool'
  | 'clapperboard'
  | 'circle-help'
  | 'utensils'
  | 'shirt'
  | 'calendar-days'
  | 'store'
  | 'briefcase'
  | 'plus'
  | 'zap'
  | 'calendar'
  | 'search'
  | 'wallet'
  | 'message-circle';

export interface ChoiceOption {
  id: string;
  label: string;
  icon: IconName;
  /** Formulation utilisée dans les messages (WhatsApp, e-mail). */
  phrase: string;
  /** Courte explication affichée sous le libellé. */
  hint?: string;
}

export const NEEDS: ChoiceOption[] = [
  { id: 'vitrine', label: 'Site web vitrine', icon: 'layout-template', phrase: 'un site web vitrine', hint: 'Présenter ton activité et être trouvé sur Google' },
  { id: 'boutique', label: 'Boutique en ligne', icon: 'shopping-bag', phrase: 'une boutique en ligne', hint: 'Vendre tes produits et recevoir des commandes' },
  { id: 'logiciel', label: 'Logiciel sur mesure', icon: 'code', phrase: 'un logiciel sur mesure', hint: 'Gérer ton activité (stocks, clients, réservations…)' },
  { id: 'mobile', label: 'Application mobile', icon: 'smartphone', phrase: 'une application mobile', hint: 'Une application sur iPhone et Android' },
  { id: 'identite', label: 'Logo & identité visuelle', icon: 'pen-tool', phrase: 'un logo et une identité visuelle', hint: 'Logo, couleurs et image de marque' },
  { id: 'motion', label: 'Vidéo motion design', icon: 'clapperboard', phrase: 'une vidéo motion design', hint: 'Une vidéo animée pour présenter ton activité' },
  { id: 'conseil', label: 'Je ne sais pas encore', icon: 'circle-help', phrase: 'un conseil pour choisir la bonne solution', hint: 'On te conseille gratuitement' },
];

export const ACTIVITIES: ChoiceOption[] = [
  { id: 'restaurant', label: 'Restaurant & café', icon: 'utensils', phrase: 'restaurant & café' },
  { id: 'mode', label: 'Mode & beauté', icon: 'shirt', phrase: 'mode & beauté' },
  { id: 'evenementiel', label: 'Événementiel', icon: 'calendar-days', phrase: 'événementiel' },
  { id: 'commerce', label: 'Commerce', icon: 'store', phrase: 'commerce' },
  { id: 'services', label: 'Services', icon: 'briefcase', phrase: 'services' },
  { id: 'autre', label: 'Autre', icon: 'plus', phrase: 'autre' },
];

export const TIMINGS: ChoiceOption[] = [
  { id: 'asap', label: 'Dès que possible', icon: 'zap', phrase: 'dès que possible' },
  { id: '1-3', label: 'Dans 1 à 3 mois', icon: 'calendar', phrase: 'dans 1 à 3 mois' },
  { id: 'info', label: 'Je me renseigne', icon: 'search', phrase: 'je me renseigne' },
];

export type BudgetId = 'lt' | 'b1' | 'b2' | 'gt' | 'talk';
export const BUDGET_IDS: BudgetId[] = ['lt', 'b1', 'b2', 'gt', 'talk'];

const NNBSP = '\u202F';
/** Espace fine insécable uniquement entre les milliers (« 2 500 »). */
const n = (s: string) => s.replace(/(\d) (?=\d{3}\b)/g, `$1${NNBSP}`);

const BUDGET_LABELS: Record<CurrencyCode, Record<Exclude<BudgetId, 'talk'>, string>> = {
  MAD: {
    lt: n('Moins de 2 500') + ' DH',
    b1: n('2 500 à 5 000') + ' DH',
    b2: n('5 000 à 10 000') + ' DH',
    gt: n('Plus de 10 000') + ' DH',
  },
  FCFA: {
    lt: n('Moins de 150 000') + ' FCFA',
    b1: n('150 000 à 300 000') + ' FCFA',
    b2: n('300 000 à 600 000') + ' FCFA',
    gt: n('Plus de 600 000') + ' FCFA',
  },
  EUR: {
    lt: 'Moins de 230' + NNBSP + '€',
    b1: '230 à 460' + NNBSP + '€',
    b2: '460 à 920' + NNBSP + '€',
    gt: 'Plus de 920' + NNBSP + '€',
  },
};

export function budgetOptions(currency: CurrencyCode): ChoiceOption[] {
  return BUDGET_IDS.map((id) => {
    if (id === 'talk') {
      return { id, label: 'Je préfère en parler', icon: 'message-circle', phrase: 'à discuter ensemble' };
    }
    const label = BUDGET_LABELS[currency][id];
    return { id, label, icon: 'wallet', phrase: label.charAt(0).toLowerCase() + label.slice(1) };
  });
}

/* ------------------------------------------------------------
   Pays, indicatifs et formatage des numéros
   ------------------------------------------------------------ */

export interface CountryConfig {
  code: CountryCode;
  name: string;
  dial: string; // sans le +
  /** Groupes de chiffres pour l'affichage (numéro national, sans le 0 initial si stripZero). */
  groups: number[];
  min: number;
  max: number;
  stripZero: boolean;
  placeholder: string;
  currency: CurrencyCode | null;
}

export const COUNTRIES: CountryConfig[] = [
  { code: 'MA', name: 'Maroc', dial: '212', groups: [1, 2, 2, 2, 2], min: 9, max: 9, stripZero: true, placeholder: '6 12 34 56 78', currency: 'MAD' },
  { code: 'SN', name: 'Sénégal', dial: '221', groups: [2, 3, 2, 2], min: 9, max: 9, stripZero: false, placeholder: '77 123 45 67', currency: 'FCFA' },
  { code: 'CI', name: "Côte d'Ivoire", dial: '225', groups: [2, 2, 2, 2, 2], min: 10, max: 10, stripZero: false, placeholder: '07 12 34 56 78', currency: 'FCFA' },
  { code: 'CM', name: 'Cameroun', dial: '237', groups: [1, 2, 2, 2, 2], min: 9, max: 9, stripZero: false, placeholder: '6 71 23 45 67', currency: 'FCFA' },
  { code: 'GA', name: 'Gabon', dial: '241', groups: [2, 2, 2, 2], min: 7, max: 8, stripZero: false, placeholder: '07 12 34 56', currency: 'FCFA' },
  { code: 'CG', name: 'Congo', dial: '242', groups: [2, 3, 4], min: 9, max: 9, stripZero: false, placeholder: '06 123 4567', currency: 'FCFA' },
  { code: 'ML', name: 'Mali', dial: '223', groups: [2, 2, 2, 2], min: 8, max: 8, stripZero: false, placeholder: '76 12 34 56', currency: 'FCFA' },
  { code: 'BF', name: 'Burkina Faso', dial: '226', groups: [2, 2, 2, 2], min: 8, max: 8, stripZero: false, placeholder: '70 12 34 56', currency: 'FCFA' },
  { code: 'BJ', name: 'Bénin', dial: '229', groups: [2, 2, 2, 2, 2], min: 8, max: 10, stripZero: false, placeholder: '01 97 12 34 56', currency: 'FCFA' },
  { code: 'TG', name: 'Togo', dial: '228', groups: [2, 2, 2, 2], min: 8, max: 8, stripZero: false, placeholder: '90 12 34 56', currency: 'FCFA' },
  { code: 'GN', name: 'Guinée', dial: '224', groups: [3, 2, 2, 2], min: 9, max: 9, stripZero: false, placeholder: '621 12 34 56', currency: 'EUR' },
  { code: 'CD', name: 'RD Congo', dial: '243', groups: [2, 3, 4], min: 9, max: 9, stripZero: true, placeholder: '81 234 5678', currency: 'EUR' },
  { code: 'FR', name: 'France', dial: '33', groups: [1, 2, 2, 2, 2], min: 9, max: 9, stripZero: true, placeholder: '6 12 34 56 78', currency: 'EUR' },
  { code: 'BE', name: 'Belgique', dial: '32', groups: [3, 2, 2, 2], min: 8, max: 9, stripZero: true, placeholder: '470 12 34 56', currency: 'EUR' },
  { code: 'CH', name: 'Suisse', dial: '41', groups: [2, 3, 2, 2], min: 9, max: 9, stripZero: true, placeholder: '78 123 45 67', currency: 'EUR' },
  { code: 'CA', name: 'Canada', dial: '1', groups: [3, 3, 4], min: 10, max: 10, stripZero: false, placeholder: '514 123 4567', currency: 'EUR' },
  { code: 'OTHER', name: 'Autre', dial: '', groups: [3, 3, 3, 3, 3], min: 8, max: 15, stripZero: false, placeholder: 'Indicatif + numéro', currency: null },
];

export function getCountry(code: CountryCode): CountryConfig {
  return COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];
}

/** Nettoie une saisie et renvoie uniquement les chiffres utiles (numéro national). */
export function normalizePhoneDigits(raw: string, country: CountryConfig): string {
  let digits = raw.replace(/\D/g, '');
  if (country.code !== 'OTHER') {
    // Si la personne colle un numéro international complet, on retire l'indicatif.
    if (raw.trim().startsWith('+') || raw.trim().startsWith('00')) {
      digits = digits.replace(/^00/, '');
      if (digits.startsWith(country.dial)) digits = digits.slice(country.dial.length);
    }
    if (country.stripZero) digits = digits.replace(/^0+/, '');
  } else {
    digits = digits.replace(/^00/, '');
  }
  return digits.slice(0, country.max);
}

export function formatPhone(digits: string, country: CountryConfig): string {
  const out: string[] = [];
  let i = 0;
  for (const g of country.groups) {
    if (i >= digits.length) break;
    out.push(digits.slice(i, i + g));
    i += g;
  }
  if (i < digits.length) out.push(digits.slice(i));
  return out.join(' ');
}

export function fullPhone(digits: string, country: CountryConfig): string {
  if (country.code === 'OTHER') return `+${digits}`;
  return `+${country.dial}${digits}`;
}

export function phoneError(digits: string, country: CountryConfig): string | null {
  if (!digits.length) return 'Indique ton numéro WhatsApp pour qu’on puisse te répondre.';
  if (digits.length < country.min) {
    return country.code === 'OTHER'
      ? 'Indique le numéro complet, indicatif compris (ex. 44 7700 900123).'
      : 'Il manque quelques chiffres.';
  }
  return null;
}

export function emailError(email: string): string | null {
  if (!email.trim()) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? null : 'Cette adresse e-mail semble incomplète.';
}

/* ------------------------------------------------------------
   Pays / monnaie détectés (posés sur <html> par le script de src/lib/geo.ts :
   choix du visiteur, puis pays Vercel, puis navigateur, sinon Maroc)
   ------------------------------------------------------------ */

export interface Detection {
  country: CountryCode | null;
  currency: CurrencyCode;
}

export function detectLocale(): Detection {
  if (typeof document === 'undefined') return { country: null, currency: 'MAD' };
  const html = document.documentElement;
  const cur = html.getAttribute('data-currency');
  const currency: CurrencyCode = cur === 'FCFA' || cur === 'EUR' ? cur : 'MAD';
  const code = (html.getAttribute('data-country') || '').toUpperCase();
  if (!code) return { country: null, currency };
  // Pays hors de la liste des indicatifs : « Autre »
  const known = COUNTRIES.find((c) => c.code === code && c.code !== 'OTHER');
  return { country: known ? known.code : 'OTHER', currency };
}

export function currencyFor(country: CountryCode, detected: CurrencyCode): CurrencyCode {
  return getCountry(country).currency ?? detected;
}

/* ------------------------------------------------------------
   Messages
   ------------------------------------------------------------ */

export const WHATSAPP_NUMBER = '212770742458';

export interface Recap {
  firstName: string;
  need?: ChoiceOption;
  activityPhrase?: string;
  timing?: ChoiceOption;
  budget?: ChoiceOption;
}

export function whatsappMessage(r: Recap): string {
  const parts: string[] = [];
  parts.push(`Bonjour Digitech Web, je suis ${r.firstName.trim() || 'intéressé(e) par vos services'}.`);
  const wish: string[] = [];
  if (r.need) wish.push(r.need.phrase);
  if (r.activityPhrase) wish.push(`pour mon activité ${r.activityPhrase}`);
  let sentence = wish.length ? `Je souhaite : ${wish.join(' ')}` : 'Je souhaite parler de mon projet';
  if (r.timing) sentence += `, ${r.timing.phrase}`;
  if (r.budget) sentence += `, budget ${r.budget.phrase}`;
  parts.push(sentence + '.');
  return parts.join(' ');
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
