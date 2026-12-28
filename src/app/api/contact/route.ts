import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Initialisation lazy du client Resend
const getResendClient = () => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
};

// Adresse de destination (variable Vercel CONTACT_RECIPIENT_EMAIL, sinon l'e-mail du compte Resend)
const RECIPIENT_EMAIL = process.env.CONTACT_RECIPIENT_EMAIL || 'yembitsaimon2@gmail.com';

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Protection anti-spam Honeypot
    if (body?._gotcha) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const firstName = str(body.firstName, 60);
    const phone = str(body.phone, 24);
    const email = str(body.email, 150);
    const need = str(body.need, 80) || 'Non précisé';
    const activity = str(body.activity, 100) || 'Non précisée';
    const timing = str(body.timing, 60) || 'Non précisé';
    const budget = str(body.budget, 60) || 'Non précisé';
    const country = str(body.country, 40);
    const origin = str(body.origin, 200) || 'Non précisée';
    const submittedAtRaw = str(body.submittedAt, 40);

    // Validation côté serveur
    if (!firstName) {
      return NextResponse.json({ error: 'Le prénom est requis.' }, { status: 400 });
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (!/^\+?[\d\s]+$/.test(phone) || phoneDigits.length < 8 || phoneDigits.length > 16) {
      return NextResponse.json({ error: 'Numéro WhatsApp invalide.' }, { status: 400 });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Adresse e-mail invalide.' }, { status: 400 });
    }

    const resend = getResendClient();
    if (!resend) {
      console.warn('RESEND_API_KEY non configurée dans les variables d’environnement.');
      return NextResponse.json(
        { error: "Le service d'e-mail n'est pas configuré. Contactez-nous via WhatsApp au +212 770 742 458." },
        { status: 503 }
      );
    }

    const submittedAt = (() => {
      const d = submittedAtRaw ? new Date(submittedAtRaw) : new Date();
      const date = Number.isNaN(d.getTime()) ? new Date() : d;
      return date.toLocaleString('fr-FR', { timeZone: 'Africa/Casablanca', dateStyle: 'full', timeStyle: 'short' });
    })();

    const waReply = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
      `Bonjour ${firstName}, c'est Digitech Web. Merci pour ta demande (${need}).`
    )}`;

    const rows: Array<[string, string, boolean?]> = [
      ['Besoin', need, true],
      ['Activité', activity],
      ['Délai', timing],
      ['Budget', budget, true],
    ];

    const row = (label: string, value: string, highlight = false) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.08);font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#8a8580;width:120px;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.08);font-size:15px;color:${highlight ? '#c8f04a' : '#f5f0eb'};font-weight:${highlight ? 600 : 400};">${value}</td>
      </tr>`;

    const emailHtml = `<!DOCTYPE html>
<html lang="fr">
  <head><meta charset="utf-8"></head>
  <body style="margin:0;padding:28px;background:#0a0a0a;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#f5f0eb;">
    <div style="max-width:600px;margin:0 auto;background:#111111;border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:32px;">
      <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#c8f04a;font-weight:600;">Nouveau projet</p>
      <h1 style="margin:0 0 24px;font-size:22px;color:#f5f0eb;">${escapeHtml(firstName)} — ${escapeHtml(need)}</h1>
      <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
        ${rows.map(([l, v, h]) => row(l, escapeHtml(v), h)).join('')}
        ${row('Prénom', escapeHtml(firstName))}
        ${row('WhatsApp', `<a href="${waReply}" style="color:#f5f0eb;">${escapeHtml(phone)}</a>${country ? ` <span style="color:#8a8580;">(${escapeHtml(country)})</span>` : ''}`)}
        ${row('E-mail', email ? `<a href="mailto:${escapeHtml(email)}" style="color:#f5f0eb;">${escapeHtml(email)}</a>` : '<span style="color:#8a8580;">Non renseigné</span>')}
        ${row('Page d’origine', escapeHtml(origin))}
        ${row('Date', escapeHtml(submittedAt))}
      </table>
      <p style="margin:28px 0 0;">
        <a href="${waReply}" style="display:inline-block;background:#25d366;color:#08130c;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:999px;">Répondre sur WhatsApp</a>
      </p>
      <p style="margin:28px 0 0;font-size:12px;color:#5a5753;">Demande envoyée depuis le parcours « Démarrer un projet » de digitechweb.online</p>
    </div>
  </body>
</html>`;

    const text = [
      `Nouveau projet : ${need} — ${firstName}`,
      '',
      `Besoin : ${need}`,
      `Activité : ${activity}`,
      `Délai : ${timing}`,
      `Budget : ${budget}`,
      `Prénom : ${firstName}`,
      `WhatsApp : ${phone}${country ? ` (${country})` : ''}`,
      `E-mail : ${email || 'Non renseigné'}`,
      `Page d'origine : ${origin}`,
      `Date : ${submittedAt}`,
    ].join('\n');

    const { data, error } = await resend.emails.send({
      from: 'Digitech Web <onboarding@resend.dev>', // Ou adresse de domaine vérifiée
      to: [RECIPIENT_EMAIL],
      ...(email ? { replyTo: email } : {}),
      subject: `Nouveau projet : ${need} — ${firstName}`,
      html: emailHtml,
      text,
    });

    if (error) {
      console.error('Erreur lors de l’envoi Resend:', error);
      return NextResponse.json({ error: 'Erreur lors de l’envoi. Veuillez réessayer.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (err) {
    console.error('Erreur serveur API /api/contact:', err);
    return NextResponse.json({ error: 'Erreur serveur inattendue.' }, { status: 500 });
  }
}
