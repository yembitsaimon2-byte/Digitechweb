'use client';

import { useEffect, useRef, useState } from 'react';

const REEL = {
  mp4: '/videos/boba-casa-demo.mp4',
  posterJpg: '/videos/boba-casa-demo-poster.jpg',
  posterWebp: '/videos/boba-casa-demo-poster.webp',
  posterAvif: '/videos/boba-casa-demo-poster.avif',
};

/**
 * HeroReel — démo BOBA CASA (site seul) dans un écran paysage 16:10.
 * - L'image d'attente s'affiche d'abord ; la vidéo n'est montée qu'après
 *   le chargement complet de la page (puis un temps calme du navigateur).
 * - Inclinaison 3D qui suit doucement la souris (souris fine uniquement).
 * - prefers-reduced-motion : image d'attente seule, pas de lecture.
 */
export default function HeroReel() {
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mountVideo, setMountVideo] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Montage différé de la vidéo : après le chargement complet de la page,
  // un temps calme du navigateur, et seulement quand le cadre approche de l'écran.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Économie de données activée : poster seul
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const stage = stageRef.current;
    if (!stage) return;
    let pageReady = false;
    let near = false;
    let timer = 0;
    const tryMount = () => {
      if (pageReady && near) setMountVideo(true);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        tryMount();
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(stage);
    const onLoad = () => {
      timer = window.setTimeout(() => {
        const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
        const done = () => {
          pageReady = true;
          tryMount();
        };
        if (ric) ric(done, { timeout: 2000 });
        else done();
      }, 2500);
    };
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    return () => {
      io.disconnect();
      window.removeEventListener('load', onLoad);
      clearTimeout(timer);
    };
  }, []);

  // Lecture seulement quand le cadre est visible
  useEffect(() => {
    const video = videoRef.current;
    if (!mountVideo || !video) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.15 }
    );
    io.observe(video);
    return () => io.disconnect();
  }, [mountVideo]);

  // Inclinaison 3D qui suit la souris (PC uniquement)
  useEffect(() => {
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!stage || !frame) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1025px)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const zone = stage.closest('section') ?? stage;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      frame.style.transform = `rotateY(${(-4 + cx * 8).toFixed(2)}deg) rotateX(${(2 - cy * 6).toFixed(2)}deg)`;
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: Event) => {
      const ev = e as PointerEvent;
      const r = stage.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (ev.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      ty = Math.max(-1, Math.min(1, (ev.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    zone.addEventListener('pointermove', onMove, { passive: true });
    zone.addEventListener('pointerleave', onLeave);
    return () => {
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <figure className="hero-reel" style={{ margin: 0 }} data-reveal-media>
      <div ref={stageRef} className="hero-reel-stage" data-reveal-scale>
        <div ref={frameRef} className="hero-reel-frame">
          <picture>
            <source srcSet={REEL.posterAvif} type="image/avif" />
            <source srcSet={REEL.posterWebp} type="image/webp" />
            <img
              src={REEL.posterJpg}
              alt="Démo du site BOBA CASA, bar à bubble tea"
              width={1280}
              height={800}
              decoding="async"
              fetchPriority="low"
              className="hero-reel-media"
            />
          </picture>
          {mountVideo && (
            <video
              ref={videoRef}
              className={`hero-reel-media hero-reel-video ${playing ? 'is-playing' : ''}`}
              src={REEL.mp4}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
              onPlaying={() => setPlaying(true)}
            />
          )}
          <span className="hero-reel-glare" aria-hidden="true" />
        </div>
      </div>
      <figcaption className="hero-reel-caption">Démo réalisée par Digitech Web</figcaption>

      <style>{`
        .hero-reel {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          width: 100%;
        }
        .hero-reel-stage {
          perspective: 1600px;
          width: 100%;
          max-width: 560px;
        }
        .hero-reel-frame {
          position: relative;
          aspect-ratio: 16 / 10;
          border-radius: 18px;
          padding: 6px;
          background: #0b0b0b;
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow:
            0 30px 60px -20px rgba(0, 0, 0, 0.75),
            0 0 0 1px rgba(0, 0, 0, 0.6),
            0 0 50px -10px rgba(200, 240, 74, 0.12);
          transform-style: preserve-3d;
          will-change: transform;
          overflow: hidden;
        }
        .hero-reel-frame picture { display: contents; }
        .hero-reel-media {
          position: absolute;
          inset: 6px;
          width: calc(100% - 12px);
          height: calc(100% - 12px);
          border-radius: 13px;
          object-fit: cover;
          display: block;
          background: #000;
        }
        .hero-reel-video { opacity: 0; transition: opacity 0.5s ease; }
        .hero-reel-video.is-playing { opacity: 1; }
        .hero-reel-glare {
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: linear-gradient(125deg, rgba(255,255,255,0.10) 0%, transparent 32%);
          pointer-events: none;
        }
        .hero-reel-caption {
          font-size: var(--text-caption);
          letter-spacing: var(--tracking-wider);
          text-transform: uppercase;
          color: var(--color-cream-dim);
        }
        @media (min-width: 1025px) {
          .hero-reel-stage { max-width: 620px; }
          .hero-reel-frame { transform: rotateY(-4deg) rotateX(2deg); }
        }
      `}</style>
    </figure>
  );
}
