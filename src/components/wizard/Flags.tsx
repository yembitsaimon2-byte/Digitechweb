import type { CountryCode } from './wizardData';
import { Globe } from 'lucide-react';

function star(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.382;
    pts.push(`${(cx + rr * Math.cos(rad)).toFixed(2)},${(cy + rr * Math.sin(rad)).toFixed(2)}`);
  }
  return pts.join(' ');
}

function pentagram(cx: number, cy: number, r: number): string {
  const order = [0, 2, 4, 1, 3];
  return order
    .map((k) => {
      const rad = ((Math.PI * 2) / 5) * k - Math.PI / 2;
      return `${(cx + r * Math.cos(rad)).toFixed(2)},${(cy + r * Math.sin(rad)).toFixed(2)}`;
    })
    .join(' ');
}

/** Petits drapeaux vectoriels (20×14), sans emoji. */
export default function Flag({ code, size = 20 }: { code: CountryCode; size?: number }) {
  if (code === 'OTHER') {
    return <Globe size={size * 0.85} strokeWidth={1.5} aria-hidden="true" />;
  }
  const h = Math.round((size * 14) / 20);
  return (
    <svg width={size} height={h} viewBox="0 0 20 14" aria-hidden="true" style={{ borderRadius: 2, flexShrink: 0, display: 'block' }}>
      {code === 'MA' && (
        <>
          <rect width="20" height="14" fill="#C1272D" />
          <polygon points={pentagram(10, 7.3, 3.4)} fill="none" stroke="#006233" strokeWidth="0.75" strokeLinejoin="round" />
        </>
      )}
      {code === 'GA' && (
        <>
          <rect width="20" height="4.67" fill="#009E60" />
          <rect y="4.67" width="20" height="4.67" fill="#FCD116" />
          <rect y="9.33" width="20" height="4.67" fill="#3A75C4" />
        </>
      )}
      {code === 'CM' && (
        <>
          <rect width="6.67" height="14" fill="#007A5E" />
          <rect x="6.67" width="6.67" height="14" fill="#CE1126" />
          <rect x="13.33" width="6.67" height="14" fill="#FCD116" />
          <polygon points={star(10, 7.2, 2.4)} fill="#FCD116" />
        </>
      )}
      {code === 'CI' && (
        <>
          <rect width="6.67" height="14" fill="#F77F00" />
          <rect x="6.67" width="6.67" height="14" fill="#FFFFFF" />
          <rect x="13.33" width="6.67" height="14" fill="#009E60" />
        </>
      )}
      {code === 'SN' && (
        <>
          <rect width="6.67" height="14" fill="#00853F" />
          <rect x="6.67" width="6.67" height="14" fill="#FDEF42" />
          <rect x="13.33" width="6.67" height="14" fill="#E31B23" />
          <polygon points={star(10, 7.2, 2.4)} fill="#00853F" />
        </>
      )}
      {code === 'FR' && (
        <>
          <rect width="6.67" height="14" fill="#0055A4" />
          <rect x="6.67" width="6.67" height="14" fill="#FFFFFF" />
          <rect x="13.33" width="6.67" height="14" fill="#EF4135" />
        </>
      )}
      <rect width="20" height="14" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.5" />
    </svg>
  );
}
