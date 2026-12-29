/**
 * Pays du visiteur -> monnaie (et indicatif WhatsApp dans le ProjectWizard).
 *
 * Ordre de priorité, appliqué avant le premier affichage par le script inline du layout :
 *   1. ?devise=MAD|FCFA|EUR dans l'URL (liens de test)
 *   2. choix du visiteur (sélecteur des Formules), mémorisé dans localStorage
 *   3. pays détecté par Vercel (en-tête x-vercel-ip-country, recopié par le middleware dans le cookie dw_country)
 *   4. repli : fuseau horaire puis langue du navigateur
 *   5. Maroc
 * Les trois prix sont dans le HTML : le CSS n'affiche que celui de html[data-currency], donc rien ne « saute ».
 */

export type Currency = 'MAD' | 'FCFA' | 'EUR';

export const COUNTRY_COOKIE = 'dw_country';
export const CURRENCY_CHOICE_KEY = 'dw_currency_choice';

/** Afrique de l'Ouest et centrale francophone (zone franc CFA). */
export const FCFA_COUNTRIES = ['SN', 'CI', 'ML', 'BF', 'NE', 'TG', 'BJ', 'GW', 'CM', 'GA', 'CG', 'TD', 'CF', 'GQ'];

export function currencyForCountry(country: string | null | undefined): Currency {
  if (!country) return 'MAD';
  const c = country.toUpperCase();
  if (c === 'MA') return 'MAD';
  if (FCFA_COUNTRIES.includes(c)) return 'FCFA';
  return 'EUR';
}

/** Repli sans en-tête Vercel : fuseau horaire du navigateur -> pays. */
const TZ_COUNTRY: Record<string, string> = {
  'Africa/Casablanca': 'MA',
  'Africa/El_Aaiun': 'MA',
  'Africa/Dakar': 'SN',
  'Africa/Abidjan': 'CI',
  'Africa/Douala': 'CM',
  'Africa/Libreville': 'GA',
  'Africa/Brazzaville': 'CG',
  'Africa/Bamako': 'ML',
  'Africa/Ouagadougou': 'BF',
  'Africa/Porto-Novo': 'BJ',
  'Africa/Lome': 'TG',
  'Africa/Niamey': 'NE',
  'Africa/Ndjamena': 'TD',
  'Africa/Bangui': 'CF',
  'Africa/Malabo': 'GQ',
  'Africa/Bissau': 'GW',
  'Africa/Conakry': 'GN',
  'Africa/Kinshasa': 'CD',
  'Africa/Lubumbashi': 'CD',
  'Europe/Paris': 'FR',
  'Europe/Brussels': 'BE',
  'Europe/Zurich': 'CH',
  'America/Toronto': 'CA',
  'America/Montreal': 'CA',
  'America/Vancouver': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
  'America/Regina': 'CA',
  'America/St_Johns': 'CA',
};

/** Script inline (dans <head>) : pose data-currency et data-country sur <html> avant l'affichage. */
export function geoInitScript(): string {
  return `(function(){
  var d=document.documentElement, FC=${JSON.stringify(FCFA_COUNTRIES)}, TZ=${JSON.stringify(TZ_COUNTRY)};
  function ok(c){return c==='MAD'||c==='FCFA'||c==='EUR';}
  function curOf(p){if(!p)return 'MAD';p=p.toUpperCase();return p==='MA'?'MAD':(FC.indexOf(p)>=0?'FCFA':'EUR');}
  var country=null, cur=null;
  try{
    var m=document.cookie.match(/(?:^|;\\s*)${COUNTRY_COOKIE}=([A-Za-z]{2})/);
    if(m)country=m[1].toUpperCase();
    if(!country){
      var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
      if(TZ[tz])country=TZ[tz];
    }
    if(!country){
      var ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];
      for(var i=0;i<ls.length&&!country;i++){var r=(String(ls[i]).split('-')[1]||'').toUpperCase();if(/^[A-Z]{2}$/.test(r))country=r;}
    }
    if(!country)country='MA';
    var q=new URLSearchParams(location.search).get('devise');
    q=q&&q.toUpperCase();
    if(ok(q)){cur=q;try{localStorage.setItem('${CURRENCY_CHOICE_KEY}',q);}catch(e){}}
    if(!cur){try{var s=localStorage.getItem('${CURRENCY_CHOICE_KEY}');if(ok(s))cur=s;}catch(e){}}
    if(!cur)cur=curOf(country);
  }catch(e){country=country||'MA';cur=cur||'MAD';}
  d.setAttribute('data-currency',cur);
  d.setAttribute('data-country',country);
})();`;
}
