import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, ArrowUp, ArrowDown, Tags } from 'lucide-react';
import type { Category, Project } from '../../types';
import {
  deleteCategory,
  getAllCategories,
  getAllProjects,
  updateCategory,
} from '../../services/firestoreService';
import { getErrorMessage } from '../../lib/utils';
import { useToast } from '../../contexts/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { CategoryIcon } from '../../components/common/CategoryIcon';
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Input,
  Skeleton,
} from '../../components/ui/GlassPrimitives';

export function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, projs] = await Promise.all([
        getAllCategories(),
        getAllProjects(),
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

  const projectCountMap = useMemo(() => {
    const map = new Map<string, number>();
    projects.forEach((p) => {
      map.set(p.categoryId, (map.get(p.categoryId) || 0) + 1);
    });
    return map;
  }, [projects]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term
      ? categories.filter(
          (c) =>
            c.name.toLowerCase().includes(term) ||
            c.slug.toLowerCase().includes(term)
        )
      : categories;
  }, [categories, search]);

  const handleToggleActive = async (cat: Category) => {
    try {
      await updateCategory(cat.id, {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        coverImage: cat.coverImage,
        sortOrder: cat.sortOrder,
        isActive: !cat.isActive,
      });
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, isActive: !cat.isActive } : c))
      );
      toast({
        title: !cat.isActive ? 'Category activated' : 'Category deactivated',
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

  const handleAdjustOrder = async (cat: Category, delta: number) => {
    const nextOrder = cat.sortOrder + delta;
    try {
      await updateCategory(cat.id, {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        coverImage: cat.coverImage,
        sortOrder: nextOrder,
        isActive: cat.isActive,
      });
      setCategories((prev) =>
        prev
          .map((c) => (c.id === cat.id ? { ...c, sortOrder: nextOrder } : c))
          .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      );
    } catch (err) {
      toast({
        title: 'Unable to reorder',
        description: getErrorMessage(err),
        variant: 'error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCategory(deleteTarget.id);
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      toast({ title: 'Category deleted', variant: 'success' });
      setDeleteTarget(null);
    } catch (err) {
      toast({
        title: 'Cannot delete category',
        description: getErrorMessage(err),
        variant: 'error',
      });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Categories"
      subtitle="Organize project disciplines, display order, and active visibility"
      actions={
        <Link
          to="/admin/categories/new"
          className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-black hover:bg-zinc-200"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Category</span>
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="pl-10"
          />
        </div>

        {error ? (
          <ErrorBanner message={error} onRetry={loadData} />
        ) : loading ? (
          <Skeleton className="h-72 rounded-2xl" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Tags className="h-5 w-5" />}
            title="No categories found"
            description="Create categories to organize your GROKY project catalog."
            action={
              <Link
                to="/admin/categories/new"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-black"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create Category</span>
              </Link>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/[0.12] bg-white/[0.04]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/[0.08] text-xs text-zinc-400">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Category</th>
                    <th className="px-5 py-3.5 font-medium">Projects</th>
                    <th className="px-5 py-3.5 font-medium">Sort Order</th>
                    <th className="px-5 py-3.5 font-medium">Status</th>
                    <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filtered.map((cat) => {
                    const count = projectCountMap.get(cat.id) || 0;
                    return (
                      <tr key={cat.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-white">
                              <CategoryIcon name={cat.icon} className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="font-medium text-white">{cat.name}</p>
                              <p className="font-mono-tabular text-xs text-zinc-500">
                                /{cat.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-mono-tabular text-xs text-zinc-300">
                          {count}
                        </td>

                        <td className="px-5 py-4">
                          <div className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-zinc-300">
                            <button
                              type="button"
                              onClick={() => handleAdjustOrder(cat, -1)}
                              aria-label="Decrease sort order"
                              className="rounded border border-white/10 p-1 hover:bg-white/10 cursor-pointer"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center">{cat.sortOrder}</span>
                            <button
                              type="button"
                              onClick={() => handleAdjustOrder(cat, 1)}
                              aria-label="Increase sort order"
                              className="rounded border border-white/10 p-1 hover:bg-white/10 cursor-pointer"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(cat)}
                            className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                              cat.isActive
                                ? 'border-white/25 bg-white/10 text-white font-medium'
                                : 'border-white/10 bg-transparent text-zinc-500 hover:text-zinc-300'
                            }`}
                          >
                            {cat.isActive ? 'Active' : 'Inactive'}
                          </button>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/admin/categories/edit/${cat.id}`}
                              className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-zinc-300 hover:text-white"
                              title="Edit category"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(cat)}
                              className="rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20 cursor-pointer"
                              title="Delete category"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={
          deleteTarget && (projectCountMap.get(deleteTarget.id) || 0) > 0
            ? `"${deleteTarget.name}" still contains ${projectCountMap.get(deleteTarget.id)} project(s). Reassign or delete those projects first before deleting this category.`
            : `Are you sure you want to delete "${deleteTarget?.name}"?`
        }
        confirmLabel="Delete Category"
        destructive={true}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}
