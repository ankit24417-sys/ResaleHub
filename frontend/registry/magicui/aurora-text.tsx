import React from 'react';
import { cn } from '@/lib/utils';

export interface AuroraTextProps {
  children: React.ReactNode;
  className?: string;
  colors?: string[];
  speed?: number;
  surface?: 'dark' | 'light';
}

const DARK_SURFACE_COLORS = ['#34d399', '#22d3ee', '#60a5fa', '#c084fc', '#f472b6'];
const LIGHT_SURFACE_COLORS = ['#059669', '#0284c7', '#4f46e5', '#db2777', '#0d9488'];

/**
 * MagicUI animated multi-stop gradient text for highlighted headline phrases.
 */
export function AuroraText({
  children,
  className = '',
  colors,
  speed = 1,
  surface = 'dark',
}: AuroraTextProps) {
  const palette =
    colors && colors.length > 0
      ? colors
      : surface === 'light'
      ? LIGHT_SURFACE_COLORS
      : DARK_SURFACE_COLORS;

  const gradientStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(135deg, ${palette.join(', ')}, ${palette[0]})`,
    backgroundSize: '200% auto',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    animationDuration: `${8 / speed}s`,
  };

  return (
    <span className={cn('relative inline', className)}>
      <span className="sr-only">{children}</span>
      <span
        className="animate-aurora motion-reduce:animate-none bg-clip-text text-transparent"
        style={gradientStyle}
        aria-hidden="true"
      >
        {children}
      </span>
    </span>
  );
}
