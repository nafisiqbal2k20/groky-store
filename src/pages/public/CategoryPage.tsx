import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Layers, Search } from 'lucide-react';
import type { Category, Project, ProjectSortOption } from '../../types';
import {
  getActiveProjects,
  getCategoryBySlug,
  sortProjects,
} from '../../services/firestoreService';
import { getErrorMessage } from '../../lib/utils';
import { PublicLayout } from '../../components/public/PublicLayout';
import { ProjectCard } from '../../components/public/ProjectCard';
import { CategoryIcon } from '../../components/common/CategoryIcon';
import { SeoHead } from '../../components/common/SeoHead';
import {
  EmptyState,
  ErrorBanner,
  Input,
  Select,
  Skeleton,
} from '../../components/ui/GlassPrimitives';

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<ProjectSortOption>('featured');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCategory = async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const [cat, allActive] = await Promise.all([
        getCategoryBySlug(slug),
        getActiveProjects(),
      ]);
      setCategory(cat);
      if (cat) {
        setProjects(allActive.filter((p) => p.categoryId === cat.id));
      } else {
        setProjects([]);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategory();
  }, [slug]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = term
      ? projects.filter(
          (p) =>
            p.name.toLowerCase().includes(term) ||
            p.shortDescription.toLowerCase().includes(term)
        )
      : projects;
    return sortProjects(list, sortBy);
  }, [projects, search, sortBy]);

  return (
    <PublicLayout>
      {category && (
        <SeoHead
          title={`${category.name} Projects — GROKY`}
          description={category.description || `Explore ${category.name} solutions by GROKY.`}
          canonicalPath={`/category/${category.slug}`}
          ogImage={category.coverImage}
        />
      )}

      <div className="border-b border-white/[0.08] bg-[#0a0a0a]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Projects</span>
          </Link>

          {loading ? (
            <div className="mt-6 space-y-3">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-5 w-96" />
            </div>
          ) : category ? (
            <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="inline-flex items-center gap-2.5 text-xs font-medium text-zinc-300">
                  <CategoryIcon name={category.icon} className="h-4 w-4" />
                  <span>Category Collection</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{projects.length} Active</span>
                </div>
                <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  {category.name}
                </h1>
                {category.description && (
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                    {category.description}
                  </p>
                )}
              </div>
            </div>
          ) : null}

          {category && (
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="relative md:col-span-8">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search within ${category.name}...`}
                  className="pl-10"
                />
              </div>
              <div className="md:col-span-4">
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as ProjectSortOption)}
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
          )}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {error ? (
          <ErrorBanner message={error} onRetry={loadCategory} />
        ) : loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        ) : !category ? (
          <EmptyState
            icon={<Layers className="h-5 w-5" />}
            title="Category not found"
            description="This category does not exist or is currently inactive."
            action={
              <Link
                to="/projects"
                className="inline-flex h-10 items-center rounded-full bg-white px-5 text-xs font-semibold text-black"
              >
                Explore All Projects
              </Link>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Layers className="h-5 w-5" />}
            title={`No active projects in ${category.name}`}
            description="Check back soon or explore other disciplines across our catalog."
            action={
              <Link
                to="/projects"
                className="inline-flex h-10 items-center rounded-full border border-white/15 bg-white/[0.04] px-5 text-xs font-medium text-white"
              >
                View Full Catalog
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((proj) => (
              <ProjectCard key={proj.id} project={proj} category={category} />
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
