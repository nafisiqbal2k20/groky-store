import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { SmartImage } from '../common/SmartImage';
import { cn } from '../../lib/utils';

interface ImageCarouselProps {
  images: string[];
  title: string;
}

export function ImageCarousel({ images, title }: ImageCarouselProps) {
  const validImages = images.filter((url) => url.trim().length > 0);
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (validImages.length === 0) {
    return (
      <SmartImage
        src=""
        alt={title}
        wrapperClassName="aspect-[16/10] w-full rounded-2xl border border-white/12"
      />
    );
  }

  const safeIndex = index >= validImages.length ? 0 : index;

  const goPrev = () => {
    setIndex((prev) => (prev === 0 ? validImages.length - 1 : prev - 1));
  };

  const goNext = () => {
    setIndex((prev) => (prev === validImages.length - 1 ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  return (
    <div className="space-y-4">
      <div
        className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#111111]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={validImages[safeIndex]}
            initial={{ opacity: 0.4, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.2 }}
          >
            <SmartImage
              src={validImages[safeIndex]}
              alt={`${title} — View ${safeIndex + 1}`}
              wrapperClassName="aspect-[16/10] w-full"
              priority={safeIndex === 0}
            />
          </motion.div>
        </AnimatePresence>

        {validImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono-tabular text-xs text-white backdrop-blur-md">
              {safeIndex + 1} / {validImages.length}
            </div>
          </>
        )}
      </div>

      {/* Desktop Thumbnail Rail */}
      {validImages.length > 1 && (
        <div className="hidden sm:grid grid-cols-5 gap-3 md:grid-cols-6">
          {validImages.map((imgUrl, idx) => (
            <button
              key={`${imgUrl}-${idx}`}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Select image ${idx + 1}`}
              className={cn(
                'overflow-hidden rounded-xl border transition-all duration-200 cursor-pointer',
                idx === safeIndex
                  ? 'border-white ring-1 ring-white'
                  : 'border-white/12 opacity-60 hover:opacity-100'
              )}
            >
              <SmartImage
                src={imgUrl}
                alt={`${title} thumbnail ${idx + 1}`}
                wrapperClassName="aspect-[4/3] w-full"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
