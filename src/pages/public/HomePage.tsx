import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Layers, Sparkles } from 'lucide-react';
import type { Category, Project } from '../../types';
import {
  getActiveCategories,
  getActiveProjects,
  sortProjects,
} from '../../services/firestoreService';
import { useSettings } from '../../contexts/SettingsContext';
import { getErrorMessage } from '../../lib/utils';
import { PublicLayout } from '../../components/public/PublicLayout';
import { ProjectCard } from '../../components/public/ProjectCard';
import { ScrollableCategoryBar } from '../../components/public/ScrollableCategoryBar';
import {
  EngineeringSpotlightSection,
  InteractiveExperienceStageSection,
  ScrollBlueprintSection,
} from '../../components/public/HomeAnimatedSections';
import { CategoryIcon } from '../../components/common/CategoryIcon';
import { SeoHead } from '../../components/common/SeoHead';
import { BrandLogo, GROKY_LOGO_SRC } from '../../components/common/BrandLogo';
import {
  EmptyState,
  ErrorBanner,
  Skeleton,
} from '../../components/ui/GlassPrimitives';

const STUDIO_PILLARS = [
  {
    num: '01',
    title: 'Think & Strategize',
    body: 'We dissect business objectives, user friction, and market positioning before writing a single line of production code.',
  },
  {
    num: '02',
    title: 'Create & Design',
    body: 'Monochrome visual clarity, bespoke design systems, and tactile micro-interactions crafted to earn immediate trust.',
  },
  {
    num: '03',
    title: 'Execute & Engineer',
    body: 'Type-safe full-stack architectures, real-time cloud infrastructure, and sub-second interactive storefronts.',
  },
  {
    num: '04',
    title: 'Launch & Grow',
    body: 'Conversion-focused product showcases, search optimization, and measurable iteration built for ambitious brands.',
  },
];

