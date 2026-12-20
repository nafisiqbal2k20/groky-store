import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Database,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  Monitor,
  Play,
  RotateCw,
  Smartphone,
  Sparkles,
  Tablet,
  Zap,
} from 'lucide-react';
import type {
  Category,
  InteractiveStageConfig,
  InteractiveStageItem,
  Project,
  StageDeviceMode,
} from '../../types';
import { isValidPreviewUrl, resolvePreviewUrl } from '../../lib/utils';
import { SmartImage } from '../common/SmartImage';
import { BrandLogo } from '../common/BrandLogo';

/* -------------------------------------------------------------------------- */
/* Section 1: Kinetic Stack Marquee & Pointer-Spotlight Capabilities          */
/* -------------------------------------------------------------------------- */

const MARQUEE_ROW_ONE = [
  'Next.js App Router',
  'React 19 Architecture',
  'TypeScript Strict Mode',
  'Tailwind Glass Systems',
  'Framer Motion Choreography',
  'Cloud Firestore Sync',
  'Firebase Authentication',
  'Schema.org & OpenGraph',
];

const MARQUEE_ROW_TWO = [
  'E-Commerce Storefronts',
  'Smart Campus Portals',
  'Civic Campaign Hubs',
  'Hospital Care Portals',
  'Interactive Digital Menus',
  'WhatsApp Lead Routing',
  'Protected Admin CMS',
  'Zero-Bloat Performance',
];

const SPOTLIGHT_PILLARS = [
  {
    icon: Zap,
    eyebrow: 'Performance',
    title: 'Sub-Second Glass Interfaces',
    description:
      'GPU-composited transitions, crisp monochrome hierarchy, and zero layout shift across mobile and desktop viewports.',
  },
  {
    icon: Database,
    eyebrow: 'Infrastructure',
    title: 'Real-Time Cloud Persistence',
    description:
      'Backed by Firestore security rules and schema validation so every catalog edit reflects instantly for visitors.',
  },
  {
    icon: Sparkles,
    eyebrow: 'Motion',
    title: 'Purposeful Micro-Interactions',
    description:
      'Spring physics, viewport reveals, and tactile hover feedback tuned to guide attention without visual fatigue.',
  },
  {
    icon: MessageSquare,
    eyebrow: 'Conversion',
    title: 'Direct WhatsApp Routing',
    description:
      'Pre-structured project briefs send visitors straight to your store WhatsApp thread with zero checkout friction.',
  },
];

function SpotlightGlassCard({
  icon: Icon,
  eyebrow,
  title,
  description,
  index,
}: {
  icon: React.ElementType;
  eyebrow: string;
  title: string;
  description: string;
  index: number;
}) {
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(255,255,255,0.11), transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.12] bg-white/[0.03] p-6 backdrop-blur-md transition-colors duration-300 hover:border-white/25"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: spotlight }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white transition-transform duration-300 group-hover:scale-105 group-hover:border-white/30">
            <Icon className="h-4 w-4" />
          </span>
          <span className="font-mono-tabular text-[11px] tracking-[0.16em] text-zinc-400 uppercase">
            {eyebrow}
          </span>
        </div>

        <h3 className="mt-5 font-display text-lg font-semibold text-white">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          {description}
        </p>
      </div>
    </motion.div>
  );
}

