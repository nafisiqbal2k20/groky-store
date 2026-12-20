import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  query,
  where,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  FIELD_LIMITS,
  type Category,
  type CategoryInput,
  type DashboardStats,
  type InteractiveStageConfig,
  type InteractiveStageItem,
  type Project,
  type ProjectInput,
  type ProjectSortOption,
  type SiteSettings,
} from '../types';
import {
  isValidHttpUrl,
  isValidImageSrc,
  isValidPreviewUrl,
  slugify,
  timestampToMillis,
} from '../lib/utils';
import {
  SHOWCASE_CATEGORIES_SEED,
  getShowcaseCategoriesPublic,
  getShowcaseProjectsPublic,
  getShowcaseProjectsSeed,
} from '../data/showcaseCatalog';

export const DEFAULT_INTERACTIVE_STAGE: InteractiveStageConfig = {
  enabled: true,
  eyebrow: 'Interactive Stage',
  heading: 'Experience live websites in 3D motion.',
  ctaLabel: 'Open full showcase',
  ctaHref: '/projects',
  defaultDevice: 'desktop',
  items: [],
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  whatsappNumber: '',
  homepageProjectLimit: 6,
  email: 'hello@groky.studio',
  socialLinks: {
    facebook: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    twitter: '',
    github: '',
    dribbble: '',
    behance: '',
  },
  interactiveStage: DEFAULT_INTERACTIVE_STAGE,
};

function sanitizeInteractiveStage(
  raw?: Partial<InteractiveStageConfig> | null
): InteractiveStageConfig {
  const safeDevice =
    raw?.defaultDevice === 'tablet' || raw?.defaultDevice === 'mobile'
      ? raw.defaultDevice
      : 'desktop';

  const rawItems = Array.isArray(raw?.items) ? raw.items : [];
  const items: InteractiveStageItem[] = rawItems
    .slice(0, 8)
    .map((item, idx) => {
      const previewRaw = (item?.previewUrl || '').trim().slice(0, FIELD_LIMITS.URL_MAX);
      const fallbackRaw = (item?.fallbackImage || '').trim().slice(0, FIELD_LIMITS.URL_MAX);
      return {
        id: (item?.id || `stage-${idx + 1}`).trim().slice(0, 64),
        projectId: (item?.projectId || '').trim().slice(0, 128),
        projectSlug: (item?.projectSlug || '').trim().slice(0, FIELD_LIMITS.PROJECT_SLUG_MAX),
        categoryLabel: (item?.categoryLabel || 'Digital Solution').trim().slice(0, 60),
        title: (item?.title || `Showcase Site ${idx + 1}`).trim().slice(0, 120),
        description: (item?.description || '').trim().slice(0, 280),
        previewUrl: isValidPreviewUrl(previewRaw) ? previewRaw : '',
        fallbackImage: isValidImageSrc(fallbackRaw) ? fallbackRaw : '',
        features: Array.isArray(item?.features)
          ? item.features.map((f) => String(f).trim().slice(0, 120)).filter(Boolean).slice(0, 6)
          : [],
        technologies: Array.isArray(item?.technologies)
          ? item.technologies.map((t) => String(t).trim().slice(0, 40)).filter(Boolean).slice(0, 8)
          : [],
      };
    });

  return {
    enabled: typeof raw?.enabled === 'boolean' ? raw.enabled : true,
    eyebrow: (raw?.eyebrow ?? DEFAULT_INTERACTIVE_STAGE.eyebrow).trim().slice(0, 60) || 'Interactive Stage',
    heading:
      (raw?.heading ?? DEFAULT_INTERACTIVE_STAGE.heading).trim().slice(0, 140) ||
      DEFAULT_INTERACTIVE_STAGE.heading,
    ctaLabel: (raw?.ctaLabel ?? DEFAULT_INTERACTIVE_STAGE.ctaLabel).trim().slice(0, 60) || 'Open full showcase',
    ctaHref: (raw?.ctaHref ?? DEFAULT_INTERACTIVE_STAGE.ctaHref).trim().slice(0, 240) || '/projects',
    defaultDevice: safeDevice,
    items,
  };
}

