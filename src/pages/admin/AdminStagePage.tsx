import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Globe,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
} from 'lucide-react';
import type {
  Category,
  InteractiveStageConfig,
  InteractiveStageItem,
  Project,
  StageDeviceMode,
} from '../../types';
import {
  DEFAULT_INTERACTIVE_STAGE,
  getAllCategories,
  getAllProjects,
  getSiteSettings,
  updateInteractiveStage,
} from '../../services/firestoreService';
import {
  getShowcaseCategoriesPublic,
  getShowcaseProjectsPublic,
} from '../../data/showcaseCatalog';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { getErrorMessage, resolvePreviewUrl } from '../../lib/utils';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
  Button,
  EmptyState,
  ErrorBanner,
  Input,
  Select,
  Skeleton,
  Switch,
  Textarea,
} from '../../components/ui/GlassPrimitives';

const DEMO_URL_PRESETS = [
  { label: 'E-Commerce Demo', url: '/demo/ecommerce' },
  { label: 'School Portal Demo', url: '/demo/school' },
  { label: 'Election Campaign Demo', url: '/demo/election' },
  { label: 'Hospital Portal Demo', url: '/demo/hospital' },
  { label: 'Restaurant Menu Demo', url: '/demo/restaurant' },
];

const STUDIO_FALLBACK_IMAGES = [
  { label: 'E-Commerce', url: '/src/assets/images/demo_ecommerce_showcase_1797600932449.jpg' },
  { label: 'School', url: '/src/assets/images/demo_school_showcase_1797600934527.jpg' },
  { label: 'Election', url: '/src/assets/images/demo_election_showcase_1797600934439.jpg' },
  { label: 'Hospital', url: '/src/assets/images/demo_hospital_showcase_1797600935747.jpg' },
  { label: 'Restaurant', url: '/src/assets/images/demo_restaurant_showcase_1797600935613.jpg' },
];

function projectToStageItem(
  project: Project,
  categoryMap: Map<string, Category>
): InteractiveStageItem {
  const cat = categoryMap.get(project.categoryId);
  return {
    id: `stage-${project.id}`,
    projectId: project.id,
    projectSlug: project.slug,
    categoryLabel: cat?.name || 'Digital Solution',
    title: project.name,
    description: project.shortDescription,
    previewUrl: project.demoUrl || '',
    fallbackImage: project.thumbnail || project.images?.[0] || '',
    features: (project.features || []).slice(0, 4),
    technologies: (project.technologies || []).slice(0, 5),
  };
}

