import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import type { Category, Project, ProjectInput } from '../../types';
import {
  createProject,
  getAllCategories,
  getProjectById,
  updateProject,
} from '../../services/firestoreService';
import { getErrorMessage } from '../../lib/utils';
import { useToast } from '../../contexts/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ProjectForm } from '../../components/admin/ProjectForm';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/ui/GlassPrimitives';

export function AdminProjectFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadForm = async () => {
    setLoading(true);
    setError(null);
    try {
      const cats = await getAllCategories();
      setCategories(cats);
      if (id) {
        const proj = await getProjectById(id);
        setProject(proj);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForm();
  }, [id]);

  const handleSubmit = async (data: ProjectInput) => {
    if (isEditing && id) {
      await updateProject(id, data);
      toast({ title: 'Project updated', variant: 'success' });
    } else {
      await createProject(data);
      toast({ title: 'Project created', variant: 'success' });
    }
    navigate('/admin/projects');
  };

  return (
    <AdminLayout
      title={isEditing ? 'Edit Project' : 'New Project'}
      subtitle={
        isEditing
          ? 'Update showcase media, features, demo URL, and SEO metadata'
          : 'Add a new project to the GROKY catalog'
      }
    >
      {error ? (
        <ErrorBanner message={error} onRetry={loadForm} />
      ) : loading ? (
        <div className="mx-auto max-w-4xl space-y-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          title="Create a category first"
          description="Every project must belong to a category. Create at least one category before adding projects."
          action={
            <Link
              to="/admin/categories/new"
              className="inline-flex h-10 items-center rounded-full bg-white px-5 text-xs font-semibold text-black"
            >
              Create First Category
            </Link>
          }
        />
      ) : isEditing && !project ? (
        <EmptyState
          title="Project not found"
          description="The requested project record does not exist."
          action={
            <Link
              to="/admin/projects"
              className="inline-flex h-10 items-center rounded-full bg-white px-5 text-xs font-semibold text-black"
            >
              Back to Projects
            </Link>
          }
        />
      ) : (
        <ProjectForm
          categories={categories}
          isEditing={isEditing}
          initialData={
            project
              ? {
                  name: project.name,
                  slug: project.slug,
                  categoryId: project.categoryId,
                  shortDescription: project.shortDescription,
                  description: project.description,
                  thumbnail: project.thumbnail,
                  images: project.images || [],
                  features: project.features || [],
                  technologies: project.technologies || [],
                  demoUrl: project.demoUrl || '',
                  isFeatured: project.isFeatured,
                  isActive: project.isActive,
                  sortOrder: project.sortOrder,
                  seoTitle: project.seoTitle || '',
                  seoDescription: project.seoDescription || '',
                }
              : undefined
          }
          onSubmit={handleSubmit}
        />
      )}
    </AdminLayout>
  );
}
