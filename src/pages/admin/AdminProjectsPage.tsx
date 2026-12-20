import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Copy,
  Pencil,
  Trash2,
  Star,
  ExternalLink,
  FolderKanban,
} from 'lucide-react';
import type { Category, Project } from '../../types';
import {
  deleteProject,
  duplicateProject,
  getAllCategories,
  getAllProjects,
  toggleProjectField,
} from '../../services/firestoreService';
import { getErrorMessage, isValidHttpUrl } from '../../lib/utils';
import { useToast } from '../../contexts/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { SmartImage } from '../../components/common/SmartImage';
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Input,
  Select,
  Skeleton,
} from '../../components/ui/GlassPrimitives';

export function AdminProjectsPage() {
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft' | 'featured'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [projs, cats] = await Promise.all([
        getAllProjects(),
        getAllCategories(),
      ]);
      setProjects(projs);
      setCategories(cats);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
      if (statusFilter === 'active' && !p.isActive) return false;
      if (statusFilter === 'draft' && p.isActive) return false;
      if (statusFilter === 'featured' && !p.isFeatured) return false;
      if (term) {
        return (
          p.name.toLowerCase().includes(term) ||
          p.slug.toLowerCase().includes(term) ||
          p.shortDescription.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [projects, categoryFilter, statusFilter, search]);

  const handleToggle = async (
    proj: Project,
    field: 'isActive' | 'isFeatured'
  ) => {
    const nextVal = !proj[field];
    try {
      await toggleProjectField(proj.id, field, nextVal);
      setProjects((prev) =>
        prev.map((item) =>
          item.id === proj.id ? { ...item, [field]: nextVal } : item
        )
      );
      toast({
        title:
          field === 'isActive'
            ? nextVal
              ? 'Project published'
              : 'Project moved to draft'
            : nextVal
            ? 'Marked as featured'
            : 'Removed from featured',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Update failed',
        description: getErrorMessage(err),
        variant: 'error',
      });
    }
  };

  const handleDuplicate = async (proj: Project) => {
    try {
      await duplicateProject(proj);
      toast({ title: 'Project duplicated as draft', variant: 'success' });
      await loadAll();
    } catch (err) {
      toast({
        title: 'Duplication failed',
        description: getErrorMessage(err),
        variant: 'error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProject(deleteTarget.id);
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast({ title: 'Project deleted', variant: 'success' });
      setDeleteTarget(null);
    } catch (err) {
      toast({
        title: 'Delete failed',
        description: getErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Projects"
      subtitle="Create, edit, duplicate, feature, and publish catalog projects"
      actions={
        <Link
          to="/admin/projects/new"
          className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-black hover:bg-zinc-200"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Project</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Search & Filters */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-3">
            <Select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'active' | 'draft' | 'featured')
              }
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="draft">Drafts Only</option>
              <option value="featured">Featured Only</option>
            </Select>
          </div>
        </div>

        {error ? (
          <ErrorBanner message={error} onRetry={loadAll} />
        ) : loading ? (
          <Skeleton className="h-96 rounded-2xl" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="h-5 w-5" />}
            title="No matching projects"
            description="Adjust your search/filters or add a new project to the GROKY catalog."
            action={
              <Link
                to="/admin/projects/new"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-black"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create Project</span>
              </Link>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/[0.12] bg-white/[0.04]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/[0.08] text-xs text-zinc-400">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Project</th>
                    <th className="px-5 py-3.5 font-medium">Category</th>
                    <th className="px-5 py-3.5 font-medium">Order</th>
                    <th className="px-5 py-3.5 font-medium">Featured</th>
                    <th className="px-5 py-3.5 font-medium">Status</th>
                    <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filtered.map((proj) => (
                    <tr key={proj.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <SmartImage
                            src={proj.thumbnail}
                            alt={proj.name}
                            wrapperClassName="h-11 w-16 shrink-0 rounded-lg border border-white/10"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-medium text-white">{proj.name}</p>
                            <p className="truncate font-mono-tabular text-xs text-zinc-500">
                              /{proj.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-xs text-zinc-300">
                        {categoryMap.get(proj.categoryId) || 'Unassigned'}
                      </td>

                      <td className="px-5 py-4 font-mono-tabular text-xs text-zinc-400">
                        {proj.sortOrder}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggle(proj, 'isFeatured')}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                            proj.isFeatured
                              ? 'border-white/30 bg-white text-black font-medium'
                              : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                          }`}
                        >
                          <Star
                            className={`h-3 w-3 ${proj.isFeatured ? 'fill-black' : ''}`}
                          />
                          <span>{proj.isFeatured ? 'Featured' : 'Standard'}</span>
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggle(proj, 'isActive')}
                          className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                            proj.isActive
                              ? 'border-white/25 bg-white/10 text-white font-medium'
                              : 'border-white/10 bg-transparent text-zinc-500 hover:text-zinc-300'
                          }`}
                        >
                          {proj.isActive ? 'Active' : 'Draft'}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {isValidHttpUrl(proj.demoUrl) && (
                            <a
                              href={proj.demoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open external demo"
                              className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-zinc-400 hover:text-white"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDuplicate(proj)}
                            title="Duplicate project"
                            className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <Link
                            to={`/admin/projects/edit/${proj.id}`}
                            title="Edit project"
                            className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-zinc-300 hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(proj)}
                            title="Delete project"
                            className="rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Project"
        destructive={true}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}