function sanitizeCategoryPayload(input: CategoryInput): CategoryInput {
  const cleanName = input.name.trim().slice(0, FIELD_LIMITS.CATEGORY_NAME_MAX);
  const cleanSlug = slugify(input.slug || cleanName).slice(0, FIELD_LIMITS.CATEGORY_SLUG_MAX);
  return {
    name: cleanName,
    slug: cleanSlug,
    description: input.description.trim().slice(0, FIELD_LIMITS.CATEGORY_DESC_MAX),
    icon: (input.icon.trim() || 'Layers').slice(0, FIELD_LIMITS.CATEGORY_ICON_MAX),
    coverImage: input.coverImage.trim().slice(0, FIELD_LIMITS.URL_MAX),
    sortOrder: Number.isFinite(Number(input.sortOrder)) ? Math.round(Number(input.sortOrder)) : 0,
    isActive: Boolean(input.isActive),
  };
}

function sanitizeProjectPayload(input: ProjectInput): ProjectInput {
  const cleanName = input.name.trim().slice(0, FIELD_LIMITS.PROJECT_NAME_MAX);
  const cleanSlug = slugify(input.slug || cleanName).slice(0, FIELD_LIMITS.PROJECT_SLUG_MAX);
  const cleanDemo = input.demoUrl.trim();
  if (cleanDemo && !isValidHttpUrl(cleanDemo)) {
    throw new Error('External Demo URL must start with http:// or https://');
  }

  const cleanThumb = input.thumbnail.trim().slice(0, FIELD_LIMITS.URL_MAX);
  if (cleanThumb && !isValidImageSrc(cleanThumb)) {
    throw new Error('Thumbnail URL must be a valid http(s) URL or local studio asset path.');
  }

  const cleanImages = input.images
    .map((url) => url.trim().slice(0, FIELD_LIMITS.URL_MAX))
    .filter((url) => url.length > 0 && isValidImageSrc(url))
    .slice(0, FIELD_LIMITS.IMAGES_MAX_COUNT);

  const cleanFeatures = input.features
    .map((f) => f.trim().slice(0, FIELD_LIMITS.FEATURE_ITEM_MAX))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.FEATURES_MAX_COUNT);

  const cleanTechs = input.technologies
    .map((t) => t.trim().slice(0, FIELD_LIMITS.TECH_ITEM_MAX))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.TECH_MAX_COUNT);

  return {
    name: cleanName,
    slug: cleanSlug,
    categoryId: input.categoryId.trim(),
    shortDescription: input.shortDescription.trim().slice(0, FIELD_LIMITS.PROJECT_SHORT_DESC_MAX),
    description: input.description.trim().slice(0, FIELD_LIMITS.PROJECT_DESC_MAX),
    thumbnail: cleanThumb,
    images: cleanImages,
    features: cleanFeatures,
    technologies: cleanTechs,
    demoUrl: cleanDemo.slice(0, FIELD_LIMITS.URL_MAX),
    isFeatured: Boolean(input.isFeatured),
    isActive: Boolean(input.isActive),
    sortOrder: Number.isFinite(Number(input.sortOrder)) ? Math.round(Number(input.sortOrder)) : 0,
    seoTitle: input.seoTitle.trim().slice(0, FIELD_LIMITS.SEO_TITLE_MAX),
    seoDescription: input.seoDescription.trim().slice(0, FIELD_LIMITS.SEO_DESC_MAX),
  };
}

export function sortProjects(projects: Project[], sortBy: ProjectSortOption): Project[] {
  const copy = [...projects];
  switch (sortBy) {
    case 'featured':
      return copy.sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
        return timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt);
      });
    case 'newest':
      return copy.sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
    case 'oldest':
      return copy.sort((a, b) => timestampToMillis(a.createdAt) - timestampToMillis(b.createdAt));
    case 'az':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case 'za':
      return copy.sort((a, b) => b.name.localeCompare(a.name));
    case 'custom':
    default:
      return copy.sort((a, b) => {
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
        return timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt);
      });
  }
}

// ---------------- PUBLIC READS ----------------

