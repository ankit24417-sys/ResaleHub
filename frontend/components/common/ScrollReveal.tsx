'use client';

import React from 'react';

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
 * Keeps all sections visible from first paint to ensure continuous scroll legibility
 * without delayed entrance clipping across desktop and mobile viewports.
 */
export const ScrollReveal = ({ children, className = '' }: ScrollRevealProps) => {
  return <div className={className}>{children}</div>;
};
