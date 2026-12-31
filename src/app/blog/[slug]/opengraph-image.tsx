import fs from 'fs';
import path from 'path';
import { ImageResponse } from 'next/og';
import { getPostBySlug } from '@/lib/blog';

export const runtime = 'nodejs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Article du blog Digitech Web';

/** Photo recadrée (504×630, ~25 Ko) dérivée de la couverture /images/founder.jpg. */
function coverDataUrl(coverImage?: string): string | null {
  const file = coverImage === '/images/founder.jpg' ? 'images/blog/founder-og.jpg' : null;
  if (!file) return null;
  try {
    const buf = fs.readFileSync(path.join(process.cwd(), 'public', file));
    return `data:image/jpeg;base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug, true);

  const title = post ? post.title.split('|')[0].trim() : 'Blog Digitech Web';
  const category = post ? post.category : 'Article';
  const author = post ? post.author : 'Yembit Saïmon';
  const photo = coverDataUrl(post?.coverImage);
  const textWidth = photo ? 696 : 1200;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', backgroundColor: '#0a0a0a', fontFamily: 'sans-serif', position: 'relative' }}>
        <div
          style={{
            position: 'absolute',
            top: '-180px',
            left: '-180px',
            width: '620px',
            height: '620px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(200,240,74,0.14) 0%, rgba(10,10,10,0) 70%)',
          }}
        />

        <div
          style={{
            width: `${textWidth}px`,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '64px',
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '26px', fontWeight: 900, letterSpacing: '-0.02em', color: '#f5f0eb' }}>
              DIGITECH <span style={{ color: '#C8F04A', marginLeft: '8px' }}>WEB</span>
              <span style={{ fontSize: '18px', color: '#5A5753', marginLeft: '14px', fontWeight: 600 }}>/ BLOG</span>
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div
              style={{
                display: 'flex',
                alignSelf: 'flex-start',
                backgroundColor: 'rgba(200, 240, 74, 0.12)',
                border: '1px solid #C8F04A',
                color: '#C8F04A',
                padding: '6px 18px',
                borderRadius: '9999px',
                fontSize: '17px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              {category}
            </div>
            <h1
              style={{
                fontSize: title.length > 40 ? '50px' : '58px',
                fontWeight: 800,
                lineHeight: 1.1,
                color: '#F5F0EB',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              {title}
            </h1>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              paddingTop: '26px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '20px', fontWeight: 600, color: '#F5F0EB' }}>{author}</span>
              <span style={{ fontSize: '15px', color: '#9A9590' }}>Fondateur de Digitech Web</span>
            </div>
            <span style={{ fontSize: '16px', color: '#9A9590', letterSpacing: '0.04em' }}>digitechweb.online</span>
          </div>
        </div>

        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" width={504} height={630} style={{ width: '504px', height: '630px', objectFit: 'cover' }} />
        )}
      </div>
    ),
    { ...size }
  );
}