async function isCatalogUninitialized(): Promise<boolean> {
  const [settingsSnap, activeCatSnap, activeProjSnap] = await Promise.all([
    getDoc(doc(db, 'settings', 'site')),
    getDocs(query(collection(db, 'categories'), where('isActive', '==', true), limit(1))),
    getDocs(query(collection(db, 'projects'), where('isActive', '==', true), limit(1))),
  ]);
  return !settingsSnap.exists() && activeCatSnap.empty && activeProjSnap.empty;
}

export async function getActiveCategories(): Promise<Category[]> {
  const path = 'categories';
  try {
    const q = query(collection(db, path), where('isActive', '==', true), limit(100));
    const snap = await getDocs(q);
    if (snap.empty && (await isCatalogUninitialized())) {
      return getShowcaseCategoriesPublic();
    }
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category));
    return items.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const path = 'categories';
  try {
    const q = query(
      collection(db, path),
      where('isActive', '==', true),
      where('slug', '==', slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      if (await isCatalogUninitialized()) {
        return getShowcaseCategoriesPublic().find((c) => c.slug === slug) ?? null;
      }
      return null;
    }
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as Category;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${path}/${slug}`);
  }
}

export async function getActiveProjects(): Promise<Project[]> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), where('isActive', '==', true), limit(200));
    const snap = await getDocs(q);
    if (snap.empty && (await isCatalogUninitialized())) {
      return getShowcaseProjectsPublic();
    }
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Project));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getFeaturedProjects(limitCount = 6): Promise<Project[]> {
  const all = await getActiveProjects();
  const featured = all.filter((p) => p.isFeatured);
  return sortProjects(featured, 'custom').slice(0, Math.max(1, limitCount));
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('isActive', '==', true),
      where('slug', '==', slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      if (await isCatalogUninitialized()) {
        return getShowcaseProjectsPublic().find((p) => p.slug === slug) ?? null;
      }
      return null;
    }
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as Project;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${path}/${slug}`);
  }
}

