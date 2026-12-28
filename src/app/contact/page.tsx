import ProjectWizard from '@/components/wizard/ProjectWizard';
import { CONTACT } from '@/lib/data';

export default function ContactPage() {
  return (
    <>
      <ProjectWizard mode="page" />
      <noscript>
        <div style={{ padding: '8rem 1.5rem', maxWidth: 640, margin: '0 auto' }}>
          <h1 className="type-display">Parlons de ton projet.</h1>
          <p className="type-lead" style={{ marginTop: '1rem' }}>
            Écris-nous sur WhatsApp au{' '}
            <a href="https://wa.me/212770742458" style={{ color: 'var(--color-accent)' }}>
              {CONTACT.phone}
            </a>{' '}
            ou par e-mail à{' '}
            <a href={`mailto:${CONTACT.email}`} style={{ color: 'var(--color-accent)' }}>
              {CONTACT.email}
            </a>
            .
          </p>
        </div>
      </noscript>
    </>
  );
}
