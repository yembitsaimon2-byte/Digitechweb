import { track } from '@vercel/analytics';

/**
 * Envoie un événement de tracking de clic WhatsApp si @vercel/analytics est disponible.
 */
export function trackWhatsAppClick(location: string) {
  try {
    track('whatsapp_click', { location });
  } catch {
    // Échoue silencieusement si analytics n'est pas actif
  }
}
