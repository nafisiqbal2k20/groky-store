import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  priority?: boolean;
}

export function SmartImage({
  src,
  alt,
  className,
  wrapperClassName,
  priority = false,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex flex-col items-center justify-center bg-gradient-to-br from-white/[0.06] via-[#121212] to-[#080808] p-6 text-center',
          wrapperClassName
        )}
      >
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-zinc-400">
          <Layers className="h-4 w-4" />
        </div>
        <span className="max-w-[200px] truncate text-xs font-medium text-zinc-400">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden bg-[#111111]', wrapperClassName)}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className={cn('h-full w-full object-cover', className)}
      />
    </div>
  );
}
