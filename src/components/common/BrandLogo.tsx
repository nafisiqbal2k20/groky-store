import React from 'react';
import { cn } from '../../lib/utils';

export const GROKY_LOGO_SRC = '/assets/aistudio/6136435310599018442_120_f343c197.jpg';

interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  suffix?: string;
  className?: string;
}

const SIZE_MAP = {
  xs: { img: 'h-6 w-6', text: 'text-base' },
  sm: { img: 'h-8 w-8', text: 'text-xl' },
  md: { img: 'h-9 w-9', text: 'text-xl' },
  lg: { img: 'h-11 w-11', text: 'text-2xl' },
  xl: { img: 'h-14 w-14', text: 'text-3xl' },
} as const;

export function BrandLogo({
  size = 'sm',
  showWordmark = true,
  suffix,
  className,
}: BrandLogoProps) {
  const dims = SIZE_MAP[size];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none',
        className
      )}
    >
      <img
        src={GROKY_LOGO_SRC}
        alt="GROKY Logo"
        className={cn(
          'rounded-full object-cover ring-1 ring-white/20 shadow-[0_0_18px_rgba(255,255,255,0.08)] shrink-0',
          dims.img
        )}
      />
      {showWordmark && (
        <span
          className={cn(
            'font-display font-bold tracking-tight text-white',
            dims.text
          )}
        >
          GROKY
          {suffix && (
            <span className="ml-1.5 text-xs font-normal text-zinc-400">
              {suffix}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
