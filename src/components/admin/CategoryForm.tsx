import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft } from 'lucide-react';
import { FIELD_LIMITS, type CategoryInput } from '../../types';
import { slugify, isValidImageSrc, cn } from '../../lib/utils';
import {
  CATEGORY_ICON_OPTIONS,
  CategoryIcon,
} from '../common/CategoryIcon';
import { SmartImage } from '../common/SmartImage';
import {
  Button,
  Input,
  Switch,
  Textarea,
} from '../ui/GlassPrimitives';

interface CategoryFormProps {
  initialData?: CategoryInput;
  isEditing?: boolean;
  onSubmit: (data: CategoryInput) => Promise<void>;
}

const DEFAULT_VALUES: CategoryInput = {
  name: '',
  slug: '',
  description: '',
  icon: 'Code2',
  coverImage: '',
  sortOrder: 1,
  isActive: true,
};

export function CategoryForm({
  initialData,
  isEditing = false,
  onSubmit,
}: CategoryFormProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState<CategoryInput>(initialData || DEFAULT_VALUES);
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleNameChange = (name: string) => {
    setForm((prev) => ({
      ...prev,
      name,
      slug: slugTouched ? prev.slug : slugify(name),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const cleanSlug = slugify(form.slug || form.name);
    if (form.name.trim().length < 2) {
      setValidationError('Category name must be at least 2 characters.');
      return;
    }
    if (!FIELD_LIMITS.SLUG_REGEX.test(cleanSlug)) {
      setValidationError('Slug must contain only lowercase letters, numbers, and hyphens.');
      return;
    }
    if (form.coverImage.trim() && !isValidImageSrc(form.coverImage)) {
      setValidationError('Cover Image URL must be a valid http(s) URL or local studio asset path.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        slug: cleanSlug,
      });
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-8">
      {validationError && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {validationError}
        </div>
      )}

      <div className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 space-y-5">
        <h2 className="font-display text-base font-semibold text-white">
          Category Details
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Category Name *
            </label>
            <Input
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              maxLength={FIELD_LIMITS.CATEGORY_NAME_MAX}
              placeholder="Web Development"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Slug *
            </label>
            <Input
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((prev) => ({ ...prev, slug: e.target.value }));
              }}
              maxLength={FIELD_LIMITS.CATEGORY_SLUG_MAX}
              placeholder="web-development"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-300">
            Description
          </label>
          <Textarea
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            maxLength={FIELD_LIMITS.CATEGORY_DESC_MAX}
            placeholder="High-performance web applications, bespoke marketing platforms..."
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-300">
            Icon
          </label>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {CATEGORY_ICON_OPTIONS.map((opt) => (
              <button
                key={opt.name}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, icon: opt.name }))}
                className={cn(
                  'flex flex-col items-center justify-center gap-1.5 rounded-xl border py-3 text-xs transition-all cursor-pointer',
                  form.icon === opt.name
                    ? 'border-white bg-white text-black font-medium'
                    : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                )}
              >
                <CategoryIcon name={opt.name} className="h-4 w-4" />
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Cover Image URL
            </label>
            <Input
              value={form.coverImage}
              onChange={(e) => setForm((prev) => ({ ...prev, coverImage: e.target.value }))}
              maxLength={FIELD_LIMITS.URL_MAX}
              placeholder="https://... or /src/assets/images/..."
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Sort Order
            </label>
            <Input
              type="number"
              value={form.sortOrder}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) || 0 }))
              }
            />
          </div>
        </div>

        {form.coverImage.trim() && (
          <div>
            <p className="mb-2 text-xs text-zinc-400">Cover Preview</p>
            <SmartImage
              src={form.coverImage}
              alt={form.name || 'Category cover'}
              wrapperClassName="aspect-[16/9] max-w-xs rounded-xl border border-white/12"
            />
          </div>
        )}

        <Switch
          checked={form.isActive}
          onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
          label="Active Status"
          description="Only active categories and their projects appear on the public website."
        />
      </div>

      <div className="flex items-center justify-between gap-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate('/admin/categories')}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Button>

        <Button type="submit" variant="primary" disabled={submitting}>
          <Save className="h-4 w-4" />
          <span>{submitting ? 'Saving...' : isEditing ? 'Update Category' : 'Create Category'}</span>
        </Button>
      </div>
    </form>
  );
}
