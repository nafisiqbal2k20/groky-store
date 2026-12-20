import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Play,
  Star,
  Cpu,
  Layers,
} from 'lucide-react';
import type { Category, Project } from '../../types';
import {
  getActiveCategories,
  getProjectBySlug,
  getRelatedProjects,
} from '../../services/firestoreService';
import { getErrorMessage, isValidHttpUrl } from '../../lib/utils';
import { PublicLayout } from '../../components/public/PublicLayout';
import { ImageCarousel } from '../../components/public/ImageCarousel';
import { WhatsAppOrderActions } from '../../components/public/WhatsAppOrderActions';
import { ProjectCard } from '../../components/public/ProjectCard';
import { SeoHead } from '../../components/common/SeoHead';
import { CategoryIcon } from '../../components/common/CategoryIcon';
import { GROKY_LOGO_SRC } from '../../components/common/BrandLogo';
import {
  EmptyState,
  ErrorBanner,
  Skeleton,
} from '../../components/ui/GlassPrimitives';

export function ProjectDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [related, setRelated] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetails = async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const [proj, cats] = await Promise.all([
        getProjectBySlug(slug),
        getActiveCategories(),
      ]);
      setCategories(cats);
      setProject(proj);

      if (proj) {
        const rel = await getRelatedProjects(proj.categoryId, proj.id, 3);
        setRelated(rel);
      } else {
        setRelated([]);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const category = project ? categoryMap.get(project.categoryId) : undefined;
  const galleryImages = project
    ? Array.from(
        new Set([project.thumbnail, ...(project.images || [])].filter(Boolean))
      )
    : [];

  const hasDemo = project ? isValidHttpUrl(project.demoUrl) : false;
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <PublicLayout>
      {project && (
        <SeoHead
          title={project.seoTitle || `${project.name} — GROKY`}
          description={project.seoDescription || project.shortDescription}
          canonicalPath={`/projects/${project.slug}`}
          ogImage={project.thumbnail || project.images?.[0]}
          structuredData={{
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: project.name,
            description: project.shortDescription,
            creator: {
              '@type': 'Organization',
              name: 'GROKY',
              logo: GROKY_LOGO_SRC,
            },
          }}
        />
      )}

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to All Projects</span>
        </Link>

        {error ? (
          <div className="mt-8">
            <ErrorBanner message={error} onRetry={loadDetails} />
          </div>
        ) : loading ? (
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
            </div>
            <div className="space-y-4 lg:col-span-5">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full rounded-full" />
              <Skeleton className="h-12 w-full rounded-full" />
            </div>
          </div>
        ) : !project ? (
          <div className="mt-12">
            <EmptyState
              icon={<Layers className="h-5 w-5" />}
              title="Project not found"
              description="This project may have been moved to draft or removed from the public catalog."
              action={
                <Link
                  to="/projects"
                  className="inline-flex h-10 items-center rounded-full bg-white px-5 text-xs font-semibold text-black"
                >
                  Browse All Projects
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Gallery & Deep Details */}
              <div className="space-y-10 lg:col-span-7">
                <ImageCarousel images={galleryImages} title={project.name} />

                <div className="rounded-2xl border border-white/[0.1] bg-white/[0.03] p-6 sm:p-8">
                  <h2 className="font-display text-xl font-semibold text-white">
                    Project Overview
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {project.description}
                  </p>
                </div>

                {project.features && project.features.length > 0 && (
                  <div className="rounded-2xl border border-white/[0.1] bg-white/[0.03] p-6 sm:p-8">
                    <h2 className="font-display text-xl font-semibold text-white">
                      Key Features &amp; Deliverables
                    </h2>
                    <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {project.features.map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5 text-sm text-zinc-200"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {project.technologies && project.technologies.length > 0 && (
                  <div className="rounded-2xl border border-white/[0.1] bg-white/[0.03] p-6 sm:p-8">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-zinc-400" />
                      <h2 className="font-display text-xl font-semibold text-white">
                        Technologies Used
                      </h2>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      {project.technologies.map((tech, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2 font-mono-tabular text-xs text-zinc-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Conversion Panel */}
              <aside className="lg:col-span-5">
                <div className="sticky top-24 rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 backdrop-blur-xl sm:p-8">
                  <div className="flex items-center justify-between gap-3 text-xs text-zinc-400">
                    {category ? (
                      <Link
                        to={`/category/${category.slug}`}
                        className="inline-flex items-center gap-1.5 font-medium text-zinc-300 hover:text-white"
                      >
                        <CategoryIcon name={category.icon} className="h-3.5 w-3.5" />
                        <span>{category.name}</span>
                      </Link>
                    ) : (
                      <span>Digital Solution</span>
                    )}

                    {project.isFeatured && (
                      <span className="inline-flex items-center gap-1 font-medium text-white">
                        <Star className="h-3 w-3 fill-white" />
                        <span>Featured</span>
                      </span>
                    )}
                  </div>

                  <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {project.name}
                  </h1>

                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                    {project.shortDescription}
                  </p>

                  {hasDemo && (
                    <div className="mt-6">
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-6 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/[0.12]"
                      >
                        <Play className="h-4 w-4" />
                        <span>Launch External Live Demo</span>
                      </a>
                    </div>
                  )}

                  <div className="mt-6 border-t border-white/[0.1] pt-6">
                    <p className="mb-4 text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Order via WhatsApp
                    </p>
                    <WhatsAppOrderActions
                      projectName={project.name}
                      categoryName={category?.name || 'Digital Solution'}
                      projectUrl={currentUrl}
                    />
                  </div>

                  <p className="mt-5 text-xs leading-relaxed text-zinc-500">
                    Selecting an option opens WhatsApp with a pre-filled project
                    reference so our team can quote scope, timeline, and custom
                    modifications.
                  </p>
                </div>
              </aside>
            </div>

            {/* Related Projects */}
            {related.length > 0 && (
              <section className="mt-20 border-t border-white/[0.08] pt-14">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                    Related Projects
                  </h2>
                  <Link
                    to="/projects"
                    className="text-sm font-medium text-zinc-400 hover:text-white"
                  >
                    View all
                  </Link>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {related.map((rel) => (
                    <ProjectCard
                      key={rel.id}
                      project={rel}
                      category={categoryMap.get(rel.categoryId)}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}
