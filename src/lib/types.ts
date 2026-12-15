export type ProjectStatus = 'draft' | 'published';
export type ProjectCategory = '3D' | 'VFX' | 'Motion' | 'Breakdown';
export type MediaType = 'image' | 'video' | 'model' | 'embed' | 'compare';

export interface ProjectMedia {
  id: string;
  type: MediaType;
  title: string;
  caption: string;
  url?: string;
  posterUrl?: string;
  beforeUrl?: string;
  afterUrl?: string;
  embedUrl?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  overview: string;
  challenge: string;
  process: string;
  result: string;
  category: ProjectCategory;
  roles: string[];
  software: string[];
  cover_url: string;
  media: ProjectMedia[];
  sort_order: number;
  status: ProjectStatus;
  featured: boolean;
  published_at: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
}

export interface SiteSettings {
  id: number;
  brand_name: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_intro: string;
  showreel_url: string;
  showreel_poster_url: string;
  about: string;
  contact_email: string;
  linkedin_url: string;
  artstation_url: string;
  resume_url: string;
  skills: string[];
  testimonials: Testimonial[];
}

export type EditableProject = Omit<Project, 'created_at' | 'updated_at'>;
