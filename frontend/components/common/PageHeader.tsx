import React, { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  highlightWord?: string;
  subtitle: string;
  bgImageUrl?: string;
  fullHeight?: boolean;
  children?: ReactNode;
}

/** Shared Shuffle-styled dark full-bleed hero banner for subpages. */
export const PageHeader = ({
  title,
  highlightWord,
  subtitle,
  bgImageUrl = '/assets/images/hero-boardroom-default.jpg',
  fullHeight = false,
  children,
}: PageHeaderProps) => {
  return (
    <section
      className={`relative overflow-hidden bg-slate-950 text-white ${
        fullHeight ? 'py-20 lg:py-28' : 'py-16 lg:py-24'
      }`}
    >
      <img
        src={bgImageUrl}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="rh-hero-veil absolute inset-0" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 text-center">
        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight break-words max-w-4xl mx-auto">
          {title}{' '}
          {highlightWord && <span className="text-amber-400">{highlightWord}</span>}
        </h1>

        <p className="mt-6 text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {subtitle}
        </p>

        {children && (
          <div className="mt-9 flex justify-center w-full">{children}</div>
        )}
      </div>
    </section>
  );
};