export function AdminStagePage() {
  const { refreshSettings } = useSettings();
  const { toast } = useToast();

  const [stage, setStage] = useState<InteractiveStageConfig>(DEFAULT_INTERACTIVE_STAGE);
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewSlotId, setPreviewSlotId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [loadedSettings, dbProjects, dbCategories] = await Promise.all([
        getSiteSettings(),
        getAllProjects(),
        getAllCategories(),
      ]);

      const availableProjects =
        dbProjects.length > 0 ? dbProjects : getShowcaseProjectsPublic();
      const availableCategories =
        dbCategories.length > 0 ? dbCategories : getShowcaseCategoriesPublic();

      setProjects(availableProjects);
      setCategories(availableCategories);

      const catMap = new Map(availableCategories.map((c) => [c.id, c]));
      const loadedStage = loadedSettings.interactiveStage || DEFAULT_INTERACTIVE_STAGE;

      // If admin has not saved custom stage items yet, pre-populate the editor with current projects
      if (loadedStage.items.length === 0 && availableProjects.length > 0) {
        setStage({
          ...loadedStage,
          items: availableProjects
            .filter((p) => p.isActive)
            .slice(0, 5)
            .map((p) => projectToStageItem(p, catMap)),
        });
      } else {
        setStage(loadedStage);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const updateItem = (
    idx: number,
    updater: (prev: InteractiveStageItem) => InteractiveStageItem
  ) => {
    setStage((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === idx ? updater(item) : item)),
    }));
  };

  const handleBindProject = (idx: number, projectId: string) => {
    const found = projects.find((p) => p.id === projectId);
    if (!found) {
      updateItem(idx, (prev) => ({ ...prev, projectId: '', projectSlug: '' }));
      return;
    }
    const synced = projectToStageItem(found, categoryMap);
    updateItem(idx, (prev) => ({
      ...synced,
      id: prev.id,
    }));
  };

  const handleAddSlot = () => {
    if (stage.items.length >= 8) {
      toast({
        title: 'Maximum 8 slots reached',
        description: 'Remove an existing slot before adding another website.',
        variant: 'info',
      });
      return;
    }
    const nextItem: InteractiveStageItem = {
      id: `stage-${Date.now().toString(36)}`,
      projectId: '',
      projectSlug: '',
      categoryLabel: 'Custom Showcase',
      title: `Showcase Website ${stage.items.length + 1}`,
      description: 'Live interactive web experience configured in GROKY Store.',
      previewUrl: '/demo/ecommerce',
      fallbackImage: '/src/assets/images/hero_glass_sculpture_1797600118160.jpg',
      features: ['Responsive 3D live preview', 'Custom brand architecture'],
      technologies: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    };
    setStage((prev) => ({ ...prev, items: [...prev.items, nextItem] }));
  };

  const handleImportActiveProjects = () => {
    const active = projects.filter((p) => p.isActive).slice(0, 6);
    if (active.length === 0) return;
    setStage((prev) => ({
      ...prev,
      items: active.map((p) => projectToStageItem(p, categoryMap)),
    }));
    toast({
      title: 'Synced from active projects',
      description: 'Click Save Stage Changes to publish this lineup to the homepage.',
      variant: 'info',
    });
  };

  const handleMoveSlot = (from: number, to: number) => {
    if (to < 0 || to >= stage.items.length || from === to) return;
    setStage((prev) => {
      const next = [...prev.items];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return { ...prev, items: next };
    });
  };

  const handleRemoveSlot = (idx: number) => {
    setStage((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateInteractiveStage(stage);
      await refreshSettings();
      toast({
        title: 'Interactive Stage updated',
        description: 'All headings, items, and live website preview URLs are now live on the home page.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Unable to save Interactive Stage',
        description: getErrorMessage(err),
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Interactive 3D Stage"
      subtitle="Control every heading, project slot, and live website preview URL displayed in the homepage 3D stage"
      actions={
        <div className="flex items-center gap-2.5">
          <Button type="button" variant="secondary" size="sm" onClick={handleImportActiveProjects}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>Sync from Projects</span>
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={handleAddSlot}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Website</span>
          </Button>
        </div>
      }
    >
      {error ? (
        <ErrorBanner message={error} onRetry={loadData} />
      ) : loading ? (
        <div className="mx-auto max-w-5xl space-y-6">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="mx-auto max-w-5xl space-y-8">
          {/* 1. Section Header & Layout Controls */}
          <section className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Stage Section Settings
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Customize the title, CTA link, visibility, and default browser viewport on the landing page.
                </p>
              </div>
            </div>

            <Switch
              checked={stage.enabled}
              onCheckedChange={(enabled) => setStage((prev) => ({ ...prev, enabled }))}
              label="Show Interactive Stage on Homepage"
              description="Toggle off to temporarily hide the 3D live preview section from visitors."
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Eyebrow Text
                </label>
                <Input
                  value={stage.eyebrow}
                  onChange={(e) => setStage((prev) => ({ ...prev, eyebrow: e.target.value }))}
                  maxLength={60}
                  placeholder="Interactive Stage"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Section Heading
                </label>
                <Input
                  value={stage.heading}
                  onChange={(e) => setStage((prev) => ({ ...prev, heading: e.target.value }))}
                  maxLength={140}
                  placeholder="Experience live websites in 3D motion."
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Top Action Link Label
                </label>
                <Input
                  value={stage.ctaLabel}
                  onChange={(e) => setStage((prev) => ({ ...prev, ctaLabel: e.target.value }))}
                  maxLength={60}
                  placeholder="Open full showcase"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Top Action Link Path / URL
                </label>
                <Input
                  value={stage.ctaHref}
                  onChange={(e) => setStage((prev) => ({ ...prev, ctaHref: e.target.value }))}
                  maxLength={240}
                  placeholder="/projects"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Default 3D Browser Frame Size
              </label>
              <div className="grid grid-cols-3 gap-2.5 max-w-md">
                {(
                  [
                    { key: 'desktop', label: 'Desktop', icon: Monitor },
                    { key: 'tablet', label: 'Tablet', icon: Tablet },
                    { key: 'mobile', label: 'Mobile', icon: Smartphone },
                  ] as Array<{ key: StageDeviceMode; label: string; icon: React.ElementType }>
                ).map((mode) => {
                  const Icon = mode.icon;
                  const active = stage.defaultDevice === mode.key;
                  return (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => setStage((prev) => ({ ...prev, defaultDevice: mode.key }))}
                      className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-white bg-white text-black'
                          : 'border-white/12 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 2. Stage Website Slots */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  3D Live Website Slots ({stage.items.length}/8)
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Assign which live website link renders inside the 3D card for each tab.
                </p>
              </div>
            </div>

            {stage.items.length === 0 ? (
              <EmptyState
                icon={<Globe className="h-5 w-5" />}
                title="No stage websites configured"
                description="Add a custom website slot or sync from your active catalog projects."
                action={
                  <div className="flex flex-wrap gap-3">
                    <Button type="button" variant="secondary" onClick={handleImportActiveProjects}>
                      Sync from Projects
                    </Button>
                    <Button type="button" variant="primary" onClick={handleAddSlot}>
                      Add Website Slot
                    </Button>
                  </div>
                }
              />
            ) : (
              <div className="space-y-5">
                {stage.items.map((item, idx) => {
                  const resolvedUrl = resolvePreviewUrl(item.previewUrl);
                  const isPreviewOpen = previewSlotId === item.id;

                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 space-y-5"
                    >
                      {/* Slot Header */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] font-mono-tabular text-xs font-semibold text-white">
                            0{idx + 1}
                          </span>
                          <div>
                            <h3 className="font-display text-sm font-semibold text-white">
                              {item.title || `Slot ${idx + 1}`}
                            </h3>
                            <p className="font-mono-tabular text-[11px] text-zinc-400">
                              {item.previewUrl || 'No website URL set'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleMoveSlot(idx, idx - 1)}
                            disabled={idx === 0}
                            aria-label="Move slot up"
                            className="rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSlot(idx, idx + 1)}
                            disabled={idx === stage.items.length - 1}
                            aria-label="Move slot down"
                            className="rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveSlot(idx)}
                            aria-label="Remove slot"
                            className="rounded-lg border border-red-500/20 p-1.5 text-red-400 hover:bg-red-500/15 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Load from Catalog Project + Live Website Link */}
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-xs font-medium text-zinc-300">
                            Sync Details from Project (Optional)
                          </label>
                          <Select
                            value={item.projectId}
                            onChange={(e) => handleBindProject(idx, e.target.value)}
                          >
                            <option value="">Custom (Independent Stage Slot)</option>
                            {projects.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </Select>
                        </div>

                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <label className="text-xs font-medium text-zinc-300">
                              Website Preview URL (Live in 3D Card) *
                            </label>
                            {resolvedUrl && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewSlotId(isPreviewOpen ? null : item.id)
                                  }
                                  className="text-[11px] font-medium text-zinc-300 underline underline-offset-2 hover:text-white cursor-pointer"
                                >
                                  {isPreviewOpen ? 'Hide Mini Preview' : 'Test Embed'}
                                </button>
                                <a
                                  href={resolvedUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                            )}
                          </div>
                          <Input
                            value={item.previewUrl}
                            onChange={(e) =>
                              updateItem(idx, (prev) => ({
                                ...prev,
                                previewUrl: e.target.value,
                              }))
                            }
                            placeholder="https://your-site.com or /demo/ecommerce"
                          />
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {DEMO_URL_PRESETS.map((preset) => (
                              <button
                                key={preset.url}
                                type="button"
                                onClick={() =>
                                  updateItem(idx, (prev) => ({
                                    ...prev,
                                    previewUrl: preset.url,
                                  }))
                                }
                                className={`rounded-lg border px-2 py-0.5 text-[11px] transition-colors cursor-pointer ${
                                  item.previewUrl === preset.url
                                    ? 'border-white bg-white text-black font-medium'
                                    : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                                }`}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {isPreviewOpen && resolvedUrl && (
                        <div className="overflow-hidden rounded-xl border border-white/15 bg-[#080808]">
                          <div className="flex items-center justify-between border-b border-white/10 px-3 py-2 text-[11px] text-zinc-400">
                            <span className="truncate font-mono-tabular">{resolvedUrl}</span>
                            <span>Admin Test Frame</span>
                          </div>
                          <iframe
                            src={resolvedUrl}
                            title={`Test preview for ${item.title}`}
                            className="h-64 w-full border-0 bg-[#080808]"
                          />
                        </div>
                      )}

                      {/* Display Metadata */}
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-xs font-medium text-zinc-300">
                            Display Title *
                          </label>
                          <Input
                            value={item.title}
                            onChange={(e) =>
                              updateItem(idx, (prev) => ({ ...prev, title: e.target.value }))
                            }
                            maxLength={120}
                            required
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-medium text-zinc-300">
                            Category Label
                          </label>
                          <Input
                            value={item.categoryLabel}
                            onChange={(e) =>
                              updateItem(idx, (prev) => ({
                                ...prev,
                                categoryLabel: e.target.value,
                              }))
                            }
                            maxLength={60}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-medium text-zinc-300">
                          Short Summary
                        </label>
                        <Textarea
                          value={item.description}
                          onChange={(e) =>
                            updateItem(idx, (prev) => ({
                              ...prev,
                              description: e.target.value,
                            }))
                          }
                          maxLength={280}
                          className="min-h-[76px]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-xs font-medium text-zinc-300">
                            Technologies (comma-separated)
                          </label>
                          <Input
                            value={item.technologies.join(', ')}
                            onChange={(e) =>
                              updateItem(idx, (prev) => ({
                                ...prev,
                                technologies: e.target.value
                                  .split(',')
                                  .map((t) => t.trim())
                                  .filter(Boolean)
                                  .slice(0, 8),
                              }))
                            }
                            placeholder="Next.js, TypeScript, Tailwind CSS"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-medium text-zinc-300">
                            Fallback Snapshot Image URL
                          </label>
                          <Input
                            value={item.fallbackImage}
                            onChange={(e) =>
                              updateItem(idx, (prev) => ({
                                ...prev,
                                fallbackImage: e.target.value,
                              }))
                            }
                            placeholder="/src/assets/images/..."
                          />
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {STUDIO_FALLBACK_IMAGES.map((img) => (
                              <button
                                key={img.url}
                                type="button"
                                onClick={() =>
                                  updateItem(idx, (prev) => ({
                                    ...prev,
                                    fallbackImage: img.url,
                                  }))
                                }
                                className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-400 hover:border-white/25 hover:text-white cursor-pointer"
                              >
                                {img.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-medium text-zinc-300">
                          Key Feature Highlights (one per line, max 4 shown)
                        </label>
                        <Textarea
                          value={item.features.join('\n')}
                          onChange={(e) =>
                            updateItem(idx, (prev) => ({
                              ...prev,
                              features: e.target.value
                                .split('\n')
                                .map((f) => f.trim())
                                .filter(Boolean)
                                .slice(0, 6),
                            }))
                          }
                          placeholder="Interactive category tabs&#10;Live reservation widget"
                          className="min-h-[82px]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="sticky bottom-4 z-20 flex items-center justify-end gap-3 rounded-2xl border border-white/15 bg-[#0c0c0c]/90 p-4 backdrop-blur-xl">
            <Button type="button" variant="secondary" onClick={handleAddSlot}>
              <Plus className="h-4 w-4" />
              <span>Add Slot</span>
            </Button>
            <Button type="submit" variant="primary" size="lg" disabled={saving}>
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving Stage...' : 'Save Interactive Stage'}</span>
            </Button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
