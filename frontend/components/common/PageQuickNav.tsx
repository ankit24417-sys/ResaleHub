import React from 'react';
import Link from 'next/link';

export interface QuickNavItem {
  label: string;
  href: string;
  accent?: boolean;
}

interface PageQuickNavProps {
  items: QuickNavItem[];
  ariaLabel?: string;
}

/** Single-row jump strip below page heroes replacing removed header dropdown items. */
export const PageQuickNav: React.FC<PageQuickNavProps> = ({
  items,
  ariaLabel = 'Page sections and portals',
}) => {
  return (
    <nav
      aria-label={ariaLabel}
      className="bg-folio-sheet border-b border-folio-rule"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {items.map((item) => {
            const className = item.accent
              ? 'inline-flex items-center min-h-[34px] px-3.5 py-1.5 rounded-sm bg-atrium-cta text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-opacity hover:opacity-95 whitespace-nowrap'
              : 'inline-flex items-center min-h-[34px] px-3 py-1.5 rounded-sm border border-folio-rule bg-folio-bone hover:border-folio-clearance text-folio-inkSoft hover:text-folio-clearance font-bold text-xs uppercase tracking-wider transition-colors whitespace-nowrap';

            if (item.href.startsWith('#')) {
              return (
                <a key={item.href + item.label} href={item.href} className={className}>
                  {item.label}
                </a>
              );
            }

            return (
              <Link key={item.href + item.label} href={item.href} className={className}>
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
