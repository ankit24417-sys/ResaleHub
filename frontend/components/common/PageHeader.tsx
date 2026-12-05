import React, { ReactNode } from 'react';
import { ScrollReveal } from '@/components/common/ScrollReveal';
import { AuroraText } from '@/registry/magicui/aurora-text';

interface PageHeaderProps {
  title: string;
  highlightWord?: string;
  subtitle: string;
  bgImageUrl?: string;
  fullHeight?: boolean;
  children?: ReactNode;
}

export const PageHeader = ({
  title,
  highlightWord,
  subtitle,
  bgImageUrl = '/assets/images/hero-boardroom-default.jpg',
  fullHeight = false,
  children,
}: PageHeaderProps) => {
  return (
    <div
      className={`relative bg-[#070a13] overflow-hidden ${
        fullHeight
          ? 'hero-desktop-viewport md:flex md:items-center md:justify-center'
          : 'border-b border-blue-950/60'
      }`}
    >
      {/* Background Local Asset image with obsidian-to-cobalt gradient & luminosity overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-luminosity transform scale-105"
        style={{ backgroundImage: `url('${bgImageUrl}')` }}
      />
      <div
        className={`absolute inset-0 pointer-events-none ${
          fullHeight ? 'bg-landing-hero-gradient' : 'bg-section-cobalt-gradient'
        }`}
      />

      {/* Hero Content */}
      <div
        className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center ${
          fullHeight ? 'pt-10 pb-14 sm:pt-12 sm:pb-16 md:py-16' : 'py-10 sm:py-14 md:py-20 lg:py-24'
        }`}
      >
        <ScrollReveal direction="up" durationMs={650}>
          <h1 className="font-black text-[26px] sm:text-4xl md:text-5xl lg:text-6xl text-white uppercase tracking-tight leading-[1.12] max-w-4xl mx-auto break-words">
            {title}{' '}
            {highlightWord && <AuroraText>{highlightWord}</AuroraText>}
          </h1>

          <p className="mt-3 md:mt-5 text-sm sm:text-base md:text-lg text-blue-50/90 max-w-2xl mx-auto font-medium leading-relaxed">
            {subtitle}
          </p>

          {children && <div className="mt-6 md:mt-8 flex justify-center w-full">{children}</div>}
        </ScrollReveal>
      </div>
    </div>
  );
};
