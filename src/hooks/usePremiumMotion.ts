'use client';

import { useLayoutEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';

/**
 * Effets liés au défilement, montés par src/app/template.tsx pour chaque page :
 *  - titres de section (h2.type-h1) révélés ligne par ligne (masque + y 100 % -> 0), une fois ;
 *  - médias [data-reveal-media] : clip-path inset 12 % -> 0 + [data-reveal-scale] 1.08 -> 1, une fois ;
 *    sur mobile, zoom d'entrée seul (1.06 -> 1, transform uniquement : le clip-path animé force un repeint par image) ;
 *  - parallaxe desktop uniquement (≥ 1024 px) : .hero-right et [data-parallax-media] ;
 *  - mobile : la bordure des cartes s'éclaire quand elles passent au centre de l'écran.
 * Tout est créé dans un gsap.context / gsap.matchMedia et nettoyé au démontage.
 * Les états de départ sont posés tout de suite ; les déclencheurs attendent la fin de l'écran de chargement.
 */

const loaderActive = () => {
  const el = document.getElementById('dw-loader');
  return !!el && el.childElementCount > 0 && el.style.display !== 'none';
};

/** Révélation ligne par ligne sur une copie superposée : le DOM géré par React n'est jamais modifié. */
function prepareTitle(h2: HTMLElement): { lines: HTMLElement[]; restore: () => void } | null {
  if (!h2.textContent?.trim()) return null;
  const prevPos = h2.style.position;
  const prevVis = h2.style.visibility;
  if (getComputedStyle(h2).position === 'static') h2.style.position = 'relative';

  const clone = document.createElement('span');
  clone.setAttribute('aria-hidden', 'true');
  clone.className = 'tl-clone';
  // Copie du contenu, découpée en mots
  const addTokens = (src: Node, dest: HTMLElement) => {
    src.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) {
        (n.textContent || '').split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) dest.appendChild(document.createTextNode(' '));
          else {
            const w = document.createElement('span');
            w.className = 'tl-word';
            w.textContent = part;
            dest.appendChild(w);
          }
        });
      } else if (n.nodeType === Node.ELEMENT_NODE) {
        const el = (n as HTMLElement).cloneNode(false) as HTMLElement;
        el.removeAttribute('id');
        el.classList.add('tl-word');
        addTokens(n, el);
        dest.appendChild(el);
      }
    });
  };
  addTokens(h2, clone);
  h2.appendChild(clone);

  // Regroupe les mots par ligne d'après leur position
  const words = Array.from(clone.querySelectorAll<HTMLElement>(':scope > .tl-word'));
  const groups: HTMLElement[][] = [];
  let top = Number.NaN;
  words.forEach((w) => {
    const t = w.offsetTop;
    if (groups.length === 0 || Math.abs(t - top) > 4) {
      groups.push([]);
      top = t;
    }
    groups[groups.length - 1].push(w);
  });
  clone.textContent = '';
  const lines = groups.map((g) => {
    const mask = document.createElement('span');
    mask.className = 'tl-mask';
    const line = document.createElement('span');
    line.className = 'tl-line';
    g.forEach((w, i) => {
      if (i) line.appendChild(document.createTextNode(' '));
      line.appendChild(w);
    });
    mask.appendChild(line);
    clone.appendChild(mask);
    return line;
  });
  h2.style.visibility = 'hidden';

  const restore = () => {
    clone.remove();
    h2.style.visibility = prevVis;
    h2.style.position = prevPos;
  };
  return { lines, restore };
}

export function usePremiumMotion(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 1023px)').matches;
    const restores: (() => void)[] = [];
    let io: IntersectionObserver | null = null;
    let started = false;

    const ctx = gsap.context(() => {});
    const mm = gsap.matchMedia();

    // ---------- États de départ (avant le premier affichage) ----------
    const titles: { h2: HTMLElement; lines: HTMLElement[] }[] = [];
    const medias = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-media]'));
    if (!reduce) {
      root.querySelectorAll<HTMLElement>('section h2.type-h1').forEach((h2) => {
        const prep = prepareTitle(h2);
        if (!prep) return;
        restores.push(prep.restore);
        titles.push({ h2, lines: prep.lines });
        ctx.add(() => gsap.set(prep.lines, { yPercent: 100 }));
      });
      if (medias.length) ctx.add(() => {
        if (!mobile) gsap.set(medias, { clipPath: 'inset(12% 12% 12% 12%)' });
        medias.forEach((m) => {
          const s = m.querySelector('[data-reveal-scale]');
          if (s) gsap.set(s, { scale: mobile ? 1.06 : 1.08 });
        });
      });
    }

    const start = () => {
      if (started) return;
      started = true;
      ctx.add(() => {
        if (!reduce) {
          // Titres : ligne par ligne, une seule fois, déclenché tôt pour ne jamais laisser de vide
          titles.forEach(({ h2, lines }, i) => {
            gsap.to(lines, {
              yPercent: 0,
              duration: mobile ? 0.7 : 0.85,
              stagger: 0.08,
              ease: 'power4.out',
              scrollTrigger: { trigger: h2, start: 'top 90%', once: true },
              onComplete: () => restores[i]?.(),
            });
          });

          // Médias : clip-path + zoom doux, une fois, par lots
          if (medias.length) {
            ScrollTrigger.batch(medias, {
              start: 'top 88%',
              once: true,
              onEnter: (batch) => {
                const els = batch as HTMLElement[];
                if (!mobile) gsap.to(els, {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  duration: mobile ? 0.7 : 0.9,
                  ease: 'expo.out',
                  stagger: 0.08,
                  clearProps: 'clipPath',
                });
                const scales = els.map((m) => m.querySelector('[data-reveal-scale]')).filter(Boolean);
                if (scales.length) gsap.to(scales, {
                  scale: 1,
                  duration: mobile ? 0.7 : 0.9,
                  ease: 'expo.out',
                  stagger: 0.08,
                  clearProps: 'transform',
                });
              },
            });
          }
        }
      });

      // Parallaxe : desktop uniquement, jamais sur le texte
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const heroMedia = root.querySelector<HTMLElement>('.hero-right');
        const hero = heroMedia?.closest('section');
        if (heroMedia && hero) {
          gsap.to(heroMedia, {
            yPercent: -8,
            ease: 'none',
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
          });
        }
        root.querySelectorAll<HTMLElement>('[data-parallax-media]').forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            }
          );
        });
      });

      // Mobile : la carte au centre de l'écran s'éclaire
      if (window.matchMedia('(pointer: coarse)').matches) {
        io = new IntersectionObserver(
          (entries) => entries.forEach((e) => e.target.classList.toggle('is-centered', e.isIntersecting)),
          { rootMargin: '-38% -12% -38% -12%' }
        );
        root.querySelectorAll('.offer-card, .work-card').forEach((c) => io!.observe(c));
      }
      ScrollTrigger.refresh();
    };

    // Démarrage après une image : l'ancienne page a fini de nettoyer ses propres animations
    let raf = 0;
    const onLoaderEnd = () => start();
    if (loaderActive()) window.addEventListener('dw-loader-fini', onLoaderEnd, { once: true });
    else raf = requestAnimationFrame(() => (raf = requestAnimationFrame(start)));

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('dw-loader-fini', onLoaderEnd);
      io?.disconnect();
      mm.revert();
      ctx.revert();
      restores.forEach((r) => r());
    };
  }, [rootRef]);
}
