'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Replays Shuffle's pointer-reactive 3D tilt (.rh-tilt), scroll step focus (.rh-steps),
 * and reveal observer (.rh-rise) across Next.js client navigations.
 */
export function ShuffleMotionEffect() {
  const pathname = usePathname();

  useEffect(() => {
    const cleanups: Array<() => void> = [];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.querySelectorAll<HTMLElement>('.rh-tilt').forEach((card) => {
        let frame: number | null = null;

        const onMove = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          if (!r.width || !r.height) return;
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          if (frame) cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            card.style.setProperty('--rh-ry', `${((x - 0.5) * 12).toFixed(2)}deg`);
            card.style.setProperty('--rh-rx', `${((0.5 - y) * 12).toFixed(2)}deg`);
            card.style.setProperty('--rh-mx', `${(x * 100).toFixed(1)}%`);
            card.style.setProperty('--rh-my', `${(y * 100).toFixed(1)}%`);
          });
        };

        const onLeave = () => {
          if (frame) cancelAnimationFrame(frame);
          card.style.removeProperty('--rh-rx');
          card.style.removeProperty('--rh-ry');
          card.style.removeProperty('--rh-mx');
          card.style.removeProperty('--rh-my');
        };

        card.addEventListener('pointermove', onMove);
        card.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          if (frame) cancelAnimationFrame(frame);
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    if ('IntersectionObserver' in window) {
      document.querySelectorAll<HTMLElement>('.rh-steps').forEach((wrap) => {
        const steps = Array.from(wrap.querySelectorAll<HTMLElement>('.rh-step'));
        if (!steps.length) return;
        const activate = (active: HTMLElement) =>
          steps.forEach((s) => s.classList.toggle('rh-is-dim', s !== active));
        activate(steps[0]);

        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                activate(entry.target as HTMLElement);
              }
            });
          },
          { rootMargin: '-45% 0px -45% 0px' }
        );
        steps.forEach((s) => io.observe(s));
        cleanups.push(() => {
          steps.forEach((s) => s.classList.remove('rh-is-dim'));
          io.disconnect();
        });
      });

      const supportsTimeline =
        typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline: view()');

      if (!reduce && !supportsTimeline) {
        const items = document.querySelectorAll<HTMLElement>('.rh-rise');
        const revealIo = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('rh-in');
                entry.target.classList.remove('rh-pre');
                revealIo.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12 }
        );

        items.forEach((el) => {
          if (el.getBoundingClientRect().top > window.innerHeight) {
            el.classList.add('rh-pre');
            revealIo.observe(el);
          }
        });
        cleanups.push(() => revealIo.disconnect());
      }
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  return null;
}
