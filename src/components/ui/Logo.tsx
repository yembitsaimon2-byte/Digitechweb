'use client';

import React, { useCallback, useRef } from 'react';
import Image from 'next/image';

interface LogoProps {
  className?: string;
  /** Hauteur fixe de l'icône (px ou valeur CSS). Sans elle : 34 px mobile / 38 px desktop. */
  height?: number | string;
  /** Conservé pour compatibilité, sans effet. */
  variant?: 'light' | 'accent' | 'monochrome';
  style?: React.CSSProperties;
  /** false : icône seule (sans « DIGITECH WEB »). */
  showText?: boolean;
  /** 'desktop' : taille desktop à toutes les largeurs (ex. Footer). */
  size?: 'responsive' | 'desktop';
  /** Image prioritaire (navbar, visible dès le premier affichage). */
  priority?: boolean;
}

const ICON_W = 209;
const ICON_H = 256;
/** « DIGITECH » ≈ 0,37 × hauteur de l'icône (13 px pour 34 px, 14 px pour 38 px). */
const WORD_RATIO = 0.37;

/**
 * Logo Digitech Web : globe crème transparent + nom en vrai texte
 * (« DIGITECH » en Sora 700, « WEB » en Inter 600 espacé).
 */
export default function Logo({
  className = '',
  height,
  style,
  showText = true,
  size = 'responsive',
  priority = false,
}: LogoProps) {
  const iconRef = useRef<HTMLSpanElement>(null);

  // Toucher : le globe fait un aller-retour (la classe est retirée à la fin de l'animation)
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    const el = iconRef.current;
    if (!el) return;
    el.classList.remove('is-spin');
    void el.offsetWidth;
    el.classList.add('is-spin');
  }, []);

  const fixed =
    height !== undefined
      ? ({
          '--logo-icon': typeof height === 'number' ? `${height}px` : height,
          '--logo-word': typeof height === 'number' ? `${Math.round(height * WORD_RATIO)}px` : `calc(${height} * ${WORD_RATIO})`,
          '--logo-sub': typeof height === 'number' ? `${Math.round(height * WORD_RATIO * 0.54 * 2) / 2}px` : `calc(${height} * ${WORD_RATIO} * 0.54)`,
        } as React.CSSProperties)
      : undefined;

  return (
    <span
      className={`dw-logo${size === 'desktop' ? ' dw-logo--desktop' : ''} ${className}`.trim()}
      style={{ ...fixed, ...style }}
      onPointerDown={onPointerDown}
    >
      <span
        ref={iconRef}
        className="dw-logo-icon"
        onAnimationEnd={(e) => e.currentTarget.classList.remove('is-spin')}
      >
        <Image
          src="/images/digitech-globe.png"
          alt=""
          width={ICON_W}
          height={ICON_H}
          priority={priority}
          sizes="48px"
          style={{ height: '100%', width: 'auto', display: 'block' }}
        />
      </span>
      {showText && (
        <span className="dw-logo-text">
          <span className="dw-logo-word">DIGITECH</span>
          <span className="dw-logo-sub">WEB</span>
        </span>
      )}
      <style>{`
        .dw-logo {
          --logo-icon: 34px;
          --logo-word: 13px;
          --logo-sub: 7px;
          display: inline-flex;
          align-items: center;
          gap: 9px;
          min-height: 44px;
          line-height: 1;
          -webkit-tap-highlight-color: transparent;
        }
        @media (min-width: 768px) {
          .dw-logo { --logo-icon: 38px; --logo-word: 14px; --logo-sub: 7.5px; }
        }
        .dw-logo--desktop { --logo-icon: 38px; --logo-word: 14px; --logo-sub: 7.5px; }
        .dw-logo-icon {
          display: block;
          flex-shrink: 0;
          height: var(--logo-icon);
          aspect-ratio: ${ICON_W} / ${ICON_H};
          transform-origin: 50% 50%;
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .dw-logo-text {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          white-space: nowrap;
        }
        .dw-logo-word {
          font-family: var(--font-logo), var(--font-syne), sans-serif;
          font-weight: 700;
          font-size: var(--logo-word);
          letter-spacing: 0.08em;
          line-height: 1;
          color: var(--color-cream, #F5F0EB);
        }
        .dw-logo-sub {
          font-family: var(--font-inter), 'Inter', sans-serif;
          font-weight: 600;
          font-size: var(--logo-sub);
          letter-spacing: 0.5em;
          line-height: 1;
          margin-top: 3px;
          /* l'espacement final de la dernière lettre ne décale pas l'alignement visuel */
          margin-right: -0.5em;
          color: var(--color-cream-dim, #9A9590);
        }
        @media (hover: hover) and (pointer: fine) {
          a:hover > .dw-logo .dw-logo-icon,
          .dw-logo:hover .dw-logo-icon { transform: rotate(20deg); }
        }
        .dw-logo-icon.is-spin { animation: dwLogoSpin 1.2s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes dwLogoSpin {
          0% { transform: rotate(0deg); }
          50% { transform: rotate(20deg); }
          100% { transform: rotate(0deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .dw-logo-icon { transition: none !important; animation: none !important; transform: none !important; }
        }
      `}</style>
    </span>
  );
}
