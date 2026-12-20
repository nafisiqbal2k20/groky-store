import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Sparkles, ArrowRight, Pencil } from 'lucide-react';
import type { Category, DashboardStats, Project } from '../../types';
import {
  getDashboardStats,
  seedStarterCatalog,
} from '../../services/firestoreService';
import { formatShortDate, getErrorMessage } from '../../lib/utils';
import { useToast } from '../../contexts/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { SmartImage } from '../../components/common/SmartImage';
import {
  Button,
  EmptyState,
  ErrorBanner,
  Skeleton,
} from '../../components/ui/GlassPrimitives';

export function AdminDashboardPage() {
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDashboardStats();
      setStats(data.stats);
      setRecentProjects(data.recentProjects);
      setCategories(data.categories);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleSeedStarter = async () => {
    setSeeding(true);
    try {
      const result = await seedStarterCatalog();
      toast({
        title: 'Starter catalog initialized',
        description: `Created ${result.categories} categories and ${result.projects} projects.`,
        variant: 'success',
      });
      await loadDashboard();
    } catch (err) {
      toast({
        title: 'Initialization failed',
        description: getErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setSeeding(false);
    }
  };

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const statCards = stats
    ? [
        { label: 'Total Projects', value: stats.totalProjects },
        { label: 'Active Projects', value: stats.activeProjects },
        { label: 'Draft Projects', value: stats.draftProjects },
        { label: 'Total Categories', value: stats.totalCategories },
        { label: 'Featured Projects', value: stats.featuredProjects },
      ]
    : [];

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Live overview of your GROKY catalog and active store metrics"
      actions={
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSeedStarter}
            disabled={seeding}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{seeding ? 'Syncing Demos...' : 'Load 5 Niche Demos'}</span>
          </Button>
          <Link
            to="/admin/projects/new"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-black hover:bg-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Project</span>
          </Link>
        </div>
      }
    >
      {error ? (
        <ErrorBanner message={error} onRetry={loadDashboard} />
      ) : loading ? (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {statCards.map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-5"
              >
                <p className="text-xs font-medium text-zinc-400">{card.label}</p>
                <p className="mt-3 font-mono-tabular text-3xl font-bold text-white">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Starter Catalog Banner when database is completely empty */}
          {stats && stats.totalProjects === 0 && stats.totalCategories === 0 && (
            <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-white/20 bg-white/[0.05] p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Your Firestore catalog is currently empty
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Load all 5 niche categories (E-Commerce, School, Election Candidate,
                  Hospital, Restaurant Menu) and 5 interactive live demo projects in one click.
                </p>
              </div>
              <Button
                variant="primary"
                size="md"
                onClick={handleSeedStarter}
                disabled={seeding}
              >
                <Sparkles className="h-4 w-4" />
                <span>{seeding ? 'Loading...' : 'Load 5 Niche Demos'}</span>
              </Button>
            </div>
          )}

          {/* Recent Projects Table */}
          <div className="rounded-2xl border border-white/[0.12] bg-white/[0.04] overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <h2 className="font-display text-base font-semibold text-white">
                Recently Updated Projects
              </h2>
              <Link
                to="/admin/projects"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white"
              >
                <span>Manage all</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentProjects.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No projects yet"
                  description="Create your first showcase project or initialize the starter catalog above."
                  action={
                    <Link
                      to="/admin/projects/new"
                      className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-black"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add First Project</span>
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-xs text-zinc-400">
                    <tr>
                      <th className="px-6 py-3 font-medium">Project</th>
                      <th className="px-6 py-3 font-medium">Category</th>
                      <th className="px-6 py-3 font-medium">Status</th>
                      <th className="px-6 py-3 font-medium">Updated</th>
                      <th className="px-6 py-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {recentProjects.map((proj) => (
                      <tr key={proj.id} className="hover:bg-white/[0.02]">
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <SmartImage
                              src={proj.thumbnail}
                              alt={proj.name}
                              wrapperClassName="h-10 w-14 shrink-0 rounded-lg border border-white/10"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-white">{proj.name}</p>
                              <p className="truncate font-mono-tabular text-xs text-zinc-500">
                                /{proj.slug}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 text-xs text-zinc-300">
                          {categoryMap.get(proj.categoryId) || 'Uncategorized'}
                        </td>
                        <td className="px-6 py-3.5 text-xs">
                          <span className="text-zinc-200">
                            {proj.isActive ? 'Active' : 'Draft'}
                          </span>
                          {proj.isFeatured && (
                            <span className="text-zinc-400"> · Featured</span>
                          )}
                        </td>
                        <td className="px-6 py-3.5 font-mono-tabular text-xs text-zinc-400">
                          {formatShortDate(proj.updatedAt || proj.createdAt)}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            to={`/admin/projects/edit/${proj.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs text-white hover:bg-white/10"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
