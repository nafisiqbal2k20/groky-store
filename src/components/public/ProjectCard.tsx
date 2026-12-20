import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, ArrowRight, Star, X, Check } from 'lucide-react';
import type { Category, Project } from '../../types';
import { isValidHttpUrl } from '../../lib/utils';
import { SmartImage } from '../common/SmartImage';
import { CategoryIcon } from '../common/CategoryIcon';
import { BrandLogo } from '../common/BrandLogo';
import { WhatsAppOrderActions } from './WhatsAppOrderActions';

interface ProjectCardProps {
  project: Project;
  category?: Category;
}

export function ProjectCard({ project, category }: ProjectCardProps) {
  const [orderOpen, setOrderOpen] = useState(false);
  const hasDemo = isValidHttpUrl(project.demoUrl);
  const projectDetailPath = `/projects/${project.slug}`;
  const fullProjectUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${projectDetailPath}`
      : projectDetailPath;
  const highlights = (project.features || []).slice(0, 3);

  return (
    <>
      <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-white/[0.04] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.055]">
        <Link to={projectDetailPath} className="block overflow-hidden border-b border-white/[0.08]">
          <SmartImage
            src={project.thumbnail || project.images?.[0]}
            alt={project.name}
            wrapperClassName="aspect-[4/3] w-full"
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="flex flex-1 flex-col p-6">
          {/* Unboxed Metadata Row (Zero-Pill discipline) */}
          <div className="flex items-center justify-between gap-3 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-300 truncate">
              <CategoryIcon name={category?.icon} className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <span className="truncate">{category?.name || 'Digital Project'}</span>
            </span>

            {project.isFeatured && (
              <span className="inline-flex items-center gap-1 shrink-0 font-medium text-white">
                <Star className="h-3 w-3 fill-white text-white" />
                <span>Featured</span>
              </span>
            )}
          </div>

          <Link to={projectDetailPath} className="mt-3 block">
            <h3 className="font-display text-lg font-semibold leading-snug text-white transition-colors group-hover:text-zinc-200">
              {project.name}
            </h3>
          </Link>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">
            {project.shortDescription}
          </p>

          {highlights.length > 0 && (
            <ul className="mt-4 space-y-1.5 border-t border-white/[0.08] pt-4 text-xs text-zinc-300">
              {highlights.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                  <span className="line-clamp-1">{feat}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-auto flex items-center gap-3 pt-6">
            {hasDemo ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:border-white/30 hover:bg-white/[0.08]"
              >
                <Play className="h-3.5 w-3.5" />
                <span>View Demo</span>
              </a>
            ) : (
              <Link
                to={projectDetailPath}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:border-white/30 hover:bg-white/[0.08]"
              >
                <span>View Details</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setOrderOpen(true)}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-black whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-zinc-200 cursor-pointer"
            >
              <span>Order</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </article>

      {/* WhatsApp Order Option Picker Modal */}
      {orderOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Order options for ${project.name}`}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setOrderOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111111] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-3">
                  <BrandLogo size="xs" suffix="Store" />
                </div>
                <p className="text-xs font-medium text-zinc-400">
                  {category?.name || 'Digital Project'}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-white">
                  {project.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOrderOpen(false)}
                aria-label="Close order modal"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Choose how you would like to work with GROKY via WhatsApp. Our team
              responds with scope, timeline, and custom pricing.
            </p>

            <div className="mt-6">
              <WhatsAppOrderActions
                projectName={project.name}
                categoryName={category?.name || 'Digital Solution'}
                projectUrl={fullProjectUrl}
                onActionTriggered={() => setOrderOpen(false)}
              />
            </div>

            <div className="mt-5 border-t border-white/10 pt-4 text-center">
              <Link
                to={projectDetailPath}
                onClick={() => setOrderOpen(false)}
                className="text-xs font-medium text-zinc-400 underline-offset-4 hover:text-white hover:underline"
              >
                Inspect full project details &amp; gallery
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