function MarqueeTrack({
  items,
  reverse = false,
}: {
  items: string[];
  reverse?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const pausedRef = useRef(false);
  const progressRef = useRef(reverse ? 50 : 0);
  const trackRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (prefersReduced) return;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!pausedRef.current && trackRef.current) {
        const speedPctPerSec = 2.4;
        if (reverse) {
          progressRef.current -= speedPctPerSec * dt;
          if (progressRef.current <= 0) progressRef.current += 50;
        } else {
          progressRef.current += speedPctPerSec * dt;
          if (progressRef.current >= 50) progressRef.current -= 50;
        }
        trackRef.current.style.transform = `translate3d(-${progressRef.current}%, 0, 0)`;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced, reverse]);

  if (prefersReduced) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-2">
        {items.map((item) => (
          <span
            key={item}
            className="font-mono-tabular text-xs tracking-wider text-zinc-400"
          >
            {item}
          </span>
        ))}
      </div>
    );
  }

  const doubled = [...items, ...items];

  return (
    <div
      className="relative overflow-hidden py-1.5"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0b0b0b] to-transparent sm:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0b0b0b] to-transparent sm:w-28"
      />

      <div
        ref={trackRef}
        className="flex w-max items-center gap-4 will-change-transform"
      >
        {doubled.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className="flex items-center gap-4 whitespace-nowrap"
          >
            <span className="rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-2 font-mono-tabular text-xs font-medium tracking-wide text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.07]">
              {item}
            </span>
            <span className="text-zinc-600" aria-hidden="true">
              /
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EngineeringSpotlightSection() {
  return (
    <section className="relative overflow-hidden border-t border-white/[0.08] bg-[#0b0b0b]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="font-mono-tabular text-xs tracking-[0.18em] text-zinc-400 uppercase">
              Engineering Core
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white text-balance sm:text-3xl">
              Crafted with modern web architecture and tactile motion.
            </h2>
          </div>

          <Link
            to="/about"
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            <span>Explore store capabilities</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>

        {/* Dual Kinetic Marquee Strip */}
        <div className="mt-10 space-y-2 rounded-2xl border border-white/[0.08] bg-[#080808]/60 py-4 backdrop-blur-md">
          <MarqueeTrack items={MARQUEE_ROW_ONE} />
          <MarqueeTrack items={MARQUEE_ROW_TWO} reverse />
        </div>

        {/* Interactive Cursor-Spotlight Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SPOTLIGHT_PILLARS.map((pillar, idx) => (
            <SpotlightGlassCard
              key={pillar.title}
              icon={pillar.icon}
              eyebrow={pillar.eyebrow}
              title={pillar.title}
              description={pillar.description}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Section 2: Interactive 3D-Tilt Live Website Experience Stage               */
/* -------------------------------------------------------------------------- */

export function InteractiveExperienceStageSection({
  projects,
  categoryMap,
  stageConfig,
}: {
  projects: Project[];
  categoryMap: Map<string, Category>;
  stageConfig?: InteractiveStageConfig;
}) {
  const prefersReduced = useReducedMotion();

  const resolvedStage = useMemo(() => {
    const eyebrow = stageConfig?.eyebrow?.trim() || 'Interactive Stage';
    const heading = stageConfig?.heading?.trim() || 'Experience live websites in 3D motion.';
    const ctaLabel = stageConfig?.ctaLabel?.trim() || 'Open full showcase';
    const ctaHref = stageConfig?.ctaHref?.trim() || '/projects';
    const defaultDevice: StageDeviceMode = stageConfig?.defaultDevice || 'desktop';
    const enabled = stageConfig?.enabled ?? true;

    const adminItems = stageConfig?.items || [];
    const items: InteractiveStageItem[] =
      adminItems.length > 0
        ? adminItems
        : projects.slice(0, 6).map((p) => ({
            id: `proj-${p.id}`,
            projectId: p.id,
            projectSlug: p.slug,
            categoryLabel: categoryMap.get(p.categoryId)?.name || 'Digital Solution',
            title: p.name,
            description: p.shortDescription,
            previewUrl: p.demoUrl || '',
            fallbackImage: p.thumbnail || p.images?.[0] || '',
            features: (p.features || []).slice(0, 4),
            technologies: (p.technologies || []).slice(0, 5),
          }));

    return {
      enabled,
      eyebrow,
      heading,
      ctaLabel,
      ctaHref,
      defaultDevice,
      items,
    };
  }, [stageConfig, projects, categoryMap]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [device, setDevice] = useState<StageDeviceMode>(resolvedStage.defaultDevice);
  const [viewMode, setViewMode] = useState<'live' | 'snapshot'>('live');
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  React.useEffect(() => {
    setDevice(resolvedStage.defaultDevice);
  }, [resolvedStage.defaultDevice]);

  const safeIndex =
    resolvedStage.items.length > 0
      ? Math.min(activeIndex, resolvedStage.items.length - 1)
      : 0;
  const activeItem = resolvedStage.items[safeIndex];

  // Reset iframe loading indicator when switching websites or reloading
  React.useEffect(() => {
    setIframeLoaded(false);
    setViewMode('live');
  }, [activeItem?.id, activeItem?.previewUrl, reloadNonce]);

  // 3D spring tilt physics across the wide stage bezel
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springConfig = { stiffness: 170, damping: 24, mass: 0.7 };
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [3.5, -3.5]), springConfig);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-4.5, 4.5]), springConfig);

  const glareX = useSpring(useTransform(pointerX, [-0.5, 0.5], [15, 85]), springConfig);
  const glareY = useSpring(useTransform(pointerY, [-0.5, 0.5], [15, 85]), springConfig);
  const glareBg = useMotionTemplate`radial-gradient(480px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.12), transparent 65%)`;

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(xPct);
    pointerY.set(yPct);
  };

  const handleStageMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  if (!resolvedStage.enabled || resolvedStage.items.length === 0 || !activeItem) {
    return null;
  }

  const hasValidPreview = isValidPreviewUrl(activeItem.previewUrl);
  const liveSiteUrl = hasValidPreview ? resolvePreviewUrl(activeItem.previewUrl) : '';
  const showLiveIframe = hasValidPreview && viewMode === 'live';

  const frameWidthClass =
    device === 'mobile'
      ? 'max-w-[390px]'
      : device === 'tablet'
        ? 'max-w-[820px]'
        : 'max-w-full';

  const isExternalCta =
    resolvedStage.ctaHref.startsWith('http://') ||
    resolvedStage.ctaHref.startsWith('https://');

  return (
    <section
      onMouseMove={handleStageMouseMove}
      onMouseLeave={handleStageMouseLeave}
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#080808]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,rgba(255,255,255,0.06),transparent_60%)]"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        {/* Editable Header Row */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="font-mono-tabular text-xs tracking-[0.18em] text-zinc-400 uppercase">
              {resolvedStage.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white text-balance sm:text-3xl lg:text-4xl">
              {resolvedStage.heading}
            </h2>
          </div>

          {isExternalCta ? (
            <a
              href={resolvedStage.ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 whitespace-nowrap shrink-0 transition-colors hover:text-white"
            >
              <span>{resolvedStage.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          ) : (
            <Link
              to={resolvedStage.ctaHref}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 whitespace-nowrap shrink-0 transition-colors hover:text-white"
            >
              <span>{resolvedStage.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </motion.div>

        {/* 50 / 50 Split: Left Half = Selected Cards & Details, Right Half = 3D Live Website Preview */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2">
          {/* Left Half: Selectable Cards List + Active Card Details */}
          <div className="flex flex-col justify-between gap-6">
            <div className="space-y-2.5">
              {resolvedStage.items.map((item, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-colors duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-white/35 bg-white/[0.08]'
                        : 'border-white/[0.09] bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="stageActiveHighlight"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="pointer-events-none absolute inset-y-3 left-0 w-1 rounded-r-full bg-white"
                      />
                    )}

                    <div className="flex items-center justify-between gap-3 pl-2">
                      <div className="min-w-0">
                        <span className="block truncate font-mono-tabular text-[11px] tracking-wider text-zinc-400">
                          0{idx + 1} · {item.categoryLabel}
                        </span>
                        <span
                          className={`mt-1 block truncate font-display text-base font-semibold transition-colors ${
                            isSelected ? 'text-white' : 'text-zinc-300 group-hover:text-white'
                          }`}
                        >
                          {item.title}
                        </span>
                      </div>

                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isSelected
                            ? 'border-white bg-white text-black'
                            : 'border-white/15 bg-white/[0.03] text-zinc-400 group-hover:border-white/30 group-hover:text-white'
                        }`}
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Selected Card Details & Actions */}
            <div className="rounded-3xl border border-white/[0.12] bg-[#111111]/85 p-6 backdrop-blur-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`details-${activeItem.id}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="font-mono-tabular text-xs text-zinc-400">
                    {activeItem.categoryLabel}
                    {activeItem.technologies.length > 0 &&
                      ` · ${activeItem.technologies.slice(0, 4).join(' · ')}`}
                  </p>

                  <h3 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
                    {activeItem.title}
                  </h3>

                  {activeItem.description && (
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {activeItem.description}
                    </p>
                  )}

                  {activeItem.features.length > 0 && (
                    <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
                      {activeItem.features.slice(0, 4).map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-zinc-300"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
                          <span className="line-clamp-1">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-5">
                    {liveSiteUrl && (
                      <a
                        href={liveSiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-6 text-xs font-semibold text-black whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-zinc-200"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>Open Full Website</span>
                      </a>
                    )}

                    <Link
                      to={
                        activeItem.projectSlug
                          ? `/projects/${activeItem.projectSlug}`
                          : '/contact'
                      }
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-all duration-200 hover:border-white/35 hover:bg-white/[0.09]"
                    >
                      <span>
                        {activeItem.projectSlug
                          ? 'Project Blueprint & Order'
                          : 'Request Similar Build'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right Half: Large 3D Spring Perspective Live Website Browser Card */}
          <div className="flex flex-col [perspective:1400px]">
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : {
                      rotateX,
                      rotateY,
                      transformStyle: 'preserve-3d',
                    }
              }
              className="relative flex flex-1 flex-col overflow-hidden rounded-3xl border border-white/[0.16] bg-[#111111]/95 p-3 shadow-[0_32px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-4"
            >
              {/* Dynamic Cursor Glare Overlay across Glass Bezel */}
              {!prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20"
                  style={{ background: glareBg }}
                />
              )}

              {/* Glass Browser Chrome Top Bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/[0.1] bg-[#080808]/90 px-3.5 py-2.5">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                  </div>

                  <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5">
                    <Globe className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    <span className="truncate font-mono-tabular text-xs text-zinc-300">
                      {liveSiteUrl || 'No live website link configured'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {/* Device Viewport Switcher */}
                  <div className="inline-flex items-center rounded-xl border border-white/[0.1] bg-white/[0.03] p-0.5">
                    {(
                      [
                        { key: 'desktop', label: 'Desktop view', icon: Monitor },
                        { key: 'tablet', label: 'Tablet view', icon: Tablet },
                        { key: 'mobile', label: 'Mobile view', icon: Smartphone },
                      ] as Array<{ key: StageDeviceMode; label: string; icon: React.ElementType }>
                    ).map((mode) => {
                      const Icon = mode.icon;
                      const active = device === mode.key;
                      return (
                        <button
                          key={mode.key}
                          type="button"
                          onClick={() => setDevice(mode.key)}
                          aria-label={mode.label}
                          title={mode.label}
                          className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                            active
                              ? 'bg-white text-black'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Iframe vs Snapshot Toggle */}
                  {hasValidPreview && activeItem.fallbackImage && (
                    <button
                      type="button"
                      onClick={() =>
                        setViewMode((prev) => (prev === 'live' ? 'snapshot' : 'live'))
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-2.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                    >
                      {viewMode === 'live' ? (
                        <>
                          <ImageIcon className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Snapshot</span>
                        </>
                      ) : (
                        <>
                          <Globe className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Live</span>
                        </>
                      )}
                    </button>
                  )}

                  {showLiveIframe && (
                    <button
                      type="button"
                      onClick={() => setReloadNonce((n) => n + 1)}
                      aria-label="Reload live website preview"
                      title="Reload preview"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-zinc-300 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                  )}

                  {liveSiteUrl && (
                    <a
                      href={liveSiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-white px-3 text-[11px] font-semibold text-black transition-colors hover:bg-zinc-200"
                    >
                      <span>Open</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Tall Full-Height Live Website Preview Viewport */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 mt-3 flex flex-1 flex-col"
                >
                  <div className="flex flex-1 justify-center overflow-hidden rounded-2xl border border-white/[0.12] bg-[#050505] p-0 sm:p-1.5">
                    <div
                      className={`relative flex w-full flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#080808] transition-[max-width] duration-300 ${frameWidthClass}`}
                    >
                      {showLiveIframe ? (
                        <div className="relative min-h-[480px] w-full flex-1 sm:min-h-[560px] lg:min-h-[640px]">
                          {!iframeLoaded && (
                            <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#080808]/90 backdrop-blur-sm">
                              <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                              <p className="font-mono-tabular text-xs text-zinc-400">
                                Loading live website preview...
                              </p>
                            </div>
                          )}

                          <iframe
                            key={`${activeItem.id}-${liveSiteUrl}-${reloadNonce}`}
                            src={liveSiteUrl}
                            title={`Live website preview: ${activeItem.title}`}
                            onLoad={() => setIframeLoaded(true)}
                            className="h-full min-h-[480px] w-full border-0 bg-[#080808] sm:min-h-[560px] lg:min-h-[640px]"
                            loading="lazy"
                          />
                        </div>
                      ) : (
                        <div className="relative min-h-[440px] w-full flex-1 sm:min-h-[540px] lg:min-h-[640px]">
                          <SmartImage
                            src={activeItem.fallbackImage}
                            alt={activeItem.title}
                            wrapperClassName="h-full min-h-[440px] w-full sm:min-h-[540px] lg:min-h-[640px]"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Section 3: Scroll-Driven Delivery Timeline & Architecture Comparison       */
/* -------------------------------------------------------------------------- */

const DELIVERY_PHASES = [
  {
    window: 'Days 01 – 02',
    title: 'Scope & System Blueprint',
    detail:
      'Interactive wireframes, database schema design, and brand monochrome art direction finalized before build.',
  },
  {
    window: 'Days 03 – 09',
    title: 'Bespoke Full-Stack Engineering',
    detail:
      'Modular React interfaces, animated glass components, cloud Firestore collections, and mobile responsiveness.',
  },
  {
    window: 'Days 10 – 14',
    title: 'QA, SEO & Custom Handover',
    detail:
      'Structured Schema.org metadata, WhatsApp lead routing verification, admin training, and live domain deployment.',
  },
];

const COMPARISON_MODES = {
  groky: {
    heading: 'Engineered by GROKY',
    summary:
      'Built from scratch for your exact operational workflow with bespoke glassmorphism and full source ownership.',
    points: [
      'Custom React & TypeScript architecture tailored to your niche',
      'Smooth GPU-accelerated Framer Motion transitions & 3D depth',
      'Protected Admin Console with real-time Firestore catalog control',
      'Direct WhatsApp project brief routing with pre-filled scope',
    ],
  },
  generic: {
    heading: 'Generic Off-the-Shelf Templates',
    summary:
      'Recycled themes weighed down by unused plugins, rigid page builders, and slow unoptimized scripts.',
    points: [
      'Bloated third-party scripts causing sluggish mobile navigation',
      'Cookie-cutter layouts identical to thousands of competitors',
      'Hardcoded sections requiring developer fixes for simple edits',
      'Fragmented inquiry forms without structured lead context',
    ],
  },
} as const;

export function ScrollBlueprintSection() {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);
  const [compareMode, setCompareMode] = useState<'groky' | 'generic'>('groky');

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.35'],
  });

  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const parallaxYTop = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const parallaxYBottom = useTransform(scrollYProgress, [0, 1], [-12, 16]);

  const activeComparison = COMPARISON_MODES[compareMode];

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#0b0b0b]"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left Column: Scroll-Driven Delivery Progress & Staggered Timeline */}
          <div className="lg:col-span-7">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="font-mono-tabular text-xs tracking-[0.18em] text-zinc-400 uppercase">
                Delivery Cadence
              </p>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white text-balance sm:text-3xl">
                From first brief to live flagship in focused two-week sprints.
              </h2>
            </motion.div>

            {/* Scroll-linked horizontal beam */}
            <div className="mt-8 h-px w-full overflow-hidden bg-white/10">
              <motion.div
                style={
                  prefersReduced
                    ? undefined
                    : { scaleX: progressScaleX, transformOrigin: 'left center' }
                }
                className="h-full w-full bg-white"
              />
            </div>

            <div className="mt-8 space-y-4">
              {DELIVERY_PHASES.map((phase, idx) => (
                <motion.div
                  key={phase.title}
                  initial={prefersReduced ? false : { opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.42,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group rounded-2xl border border-white/[0.1] bg-white/[0.03] p-5 transition-colors duration-200 hover:border-white/25 hover:bg-white/[0.05]"
                >
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="font-display text-base font-semibold text-white">
                      {phase.title}
                    </h3>
                    <span className="font-mono-tabular text-xs font-medium text-zinc-400">
                      {phase.window}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {phase.detail}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Column: Parallax Layered Glass Comparison Card */}
          <div className="relative lg:col-span-5">
            <motion.div
              aria-hidden="true"
              style={prefersReduced ? undefined : { y: parallaxYBottom }}
              className="pointer-events-none absolute -inset-3 hidden rounded-[2rem] border border-white/[0.06] bg-white/[0.015] lg:block"
            />
            <motion.div
              style={prefersReduced ? undefined : { y: parallaxYTop }}
              className="relative rounded-3xl border border-white/[0.14] bg-[#080808]/90 p-6 backdrop-blur-xl sm:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300">
                  <BrandLogo size="xs" showWordmark={false} />
                  <span>Architecture Standard</span>
                </span>
                <Layers className="h-4 w-4 text-zinc-500" />
              </div>

              {/* Animated Mode Switcher */}
              <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-full border border-white/12 bg-white/[0.03] p-1">
                {(
                  [
                    { key: 'groky', label: 'GROKY Custom' },
                    { key: 'generic', label: 'Generic Theme' },
                  ] as const
                ).map((tab) => {
                  const active = compareMode === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCompareMode(tab.key)}
                      className={`relative rounded-full py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active ? 'text-black' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="compareModeIndicator"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-white"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={compareMode}
                  initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-6"
                >
                  <h3 className="font-display text-lg font-bold text-white">
                    {activeComparison.heading}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {activeComparison.summary}
                  </p>

                  <ul className="mt-5 space-y-3 border-t border-white/[0.1] pt-5">
                    {activeComparison.points.map((point, pIdx) => (
                      <motion.li
                        key={point}
                        initial={prefersReduced ? false : { opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: pIdx * 0.05, duration: 0.2 }}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300"
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            compareMode === 'groky'
                              ? 'border-white/30 bg-white text-black'
                              : 'border-white/15 bg-white/[0.04] text-zinc-500'
                          }`}
                        >
                          <Check className="h-2.5 w-2.5" />
                        </span>
                        <span>{point}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <div className="mt-7 border-t border-white/[0.1] pt-5">
                <Link
                  to="/contact"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-black transition-colors hover:bg-zinc-200"
                >
                  <span>Request Your Custom Build</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
