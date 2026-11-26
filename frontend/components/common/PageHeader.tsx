import React, { ReactNode } from 'react';
import { ScrollReveal } from '@/components/common/ScrollReveal';

interface PageHeaderProps {
  title: string;
  highlightWord?: string;
  subtitle: string;
  bgImageUrl?: string;
  fullHeight?: boolean;
  scrollTarget?: string;
  scrollLabel?: string;
  children?: ReactNode;
}

export const PageHeader = ({
  title,
  highlightWord,
  subtitle,
  bgImageUrl = 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80',
  fullHeight = false,
  scrollTarget,
  scrollLabel,
  children,
}: PageHeaderProps) => {
  return (
    <div
      className={`relative bg-slate-950 overflow-hidden border-b border-slate-900 ${
        fullHeight ? 'min-h-[calc(100vh-5rem)] flex items-center justify-center' : ''
      }`}
    >
      {/* Background Unsplash image with dark slate gradient & luminosity overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-luminosity transform scale-105"
        style={{ backgroundImage: `url('${bgImageUrl}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/95 to-slate-950 pointer-events-none" />

      {/* Hero Content */}
      <div
        className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center ${
          fullHeight ? 'py-12 md:py-16' : 'py-20 lg:py-24'
        }`}
      >
        <ScrollReveal direction="up" durationMs={650}>
          <h1 className="font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white uppercase tracking-tight leading-tight max-w-4xl mx-auto">
            {title}{' '}
            {highlightWord && (
              <span className="text-emerald-500">{highlightWord}</span>
            )}
          </h1>

          <p className="mt-5 text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mx-auto font-medium leading-relaxed">
            {subtitle}
          </p>

          {children && <div className="mt-8 flex justify-center">{children}</div>}

          {scrollTarget && (
            <div className="mt-8 flex justify-center">
              <a
                href={scrollTarget}
                className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <span>{scrollLabel || 'Scroll Down to Explore ↓'}</span>
              </a>
            </div>
          )}
        </ScrollReveal>
      </div>
    </div>
  );
};
