import React, { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  highlightWord?: string;
  subtitle: string;
  bgImageUrl?: string;
  fullHeight?: boolean;
  children?: ReactNode;
}

/**
 * Full-bleed PageHeader displaying sector photography behind a deep sovereign sapphire scrim,
 * warm gold architectural hairline accent, crisp typography, and smooth entrance motion.
 */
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
      className={`relative bg-folio-vault overflow-hidden border-b border-folio-goldBorder/35 ${
        fullHeight
          ? 'hero-desktop-viewport md:flex md:items-center'
          : 'py-14 sm:py-16 md:py-20'
      }`}
    >
      <img
        src={bgImageUrl}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-atrium-hero-scrim pointer-events-none" />

      <div
        className={`relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center ${
          fullHeight ? 'py-16 sm:py-20' : ''
        }`}
      >
        <h1 className="hero-entrance font-display font-extrabold text-[30px] sm:text-5xl lg:text-[54px] text-white uppercase tracking-[-0.03em] leading-[1.06] max-w-4xl mx-auto">
          {title}{' '}
          {highlightWord && (
            <span className="text-folio-goldInk">{highlightWord}</span>
          )}
        </h1>

        <div className="hero-entrance-1 w-14 h-[2px] bg-folio-goldInk mx-auto mt-5" />

        <p className="hero-entrance-1 mt-4 sm:mt-5 text-sm sm:text-lg text-[#EDF4FA] max-w-[60ch] mx-auto leading-relaxed font-normal">
          {subtitle}
        </p>

        {children && (
          <div className="hero-entrance-2 mt-7 sm:mt-9 flex justify-center w-full">{children}</div>
        )}
      </div>
    </section>
  );
};
