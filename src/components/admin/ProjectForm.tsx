import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Save,
  ArrowLeft,
  Plus,
  Trash2,
  GripVertical,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { FIELD_LIMITS, type Category, type ProjectInput } from '../../types';
import {
  slugify,
  isValidHttpUrl,
  isValidImageSrc,
} from '../../lib/utils';
import { SmartImage } from '../common/SmartImage';
import {
  Button,
  Input,
  Select,
  Switch,
  Textarea,
} from '../ui/GlassPrimitives';

interface ProjectFormProps {
  categories: Category[];
  initialData?: ProjectInput;
  isEditing?: boolean;
  onSubmit: (data: ProjectInput) => Promise<void>;
}

const DEFAULT_VALUES: ProjectInput = {
  name: '',
  slug: '',
  categoryId: '',
  shortDescription: '',
  description: '',
  thumbnail: '',
  images: [],
  features: [],
  technologies: [],
  demoUrl: '',
  isFeatured: false,
  isActive: true,
  sortOrder: 1,
  seoTitle: '',
  seoDescription: '',
};

const STUDIO_ASSETS = [
  { label: 'E-Commerce', path: '/src/assets/images/demo_ecommerce_showcase_1797600932449.jpg' },
  { label: 'School Portal', path: '/src/assets/images/demo_school_showcase_1797600934527.jpg' },
  { label: 'Election Hub', path: '/src/assets/images/demo_election_showcase_1797600934439.jpg' },
  { label: 'Hospital UI', path: '/src/assets/images/demo_hospital_showcase_1797600935747.jpg' },
  { label: 'Restaurant Menu', path: '/src/assets/images/demo_restaurant_showcase_1797600935613.jpg' },
  { label: 'Glass Hero', path: '/src/assets/images/hero_glass_sculpture_1797600118160.jpg' },
];

