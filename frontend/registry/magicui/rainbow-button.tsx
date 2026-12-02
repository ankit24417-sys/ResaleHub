import React from 'react';
import { cn } from '@/lib/utils';

export interface RainbowButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Render the rainbow pill styling directly onto a single child element (e.g., Next.js Link or anchor). */
  asChild?: boolean;
  variant?: 'default' | 'outline' | 'black';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

const SIZE_CLASSES: Record<NonNullable<RainbowButtonProps['size']>, string> = {
  default: 'min-h-11 px-6 sm:px-8 py-3 text-xs',
  sm: 'min-h-9 px-4 py-2 text-[11px]',
  lg: 'min-h-12 px-6 sm:px-8 py-3.5 sm:py-4 text-xs',
  icon: 'h-10 w-10 p-0',
};

const VARIANT_CLASSES: Record<NonNullable<RainbowButtonProps['variant']>, string> = {
  default:
    'text-white bg-[linear-gradient(#080e24,#080e24),linear-gradient(#080e24_50%,rgba(8,14,36,0.65)_80%,rgba(8,14,36,0)),linear-gradient(90deg,hsl(var(--color-1)),hsl(var(--color-5)),hsl(var(--color-3)),hsl(var(--color-4)),hsl(var(--color-2)))]',
  black:
    'text-white bg-[linear-gradient(#000000,#000000),linear-gradient(#000000_45%,rgba(0,0,0,0.6)_80%,rgba(0,0,0,0)),linear-gradient(90deg,hsl(var(--color-1)),hsl(var(--color-5)),hsl(var(--color-3)),hsl(var(--color-4)),hsl(var(--color-2)))] shadow-xl shadow-black/25',
  outline:
    'text-slate-950 bg-[linear-gradient(#ffffff,#ffffff),linear-gradient(rgba(15,23,42,0.16)_25%,rgba(15,23,42,0.04)_70%,rgba(255,255,255,0)),linear-gradient(90deg,hsl(var(--color-1)),hsl(var(--color-5)),hsl(var(--color-3)),hsl(var(--color-4)),hsl(var(--color-2)))] shadow-md shadow-slate-950/10',
};

const BASE_RAINBOW_CLASSES = [
  'group relative z-0 inline-flex items-center justify-center gap-2.5 shrink-0 cursor-pointer',
  'rounded-full font-black uppercase tracking-widest whitespace-nowrap text-center',
  'animate-rainbow motion-reduce:animate-none bg-[length:200%]',
  '[background-clip:padding-box,border-box,border-box] [background-origin:border-box] [border:calc(0.12*1rem)_solid_transparent]',
  'transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0',
  'shadow-xl shadow-blue-950/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
  'disabled:pointer-events-none disabled:opacity-50',
  // Soft diffused rainbow glow floating under the capsule
  'before:pointer-events-none before:absolute before:bottom-[-18%] before:left-1/2 before:-z-10',
  'before:h-1/4 before:w-3/5 before:-translate-x-1/2 before:animate-rainbow before:motion-reduce:animate-none',
  'before:bg-[linear-gradient(90deg,hsl(var(--color-1)),hsl(var(--color-5)),hsl(var(--color-3)),hsl(var(--color-4)),hsl(var(--color-2)))]',
  'before:[filter:blur(calc(0.75*1rem))] before:opacity-75 group-hover:before:opacity-100 before:transition-opacity',
].join(' ');

/**
 * MagicUI animated rainbow-border conversion button for flagship hero and CTA actions.
 */
export const RainbowButton = React.forwardRef<HTMLButtonElement, RainbowButtonProps>(
  (
    {
      className,
      children,
      asChild = false,
      variant = 'default',
      size = 'default',
      type = 'button',
      ...props
    },
    ref
  ) => {
    const mergedClassName = cn(
      BASE_RAINBOW_CLASSES,
      VARIANT_CLASSES[variant],
      SIZE_CLASSES[size],
      className
    );

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<{ className?: string }>;
      return React.cloneElement(child, {
        ...props,
        className: cn(mergedClassName, child.props.className),
      });
    }

    return (
      <button ref={ref} type={type} className={mergedClassName} {...props}>
        {children}
      </button>
    );
  }
);

RainbowButton.displayName = 'RainbowButton';