export function HomePage() {
  const { settings } = useSettings();
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadShowcase = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, projs] = await Promise.all([
        getActiveCategories(),
        getActiveProjects(),
      ]);
      setCategories(cats);
      setProjects(projs);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShowcase();
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const activeCategoryIds = useMemo(
    () => new Set(categories.map((c) => c.id)),
    [categories]
  );

  // Only show projects belonging to active categories (or if no categories yet, active projects)
  const visibleProjects = useMemo(() => {
    const valid = projects.filter(
      (p) => activeCategoryIds.size === 0 || activeCategoryIds.has(p.categoryId)
    );
    const featured = valid.filter((p) => p.isFeatured);
    const source = featured.length > 0 ? featured : valid;
    const filtered =
      selectedCategoryId === 'all'
        ? source
        : valid.filter((p) => p.categoryId === selectedCategoryId);
    return sortProjects(filtered, 'custom').slice(
      0,
      settings.homepageProjectLimit || 6
    );
  }, [projects, activeCategoryIds, selectedCategoryId, settings.homepageProjectLimit]);

  const stageProjects = useMemo(() => {
    const valid = projects.filter(
      (p) => activeCategoryIds.size === 0 || activeCategoryIds.has(p.categoryId)
    );
    return sortProjects(valid, 'custom').slice(0, 5);
  }, [projects, activeCategoryIds]);

  const projectCountByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((p) => {
      counts.set(p.categoryId, (counts.get(p.categoryId) || 0) + 1);
    });
    return counts;
  }, [projects]);

  return (
    <PublicLayout>
      <SeoHead
        title="GROKY — Think. Create. Execute. Grow."
        description="We design and build digital solutions for ambitious brands. Explore our work and start a custom project with GROKY."
        canonicalPath="/"
        ogImage="/src/assets/images/hero_glass_sculpture_1797600118160.jpg"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'GROKY',
          logo: GROKY_LOGO_SRC,
          description: 'Think. Create. Execute. Grow. Digital agency project showcase.',
          email: settings.email,
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/[0.08]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.08),transparent_55%)]"
        />

        <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <p className="text-xs font-medium tracking-[0.18em] text-zinc-400 uppercase">
                Digital Store · Selected Work
              </p>

              <h1
                className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.75rem] lg:leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                We turn ideas into digital experiences.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                We design and build digital solutions for ambitious brands. Explore
                our work and let&apos;s create something amazing together.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  to="/projects"
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-white px-7 text-sm font-semibold text-black whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-zinc-200"
                >
                  <span>Explore Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-7 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-all duration-200 hover:border-white/35 hover:bg-white/[0.08]"
                >
                  <span>Start a Project</span>
                </Link>
              </div>

              <div className="mt-12 flex items-center gap-3 border-t border-white/[0.1] pt-6">
                <BrandLogo size="xs" showWordmark={false} />
                <p className="font-mono-tabular text-xs tracking-widest text-zinc-300">
                  Think. Create. Execute. Grow.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="relative overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0b0b0b]">
                <img
                  src="/src/assets/images/hero_glass_sculpture_1797600118160.jpg"
                  alt="Abstract monochrome 3D architectural glass sculpture"
                  className="aspect-[16/10] w-full object-cover lg:aspect-[4/3]"
                  referrerPolicy="no-referrer"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/80 via-transparent to-transparent"
                />
                <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2.5 rounded-full border border-white/15 bg-[#080808]/75 px-3.5 py-1.5 backdrop-blur-md">
                  <BrandLogo size="xs" suffix="Store" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured / Selected Projects Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Selected Projects
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Curated digital products, web platforms, and brand systems ready for custom deployment.
            </p>
          </div>

          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 whitespace-nowrap shrink-0 transition-colors hover:text-white"
          >
            <span>View all projects</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Dynamic Scrollable Category Filter Tabs */}
        {categories.length > 0 && (
          <ScrollableCategoryBar
            categories={categories}
            selectedId={selectedCategoryId}
            onSelect={setSelectedCategoryId}
            allLabel="All"
            fadeFromClass="from-[#080808]"
            className="mt-8"
          />
        )}

        <div className="mt-8">
          {error ? (
            <ErrorBanner message={error} onRetry={loadShowcase} />
          ) : loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <Skeleton className="aspect-[4/3] w-full" />
                  <Skeleton className="mt-5 h-4 w-28" />
                  <Skeleton className="mt-3 h-6 w-3/4" />
                  <Skeleton className="mt-2 h-10 w-full" />
                  <div className="mt-6 flex gap-3">
                    <Skeleton className="h-10 flex-1 rounded-full" />
                    <Skeleton className="h-10 flex-1 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleProjects.length === 0 ? (
            <EmptyState
              icon={<Sparkles className="h-5 w-5" />}
              title="No published projects yet"
              description="Projects published by the GROKY team will appear here automatically. Visit the admin console to add your first showcase item."
              action={
                <Link
                  to="/admin/login"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 text-xs font-medium text-white hover:bg-white/10"
                >
                  Open Store Admin
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  category={categoryMap.get(project.categoryId)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Animated Section 1: Kinetic Stack Marquee & Pointer-Spotlight Capabilities */}
      <EngineeringSpotlightSection />

      {/* Animated Section 2: Interactive 3D-Tilt Live Website Experience Stage */}
      {!loading &&
        (stageProjects.length > 0 ||
          (settings.interactiveStage?.items?.length ?? 0) > 0) && (
          <InteractiveExperienceStageSection
            projects={stageProjects}
            categoryMap={categoryMap}
            stageConfig={settings.interactiveStage}
          />
        )}

      {/* Dynamic Category Showcase */}
      <section className="border-t border-white/[0.08] bg-[#0b0b0b]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Capabilities by Discipline
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                Browse active project collections organized by technical and creative discipline.
              </p>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 hover:text-white"
            >
              <span>Browse full catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10">
            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-48 w-full rounded-2xl" />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <EmptyState
                icon={<Layers className="h-5 w-5" />}
                title="No active categories configured"
                description="Categories created in the GROKY admin panel will appear here with live project counts."
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((cat) => {
                  const count = projectCountByCategory.get(cat.id) || 0;
                  return (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.slug}`}
                      className="group flex flex-col justify-between rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.06]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-white">
                            <CategoryIcon name={cat.icon} className="h-4 w-4" />
                          </span>
                          <span className="font-mono-tabular text-xs text-zinc-400">
                            {count} {count === 1 ? 'Project' : 'Projects'}
                          </span>
                        </div>

                        <h3 className="mt-5 font-display text-lg font-semibold text-white">
                          {cat.name}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                          {cat.description || 'Explore curated projects in this discipline.'}
                        </p>
                      </div>

                      <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 transition-colors group-hover:text-white">
                        <span>Explore category</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Editorial Process Section */}
      <section className="border-t border-white/[0.08]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              How GROKY Builds
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Every project in our catalog can be tailored to your brand or built
              from the ground up around your exact operational requirements.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STUDIO_PILLARS.map((item) => (
              <div
                key={item.num}
                className="rounded-2xl border border-white/[0.1] bg-white/[0.03] p-6"
              >
                <span className="font-mono-tabular text-xs font-semibold text-zinc-400">
                  {item.num}.
                </span>
                <h3 className="mt-3 font-display text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Animated Section 3: Scroll-Driven Delivery Timeline & Architecture Comparison */}
      <ScrollBlueprintSection />

      {/* Closing CTA Banner */}
      <section className="border-t border-white/[0.08] bg-[#080808]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-white/[0.12] bg-white/[0.04] p-8 backdrop-blur-xl sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="mb-5">
                <BrandLogo size="md" />
              </div>
              <h2
                className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                Ready to build or customize your next digital flagship?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                Browse our live catalog or message our engineering team directly on
                WhatsApp to discuss timelines and custom architecture.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-black whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-200"
              >
                <span>Start a Conversation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
