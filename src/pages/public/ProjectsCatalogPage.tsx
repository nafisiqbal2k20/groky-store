import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Layers } from 'lucide-react';
import type { Category, Project, ProjectSortOption } from '../../types';
import {
  getActiveCategories,
  getActiveProjects,
  sortProjects,
} from '../../services/firestoreService';
import { getErrorMessage } from '../../lib/utils';
import { PublicLayout } from '../../components/public/PublicLayout';
import { ProjectCard } from '../../components/public/ProjectCard';
import { ScrollableCategoryBar } from '../../components/public/ScrollableCategoryBar';
import { SeoHead } from '../../components/common/SeoHead';
import {
  Button,
  EmptyState,
  ErrorBanner,
  Input,
  Select,
  Skeleton,
} from '../../components/ui/GlassPrimitives';

const PAGE_SIZE = 9;

export function ProjectsCatalogPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [sortBy, setSortBy] = useState<ProjectSortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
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
    loadData();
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

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      if (activeCategoryIds.size > 0 && !activeCategoryIds.has(p.categoryId)) {
        return false;
      }
      if (selectedCat !== 'all' && p.categoryId !== selectedCat) {
        return false;
      }
      if (term) {
        const matchName = p.name.toLowerCase().includes(term);
        const matchShort = p.shortDescription.toLowerCase().includes(term);
        const matchDesc = p.description.toLowerCase().includes(term);
        return matchName || matchShort || matchDesc;
      }
      return true;
    });
    return sortProjects(filtered, sortBy);
  }, [projects, activeCategoryIds, selectedCat, search, sortBy]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCat, search, sortBy]);

  const paginated = filteredProjects.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProjects.length;

  return (
    <PublicLayout>
      <SeoHead
        title="Projects Catalog — GROKY"
        description="Explore GROKY's digital product catalog across web development, UI/UX design, branding, and AI solutions."
        canonicalPath="/projects"
      />

      <section className="border-b border-white/[0.08] bg-[#0a0a0a]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-medium tracking-[0.18em] text-zinc-400 uppercase">
            Digital Catalog
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            All Projects
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Filter by discipline, search capabilities, and launch any live demo or
            request a tailored build via WhatsApp.
          </p>

          {/* Search & Sort Controls */}
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects by name or description..."
                aria-label="Search projects"
                className="pl-10"
              />
            </div>

            <div className="relative md:col-span-4">
              <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ProjectSortOption)}
                aria-label="Sort projects"
                className="pl-10"
              >
                <option value="featured">Featured First</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="az">Name: A – Z</option>
                <option value="za">Name: Z – A</option>
                <option value="custom">Custom Order</option>
              </Select>
            </div>
          </div>

          {/* Scrollable Category Filter Chips */}
          {categories.length > 0 && (
            <ScrollableCategoryBar
              categories={categories}
              selectedId={selectedCat}
              onSelect={setSelectedCat}
              allLabel="All Categories"
              fadeFromClass="from-[#0a0a0a]"
              className="mt-6"
            />
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {!loading && !error && (
          <div className="mb-6 flex items-center justify-between text-xs text-zinc-400">
            <span className="font-mono-tabular">
              Showing {paginated.length} of {filteredProjects.length}{' '}
              {filteredProjects.length === 1 ? 'project' : 'projects'}
            </span>
            {(search || selectedCat !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCat('all');
                }}
                className="text-zinc-300 underline-offset-4 hover:text-white hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        )}

        {error ? (
          <ErrorBanner message={error} onRetry={loadData} />
        ) : loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <Skeleton className="aspect-[4/3] w-full" />
                <Skeleton className="mt-5 h-4 w-24" />
                <Skeleton className="mt-3 h-6 w-3/4" />
                <Skeleton className="mt-2 h-10 w-full" />
              </div>
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <EmptyState
            icon={<Layers className="h-5 w-5" />}
            title="No matching projects found"
            description="Try adjusting your search query or switching to another category filter."
            action={
              (search || selectedCat !== 'all') && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setSelectedCat('all');
                  }}
                >
                  Clear Filters
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {paginated.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  category={categoryMap.get(project.categoryId)}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-12 flex justify-center">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  Load More Projects
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </PublicLayout>
  );
}
