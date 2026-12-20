import type { Timestamp } from 'firebase/firestore';

export type ProjectSortOption =
  | 'featured'
  | 'newest'
  | 'oldest'
  | 'az'
  | 'za'
  | 'custom';

export type WhatsAppOrderType = 'custom_build' | 'customize_existing' | 'general';

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  twitter?: string;
  github?: string;
  dribbble?: string;
  behance?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  coverImage: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: Timestamp | Date | null;
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string;
  icon: string;
  coverImage: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  images: string[];
  features: string[];
  technologies: string[];
  demoUrl: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface ProjectInput {
  name: string;
  slug: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  images: string[];
  features: string[];
  technologies: string[];
  demoUrl: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
}

export type StageDeviceMode = 'desktop' | 'tablet' | 'mobile';

export interface InteractiveStageItem {
  id: string;
  projectId: string;
  projectSlug: string;
  categoryLabel: string;
  title: string;
  description: string;
  previewUrl: string;
  fallbackImage: string;
  features: string[];
  technologies: string[];
}

export interface InteractiveStageConfig {
  enabled: boolean;
  eyebrow: string;
  heading: string;
  ctaLabel: string;
  ctaHref: string;
  defaultDevice: StageDeviceMode;
  items: InteractiveStageItem[];
}

export interface SiteSettings {
  whatsappNumber: string;
  homepageProjectLimit: number;
  email: string;
  socialLinks: SocialLinks;
  interactiveStage?: InteractiveStageConfig;
}

export interface AdminRecord {
  uid: string;
  email: string;
  role: 'admin' | 'super_admin';
  createdAt?: Timestamp | Date | null;
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  draftProjects: number;
  totalCategories: number;
  featuredProjects: number;
}

export const FIELD_LIMITS = {
  CATEGORY_NAME_MAX: 80,
  CATEGORY_SLUG_MAX: 80,
  CATEGORY_DESC_MAX: 500,
  CATEGORY_ICON_MAX: 40,
  PROJECT_NAME_MAX: 120,
  PROJECT_SLUG_MAX: 120,
  PROJECT_SHORT_DESC_MAX: 280,
  PROJECT_DESC_MAX: 5000,
  URL_MAX: 1000,
  IMAGES_MAX_COUNT: 15,
  FEATURES_MAX_COUNT: 20,
  FEATURE_ITEM_MAX: 160,
  TECH_MAX_COUNT: 25,
  TECH_ITEM_MAX: 60,
  SEO_TITLE_MAX: 160,
  SEO_DESC_MAX: 320,
  WHATSAPP_MAX: 30,
  EMAIL_MAX: 160,
  SLUG_REGEX: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
} as const;

export const BOOTSTRAPPED_ADMIN_EMAIL = 'nafisiqbal2k20@gmail.com';