export function ProjectForm({
  categories,
  initialData,
  isEditing = false,
  onSubmit,
}: ProjectFormProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState<ProjectInput>(() => ({
    ...(initialData || DEFAULT_VALUES),
    categoryId: initialData?.categoryId || categories[0]?.id || '',
  }));
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newFeature, setNewFeature] = useState('');
  const [newTech, setNewTech] = useState('');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleNameChange = (name: string) => {
    setForm((prev) => ({
      ...prev,
      name,
      slug: slugTouched ? prev.slug : slugify(name),
    }));
  };

  const handleAddImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    if (!isValidImageSrc(trimmed)) {
      setValidationError('Carousel image URL must start with http://, https://, or /src/assets/.');
      return;
    }
    if (form.images.length >= FIELD_LIMITS.IMAGES_MAX_COUNT) {
      setValidationError(`Maximum ${FIELD_LIMITS.IMAGES_MAX_COUNT} gallery images allowed.`);
      return;
    }
    setValidationError(null);
    setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setNewImageUrl('');
  };

  const handleRemoveImage = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= form.images.length || from === to) return;
    setForm((prev) => {
      const updated = [...prev.images];
      const [moved] = updated.splice(from, 1);
      updated.splice(to, 0, moved);
      return { ...prev, images: updated };
    });
  };

  const handleAddFeature = () => {
    const trimmed = newFeature.trim();
    if (!trimmed) return;
    if (form.features.length >= FIELD_LIMITS.FEATURES_MAX_COUNT) return;
    setForm((prev) => ({ ...prev, features: [...prev.features, trimmed] }));
    setNewFeature('');
  };

  const handleAddTech = () => {
    const trimmed = newTech.trim();
    if (!trimmed) return;
    if (form.technologies.length >= FIELD_LIMITS.TECH_MAX_COUNT) return;
    setForm((prev) => ({ ...prev, technologies: [...prev.technologies, trimmed] }));
    setNewTech('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const cleanSlug = slugify(form.slug || form.name);
    if (form.name.trim().length < 2) {
      setValidationError('Project name must be at least 2 characters.');
      return;
    }
    if (!FIELD_LIMITS.SLUG_REGEX.test(cleanSlug)) {
      setValidationError('Slug must use lowercase letters, numbers, and hyphens only.');
      return;
    }
    if (!form.categoryId) {
      setValidationError('Please select a category. Create a category first if none exist.');
      return;
    }
    if (form.shortDescription.trim().length < 4) {
      setValidationError('Short description must be at least 4 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      setValidationError('Full description must be at least 10 characters.');
      return;
    }
    if (form.thumbnail.trim() && !isValidImageSrc(form.thumbnail)) {
      setValidationError('Thumbnail URL must be a valid http(s) URL or local studio asset.');
      return;
    }
    if (form.demoUrl.trim() && !isValidHttpUrl(form.demoUrl)) {
      setValidationError('External Demo URL must be a valid URL starting with http:// or https://');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        slug: cleanSlug,
      });
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-8">
      {validationError && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {validationError}
        </div>
      )}

      {/* 1. Basic Information */}
      <section className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 space-y-5">
        <h2 className="font-display text-base font-semibold text-white">
          Basic Information
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Project Name *
            </label>
            <Input
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              maxLength={FIELD_LIMITS.PROJECT_NAME_MAX}
              placeholder="Nova Revenue Analytics UI"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              URL Slug *
            </label>
            <Input
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((prev) => ({ ...prev, slug: e.target.value }));
              }}
              maxLength={FIELD_LIMITS.PROJECT_SLUG_MAX}
              placeholder="nova-revenue-analytics-ui"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-300">
            Category *
          </label>
          <Select
            value={form.categoryId}
            onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
            required
          >
            <option value="">Select a category...</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} {!cat.isActive ? '(Inactive)' : ''}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-300">
              Short Description *
            </label>
            <span className="font-mono-tabular text-[11px] text-zinc-500">
              {form.shortDescription.length}/{FIELD_LIMITS.PROJECT_SHORT_DESC_MAX}
            </span>
          </div>
          <Textarea
            value={form.shortDescription}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
            }
            maxLength={FIELD_LIMITS.PROJECT_SHORT_DESC_MAX}
            placeholder="Concise summary displayed on catalog cards..."
            className="min-h-[84px]"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-300">
            Full Description *
          </label>
          <Textarea
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            maxLength={FIELD_LIMITS.PROJECT_DESC_MAX}
            placeholder="Detailed architectural overview, goals, and outcomes..."
            className="min-h-[150px]"
            required
          />
        </div>
      </section>

      {/* 2. Media Manager */}
      <section className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-white">
            Media &amp; Carousel Gallery
          </h2>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-zinc-400 mr-1">Store Assets:</span>
            {STUDIO_ASSETS.map((asset) => (
              <button
                key={asset.path}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, thumbnail: asset.path }))}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-white/25 hover:text-white cursor-pointer"
              >
                {asset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
          <div className="sm:col-span-8">
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Thumbnail Image URL
            </label>
            <Input
              value={form.thumbnail}
              onChange={(e) => setForm((prev) => ({ ...prev, thumbnail: e.target.value }))}
              maxLength={FIELD_LIMITS.URL_MAX}
              placeholder="https://... or /src/assets/images/..."
            />
          </div>
          <div className="sm:col-span-4">
            <p className="mb-2 text-xs text-zinc-400">Thumbnail Preview</p>
            <SmartImage
              src={form.thumbnail}
              alt={form.name || 'Thumbnail preview'}
              wrapperClassName="aspect-[4/3] w-full rounded-xl border border-white/12"
            />
          </div>
        </div>

        <div className="border-t border-white/[0.08] pt-5">
          <label className="mb-2 block text-xs font-medium text-zinc-300">
            Carousel Images (Drag rows to reorder)
          </label>
          <div className="flex gap-2.5">
            <Input
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="Paste image URL and click Add Image..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddImage();
                }
              }}
            />
            <Button type="button" variant="secondary" onClick={handleAddImage}>
              <Plus className="h-4 w-4" />
              <span>Add Image</span>
            </Button>
          </div>

          {form.images.length > 0 && (
            <ul className="mt-4 space-y-2.5">
              {form.images.map((imgUrl, idx) => (
                <li
                  key={`${imgUrl}-${idx}`}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null) moveImage(dragIndex, idx);
                    setDragIndex(null);
                  }}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-2.5"
                >
                  <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-zinc-500" />
                  <SmartImage
                    src={imgUrl}
                    alt={`Gallery ${idx + 1}`}
                    wrapperClassName="h-12 w-16 shrink-0 rounded-lg border border-white/10"
                  />
                  <span className="min-w-0 flex-1 truncate font-mono-tabular text-xs text-zinc-300">
                    {imgUrl}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveImage(idx, idx - 1)}
                      disabled={idx === 0}
                      aria-label="Move image up"
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, idx + 1)}
                      disabled={idx === form.images.length - 1}
                      aria-label="Move image down"
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      aria-label="Remove image"
                      className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/15 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* 3. Project Details */}
      <section className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 space-y-6">
        <h2 className="font-display text-base font-semibold text-white">
          Features, Stack &amp; Demo
        </h2>

        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-300">
            External Live Demo URL (Also used as live 3D Stage preview unless overridden)
          </label>
          <Input
            value={form.demoUrl}
            onChange={(e) => setForm((prev) => ({ ...prev, demoUrl: e.target.value }))}
            maxLength={FIELD_LIMITS.URL_MAX}
            placeholder="https://demo.example.com"
          />
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-zinc-500 mr-1">Built-in Live Demos:</span>
            {[
              { label: 'E-Commerce', path: '/demo/ecommerce' },
              { label: 'School', path: '/demo/school' },
              { label: 'Election', path: '/demo/election' },
              { label: 'Hospital', path: '/demo/hospital' },
              { label: 'Restaurant', path: '/demo/restaurant' },
            ].map((demo) => {
              const fullUrl =
                typeof window !== 'undefined'
                  ? `${window.location.origin}${demo.path}`
                  : `https://groky.studio${demo.path}`;
              return (
                <button
                  key={demo.path}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, demoUrl: fullUrl }))}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-white/25 hover:text-white cursor-pointer"
                >
                  {demo.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-300">
            Key Features ({form.features.length}/{FIELD_LIMITS.FEATURES_MAX_COUNT})
          </label>
          <div className="flex gap-2.5">
            <Input
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              maxLength={FIELD_LIMITS.FEATURE_ITEM_MAX}
              placeholder="e.g., Real-time reservation availability"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddFeature();
                }
              }}
            />
            <Button type="button" variant="secondary" onClick={handleAddFeature}>
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </Button>
          </div>
          {form.features.length > 0 && (
            <ul className="mt-3 space-y-2">
              {form.features.map((feat, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm text-zinc-200"
                >
                  <span>{feat}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        features: prev.features.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-zinc-400 hover:text-red-400 cursor-pointer"
                    aria-label="Remove feature"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-300">
            Technologies Used ({form.technologies.length}/{FIELD_LIMITS.TECH_MAX_COUNT})
          </label>
          <div className="flex gap-2.5">
            <Input
              value={newTech}
              onChange={(e) => setNewTech(e.target.value)}
              maxLength={FIELD_LIMITS.TECH_ITEM_MAX}
              placeholder="e.g., Next.js, TypeScript, Cloud Firestore"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTech();
                }
              }}
            />
            <Button type="button" variant="secondary" onClick={handleAddTech}>
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </Button>
          </div>
          {form.technologies.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {form.technologies.map((tech, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono-tabular text-xs text-zinc-200"
                >
                  <span>{tech}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        technologies: prev.technologies.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-zinc-400 hover:text-red-400 cursor-pointer"
                    aria-label={`Remove ${tech}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Configuration & SEO */}
      <section className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 space-y-5">
        <h2 className="font-display text-base font-semibold text-white">
          Publishing &amp; SEO Configuration
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Switch
            checked={form.isActive}
            onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
            label="Active / Published"
            description="Visible on public catalog and detail pages."
          />

          <Switch
            checked={form.isFeatured}
            onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isFeatured: checked }))}
            label="Featured on Homepage"
            description="Prioritized in the Selected Projects showcase."
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Custom Sort Order
            </label>
            <Input
              type="number"
              value={form.sortOrder}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) || 0 }))
              }
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              SEO Title Override
            </label>
            <Input
              value={form.seoTitle}
              onChange={(e) => setForm((prev) => ({ ...prev, seoTitle: e.target.value }))}
              maxLength={FIELD_LIMITS.SEO_TITLE_MAX}
              placeholder="Project Name | GROKY Store"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-300">
            SEO Meta Description Override
          </label>
          <Textarea
            value={form.seoDescription}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, seoDescription: e.target.value }))
            }
            maxLength={FIELD_LIMITS.SEO_DESC_MAX}
            placeholder="Custom description for search engines and social share previews..."
            className="min-h-[84px]"
          />
        </div>
      </section>

      <div className="flex items-center justify-between gap-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate('/admin/projects')}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Button>

        <Button type="submit" variant="primary" disabled={submitting}>
          <Save className="h-4 w-4" />
          <span>{submitting ? 'Saving...' : isEditing ? 'Update Project' : 'Create Project'}</span>
        </Button>
      </div>
    </form>
  );
}