export async function getRelatedProjects(
  categoryId: string,
  excludeProjectId: string,
  limitCount = 3
): Promise<Project[]> {
  const all = await getActiveProjects();
  const sameCategory = all.filter(
    (p) => p.categoryId === categoryId && p.id !== excludeProjectId
  );
  const sorted = sortProjects(sameCategory, 'featured');
  if (sorted.length >= limitCount) return sorted.slice(0, limitCount);
  const fallback = sortProjects(
    all.filter((p) => p.id !== excludeProjectId && p.categoryId !== categoryId),
    'featured'
  );
  return [...sorted, ...fallback].slice(0, limitCount);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const path = 'settings/site';
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
    const data = snap.data() as Partial<SiteSettings>;
    return {
      whatsappNumber: data.whatsappNumber ?? '',
      homepageProjectLimit:
        typeof data.homepageProjectLimit === 'number' && data.homepageProjectLimit > 0
          ? data.homepageProjectLimit
          : 6,
      email: data.email ?? DEFAULT_SITE_SETTINGS.email,
      socialLinks: {
        ...DEFAULT_SITE_SETTINGS.socialLinks,
        ...(data.socialLinks ?? {}),
      },
      interactiveStage: sanitizeInteractiveStage(data.interactiveStage),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// ---------------- ADMIN CATEGORIES ----------------

export async function getAllCategories(): Promise<Category[]> {
  const path = 'categories';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category));
    return items.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getCategoryById(id: string): Promise<Category | null> {
  const path = `categories/${id}`;
  try {
    const snap = await getDoc(doc(db, 'categories', id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as Category;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createCategory(input: CategoryInput): Promise<string> {
  const path = 'categories';
  const payload = sanitizeCategoryPayload(input);
  if (!payload.name || !payload.slug) {
    throw new Error('Category name and slug are required.');
  }
  try {
    const existingSlug = await getDocs(
      query(collection(db, path), where('slug', '==', payload.slug), limit(1))
    );
    if (!existingSlug.empty) {
      throw new Error(`Category slug "${payload.slug}" already exists.`);
    }
    const ref = await addDoc(collection(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    if (error instanceof Error && error.message.includes('already exists')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCategory(id: string, input: CategoryInput): Promise<void> {
  const path = `categories/${id}`;
  const payload = sanitizeCategoryPayload(input);
  if (!payload.name || !payload.slug) {
    throw new Error('Category name and slug are required.');
  }
  try {
    const existingSlug = await getDocs(
      query(collection(db, 'categories'), where('slug', '==', payload.slug), limit(2))
    );
    const conflict = existingSlug.docs.find((d) => d.id !== id);
    if (conflict) {
      throw new Error(`Category slug "${payload.slug}" is already used by another category.`);
    }
    await updateDoc(doc(db, 'categories', id), {
      ...payload,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('already used')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCategory(id: string): Promise<void> {
  const path = `categories/${id}`;
  try {
    const linkedProjects = await getDocs(
      query(collection(db, 'projects'), where('categoryId', '==', id), limit(1))
    );
    if (!linkedProjects.empty) {
      throw new Error(
        'Cannot delete this category because one or more projects are still assigned to it. Reassign or remove those projects first.'
      );
    }
    await deleteDoc(doc(db, 'categories', id));
  } catch (error) {
    if (error instanceof Error && error.message.includes('Cannot delete this category')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------- ADMIN PROJECTS ----------------

export async function getAllProjects(): Promise<Project[]> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), limit(300));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Project));
    return sortProjects(items, 'newest');
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getProjectById(id: string): Promise<Project | null> {
  const path = `projects/${id}`;
  try {
    const snap = await getDoc(doc(db, 'projects', id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as Project;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createProject(input: ProjectInput): Promise<string> {
  const path = 'projects';
  const payload = sanitizeProjectPayload(input);
  if (!payload.name || !payload.slug || !payload.categoryId) {
    throw new Error('Project name, slug, and category are required.');
  }
  try {
    const existingSlug = await getDocs(
      query(collection(db, path), where('slug', '==', payload.slug), limit(1))
    );
    if (!existingSlug.empty) {
      throw new Error(`Project slug "${payload.slug}" already exists.`);
    }
    const ref = await addDoc(collection(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    if (error instanceof Error && error.message.includes('already exists')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProject(id: string, input: ProjectInput): Promise<void> {
  const path = `projects/${id}`;
  const payload = sanitizeProjectPayload(input);
  if (!payload.name || !payload.slug || !payload.categoryId) {
    throw new Error('Project name, slug, and category are required.');
  }
  try {
    const existingSlug = await getDocs(
      query(collection(db, 'projects'), where('slug', '==', payload.slug), limit(2))
    );
    const conflict = existingSlug.docs.find((d) => d.id !== id);
    if (conflict) {
      throw new Error(`Project slug "${payload.slug}" is already used by another project.`);
    }
    await updateDoc(doc(db, 'projects', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('already used')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProjectField(
  id: string,
  field: 'isActive' | 'isFeatured',
  value: boolean
): Promise<void> {
  const path = `projects/${id}`;
  try {
    await updateDoc(doc(db, 'projects', id), {
      [field]: value,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function duplicateProject(project: Project): Promise<string> {
  const suffix = Math.random().toString(36).slice(2, 6);
  const newInput: ProjectInput = {
    name: `${project.name} (Copy)`.slice(0, FIELD_LIMITS.PROJECT_NAME_MAX),
    slug: `${project.slug}-copy-${suffix}`.slice(0, FIELD_LIMITS.PROJECT_SLUG_MAX),
    categoryId: project.categoryId,
    shortDescription: project.shortDescription,
    description: project.description,
    thumbnail: project.thumbnail,
    images: [...project.images],
    features: [...project.features],
    technologies: [...project.technologies],
    demoUrl: project.demoUrl,
    isFeatured: false,
    isActive: false,
    sortOrder: project.sortOrder + 1,
    seoTitle: project.seoTitle,
    seoDescription: project.seoDescription,
  };
  return createProject(newInput);
}

export async function deleteProject(id: string): Promise<void> {
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------- ADMIN SETTINGS & STATS ----------------

export async function updateSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'settings/site';
  const cleanSocials: Record<string, string> = {};
  for (const [k, v] of Object.entries(settings.socialLinks || {})) {
    const trimmed = (v || '').trim().slice(0, FIELD_LIMITS.URL_MAX);
    if (trimmed && !isValidHttpUrl(trimmed)) {
      throw new Error(`Invalid URL for ${k}. Please include https://`);
    }
    cleanSocials[k] = trimmed;
  }

  const limitNum = Number(settings.homepageProjectLimit);
  const safeLimit = Number.isFinite(limitNum) ? Math.min(24, Math.max(1, Math.round(limitNum))) : 6;

  const payload: Record<string, unknown> = {
    whatsappNumber: settings.whatsappNumber.trim().slice(0, FIELD_LIMITS.WHATSAPP_MAX),
    homepageProjectLimit: safeLimit,
    email: settings.email.trim().slice(0, FIELD_LIMITS.EMAIL_MAX),
    socialLinks: cleanSocials,
  };

  if (settings.interactiveStage) {
    payload.interactiveStage = sanitizeInteractiveStage(settings.interactiveStage);
  }

  try {
    await setDoc(doc(db, 'settings', 'site'), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateInteractiveStage(
  stage: InteractiveStageConfig
): Promise<void> {
  for (const item of stage.items) {
    if (item.previewUrl.trim() && !isValidPreviewUrl(item.previewUrl)) {
      throw new Error(
        `Invalid website URL for "${item.title || 'Stage Item'}". Use https://... or a path like /demo/ecommerce`
      );
    }
  }
  const current = await getSiteSettings();
  await updateSiteSettings({
    ...current,
    interactiveStage: sanitizeInteractiveStage(stage),
  });
}

export async function getDashboardStats(): Promise<{
  stats: DashboardStats;
  recentProjects: Project[];
  categories: Category[];
}> {
  const [projects, categories] = await Promise.all([getAllProjects(), getAllCategories()]);
  const stats: DashboardStats = {
    totalProjects: projects.length,
    activeProjects: projects.filter((p) => p.isActive).length,
    draftProjects: projects.filter((p) => !p.isActive).length,
    totalCategories: categories.length,
    featuredProjects: projects.filter((p) => p.isFeatured).length,
  };
  const recentProjects = [...projects]
    .sort((a, b) => {
      const aTime = Math.max(timestampToMillis(a.updatedAt), timestampToMillis(a.createdAt));
      const bTime = Math.max(timestampToMillis(b.updatedAt), timestampToMillis(b.createdAt));
      return bTime - aTime;
    })
    .slice(0, 8);

  return { stats, recentProjects, categories };
}

// Explicit admin-triggered demo catalog initialization (creates/updates the 5 niche categories & 5 advanced demo projects)
export async function seedStarterCatalog(): Promise<{ categories: number; projects: number }> {
  const [existingCats, existingProjects, existingSettingsSnap] = await Promise.all([
    getAllCategories(),
    getAllProjects(),
    getDoc(doc(db, 'settings', 'site')),
  ]);

  const existingCatIds = new Set(existingCats.map((c) => c.id));
  const existingProjIds = new Set(existingProjects.map((p) => p.id));

  const batch = writeBatch(db);
  const starterCategories = SHOWCASE_CATEGORIES_SEED;
  const starterProjects = getShowcaseProjectsSeed();

  for (const cat of starterCategories) {
    const ref = doc(db, 'categories', cat.id);
    if (existingCatIds.has(cat.id)) {
      batch.update(ref, { ...cat.data });
    } else {
      batch.set(ref, {
        ...cat.data,
        createdAt: serverTimestamp(),
      });
    }
  }

  for (const proj of starterProjects) {
    const ref = doc(db, 'projects', proj.id);
    if (existingProjIds.has(proj.id)) {
      batch.update(ref, {
        ...proj.data,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ref, {
        ...proj.data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  if (!existingSettingsSnap.exists()) {
    batch.set(doc(db, 'settings', 'site'), {
      whatsappNumber: '',
      homepageProjectLimit: 6,
      email: 'hello@groky.studio',
      socialLinks: {
        facebook: '',
        instagram: 'https://instagram.com',
        linkedin: 'https://linkedin.com',
        youtube: '',
        twitter: '',
        github: '',
        dribbble: '',
        behance: '',
      },
    });
  }

  try {
    await batch.commit();
    return { categories: starterCategories.length, projects: starterProjects.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_starter_catalog');
  }
}
