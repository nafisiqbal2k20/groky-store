import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Category } from '../../types';
import { CategoryIcon } from '../common/CategoryIcon';
import { cn } from '../../lib/utils';

interface ScrollableCategoryBarProps {
  categories: Category[];
  selectedId: string;
  onSelect: (id: string) => void;
  allLabel?: string;
  fadeFromClass?: string;
  className?: string;
}

export function ScrollableCategoryBar({
  categories,
  selectedId,
  onSelect,
  allLabel = 'All',
  fadeFromClass = 'from-[#080808]',
  className,
}: ScrollableCategoryBarProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;

    const observer = new ResizeObserver(() => updateScrollState());
    observer.observe(el);
    window.addEventListener('resize', updateScrollState);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [categories, updateScrollState]);

  const scrollByAmount = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const delta = direction === 'left' ? -280 : 280;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleSelect = (id: string, target: HTMLButtonElement) => {
    onSelect(id);
    target.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
      const atEnd =
        el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 && e.deltaY > 0;
      if (!atStart && !atEnd) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    }
  };

  return (
    <div className={cn('relative flex items-center', className)}>
      {canScrollLeft && (
        <>
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r to-transparent',
              fadeFromClass
            )}
          />
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label="Scroll categories left"
            className="absolute left-0 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#121212]/90 text-white shadow-lg backdrop-blur-md transition-colors hover:border-white/35 hover:bg-white hover:text-black cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </>
      )}

      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        onWheel={handleWheel}
        className={cn(
          'no-scrollbar flex w-full items-center gap-2 overflow-x-auto scroll-smooth py-1',
          canScrollLeft && 'pl-11',
          canScrollRight && 'pr-11'
        )}
      >
        <button
          type="button"
          onClick={(e) => handleSelect('all', e.currentTarget)}
          className={cn(
            'inline-flex h-9 items-center rounded-full px-4 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer',
            selectedId === 'all'
              ? 'bg-white text-black'
              : 'border border-white/12 bg-white/[0.04] text-zinc-300 hover:border-white/25 hover:text-white'
          )}
        >
          {allLabel}
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={(e) => handleSelect(cat.id, e.currentTarget)}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer',
              selectedId === cat.id
                ? 'bg-white text-black'
                : 'border border-white/12 bg-white/[0.04] text-zinc-300 hover:border-white/25 hover:text-white'
            )}
          >
            <CategoryIcon name={cat.icon} className="h-3.5 w-3.5 shrink-0" />
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {canScrollRight && (
        <>
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l to-transparent',
              fadeFromClass
            )}
          />
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label="Scroll categories right"
            className="absolute right-0 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#121212]/90 text-white shadow-lg backdrop-blur-md transition-colors hover:border-white/35 hover:bg-white hover:text-black cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
  );
}
