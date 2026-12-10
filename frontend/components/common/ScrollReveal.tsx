'use client';

import React, { useEffect, useRef } from 'react';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale' | 'fade';

interface ScrollRevealProps {
  children: React.ReactNode;
  direction?: RevealDirection;
  delayMs?: number;
  durationMs?: number;
  once?: boolean;
  threshold?: number;
  className?: string;
}

/**
 * Progressive Web Animations API scroll-to-reveal component.
 * Content remains visible (opacity: 1) in SSR and default states so scripts never hide pages,
 * while elements below the fold glide smoothly into place on scroll using GPU transforms.
 */
export const ScrollReveal = ({
  children,
  direction = 'up',
  delayMs = 0,
  durationMs = 500,
  once = true,
  threshold = 0.08,
  className = '',
}: ScrollRevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined' || typeof el.animate !== 'function') {
      return;
    }

    const rect = el.getBoundingClientRect();
    // Skip elements already visible in the initial viewport so first paint is never delayed
    if (rect.top < window.innerHeight * 0.94) {
      hasAnimatedRef.current = true;
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const boundedDelay = Math.min(Math.max(delayMs, 0), 220);

    const getFromTransform = () => {
      switch (direction) {
        case 'up':
          return 'translate3d(0, 18px, 0)';
        case 'down':
          return 'translate3d(0, -16px, 0)';
        case 'left':
          return 'translate3d(18px, 0, 0)';
        case 'right':
          return 'translate3d(-18px, 0, 0)';
        case 'scale':
          return 'scale(0.98)';
        case 'fade':
        default:
          return 'translate3d(0, 0, 0)';
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (once && hasAnimatedRef.current) return;
          hasAnimatedRef.current = true;

          if (reducedMotion) {
            el.animate(
              [{ opacity: 0.85 }, { opacity: 1 }],
              {
                duration: 180,
                easing: 'ease-out',
                fill: 'both',
              }
            );
          } else {
            el.animate(
              [
                { opacity: 0.12, transform: getFromTransform() },
                { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
              ],
              {
                duration: durationMs,
                delay: boundedDelay,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                fill: 'both',
              }
            );
          }

          if (once) observer.unobserve(el);
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -28px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [direction, delayMs, durationMs, once, threshold]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};
