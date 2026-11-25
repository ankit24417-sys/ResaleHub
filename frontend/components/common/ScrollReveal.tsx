'use client';

import React, { useEffect, useRef, useState } from 'react';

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

const HIDDEN_TRANSFORM: Record<RevealDirection, string> = {
  up: 'translate-y-7',
  down: '-translate-y-7',
  left: 'translate-x-7',
  right: '-translate-x-7',
  scale: 'scale-[0.96]',
  fade: '',
};

/**
 * IntersectionObserver-driven scroll reveal wrapper.
 * Supports directional transitions, staggered delays, prefers-reduced-motion bypass,
 * and immediate reveal when already inside or scrolled past the viewport.
 */
export const ScrollReveal = ({
  children,
  direction = 'up',
  delayMs = 0,
  durationMs = 650,
  once = true,
  threshold = 0.08,
  className = '',
}: ScrollRevealProps) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    // Immediately reveal elements already within or above the viewport on mount
    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      setIsVisible(true);
      if (once) return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setIsVisible(true);
          if (once) {
            observer.unobserve(el);
          }
        } else if (!once) {
          setIsVisible(false);
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once, threshold]);

  const hiddenClasses = `opacity-0 ${HIDDEN_TRANSFORM[direction]}`;
  const visibleClasses = 'opacity-100 translate-x-0 translate-y-0 scale-100';

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: `${durationMs}ms`,
        transitionDelay: `${delayMs}ms`,
      }}
      className={`transition-all ease-out will-change-[opacity,transform] ${
        isVisible ? visibleClasses : hiddenClasses
      } ${className}`}
    >
      {children}
    </div>
  );
};
