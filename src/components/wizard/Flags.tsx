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
      {code === 'CG' && (
        <>
          <rect width="20" height="14" fill="#DC241F" />
          <polygon points="13,0 20,0 7,14 0,14" fill="#FBDE4A" />
          <polygon points="0,0 13,0 0,14" fill="#009543" />
        </>
      )}
      {code === 'ML' && (
        <>
          <rect width="6.67" height="14" fill="#14B53A" />
          <rect x="6.67" width="6.67" height="14" fill="#FCD116" />
          <rect x="13.33" width="6.67" height="14" fill="#CE1126" />
        </>
      )}
      {code === 'BF' && (
        <>
          <rect width="20" height="7" fill="#EF2B2D" />
          <rect y="7" width="20" height="7" fill="#009E49" />
          <polygon points={star(10, 7, 2.4)} fill="#FCD116" />
        </>
      )}
      {code === 'BJ' && (
        <>
          <rect width="8" height="14" fill="#008751" />
          <rect x="8" width="12" height="7" fill="#FCD116" />
          <rect x="8" y="7" width="12" height="7" fill="#E8112D" />
        </>
      )}
      {code === 'TG' && (
        <>
          <rect width="20" height="14" fill="#006A4E" />
          <rect y="2.8" width="20" height="2.8" fill="#FFCE00" />
          <rect y="8.4" width="20" height="2.8" fill="#FFCE00" />
          <rect width="8.4" height="8.4" fill="#D21034" />
          <polygon points={star(4.2, 4.3, 2.4)} fill="#FFFFFF" />
        </>
      )}
      {code === 'GN' && (
        <>
          <rect width="6.67" height="14" fill="#CE1126" />
          <rect x="6.67" width="6.67" height="14" fill="#FCD116" />
          <rect x="13.33" width="6.67" height="14" fill="#009460" />
        </>
      )}
      {code === 'CD' && (
        <>
          <rect width="20" height="14" fill="#007FFF" />
          <polygon points="0,11 0,14 3,14 20,3 20,0 17,0" fill="#F7D618" />
          <polygon points="0,12.2 0,14 1.4,14 20,1.8 20,0 18.6,0" fill="#CE1021" />
          <polygon points={star(3.6, 3.4, 2.3)} fill="#F7D618" />
        </>
      )}
      {code === 'BE' && (
        <>
          <rect width="6.67" height="14" fill="#000000" />
          <rect x="6.67" width="6.67" height="14" fill="#FDDA24" />
          <rect x="13.33" width="6.67" height="14" fill="#EF3340" />
        </>
      )}
      {code === 'CH' && (
        <>
          <rect width="20" height="14" fill="#DA291C" />
          <rect x="8.6" y="3" width="2.8" height="8" fill="#FFFFFF" />
          <rect x="6" y="5.6" width="8" height="2.8" fill="#FFFFFF" />
        </>
      )}
      {code === 'CA' && (
        <>
          <rect width="20" height="14" fill="#FFFFFF" />
          <rect width="5" height="14" fill="#D52B1E" />
          <rect x="15" width="5" height="14" fill="#D52B1E" />
          <polygon
            points="10,3.2 10.9,5 12.2,4.6 11.7,7 13.2,6.4 12.8,7.8 13.8,8 11.4,9.6 11.6,10.4 10.2,10.2 10.2,11.6 9.8,11.6 9.8,10.2 8.4,10.4 8.6,9.6 6.2,8 7.2,7.8 6.8,6.4 8.3,7 7.8,4.6 9.1,5"
            fill="#D52B1E"
          />
        </>
      )}
      <rect width="20" height="14" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.5" />
    </svg>
  );
}
