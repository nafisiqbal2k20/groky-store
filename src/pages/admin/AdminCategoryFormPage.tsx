import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import type { Category, CategoryInput } from '../../types';
import {
  createCategory,
  getCategoryById,
  updateCategory,
} from '../../services/firestoreService';
import { getErrorMessage } from '../../lib/utils';
import { useToast } from '../../contexts/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { CategoryForm } from '../../components/admin/CategoryForm';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/ui/GlassPrimitives';

export function AdminCategoryFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState<string | null>(null);

  const loadCat = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const cat = await getCategoryById(id);
      setCategory(cat);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEditing) loadCat();
  }, [id, isEditing]);

  const handleSubmit = async (data: CategoryInput) => {
    if (isEditing && id) {
      await updateCategory(id, data);
      toast({ title: 'Category updated', variant: 'success' });
    } else {
      await createCategory(data);
      toast({ title: 'Category created', variant: 'success' });
    }
    navigate('/admin/categories');
  };

  return (
    <AdminLayout
      title={isEditing ? 'Edit Category' : 'New Category'}
      subtitle="Configure discipline metadata, icon, sort order, and visibility"
    >
      {error ? (
        <ErrorBanner message={error} onRetry={loadCat} />
      ) : loading ? (
        <div className="mx-auto max-w-3xl">
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : isEditing && !category ? (
        <EmptyState
          title="Category not found"
          description="The requested category does not exist."
          action={
            <Link
              to="/admin/categories"
              className="inline-flex h-10 items-center rounded-full bg-white px-5 text-xs font-semibold text-black"
            >
              Back to Categories
            </Link>
          }
        />
      ) : (
        <CategoryForm
          isEditing={isEditing}
          initialData={
            category
              ? {
                  name: category.name,
                  slug: category.slug,
                  description: category.description,
                  icon: category.icon,
                  coverImage: category.coverImage,
                  sortOrder: category.sortOrder,
                  isActive: category.isActive,
                }
              : undefined
          }
          onSubmit={handleSubmit}
        />
      )}
    </AdminLayout>
  );
}
