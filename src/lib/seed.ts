import type { EditableProject, SiteSettings } from './types';
export const defaultSettings: SiteSettings = {
  id: 1,
  brand_name: 'Digitalkiwi',
  hero_eyebrow: '3D GENERALIST  /  VFX ARTIST',
  hero_title: 'Making the impossible feel real.',
  hero_intro: 'Exploring cinematic worlds, striking visuals and seamless effects through Blender and After Effects.',
  showreel_url: '', showreel_poster_url: '',
  about: 'Digitalkiwi is a developing 3D Generalist and VFX Artist exploring the full creative pipeline—from the first model to the final composite. Every project is an opportunity to experiment, improve and tell a visual story.',
  contact_email: '', linkedin_url: '', artstation_url: '', resume_url: '',
  skills: ['3D Modelling', 'Look Development', 'Lighting', 'Rendering', 'Compositing', 'Blender', 'After Effects'],
  testimonials: []
};

// Only displayed if the backend is not configured, clearly marked as demo content.
export const demoProjects: EditableProject[] = [
  {
    id: 'demo-1', slug: 'demo-form-and-light', title: 'Form & Light', subtitle: 'A starting point for a personal 3D showcase',
    overview: 'Demo project — replace this placeholder with your first Blender project.', challenge: '', process: '', result: '',
    category: '3D', roles: ['Modelling', 'Lighting', 'Rendering'], software: ['Blender'], cover_url: '', media: [],
    sort_order: 0, status: 'published', featured: true, published_at: null
  },
  {
    id: 'demo-2', slug: 'demo-motion-and-composite', title: 'Motion & Composite', subtitle: 'A starting point for your VFX breakdowns',
    overview: 'Demo project — replace this placeholder with your own After Effects work.', challenge: '', process: '', result: '',
    category: 'VFX', roles: ['Compositing', 'VFX'], software: ['After Effects'], cover_url: '', media: [],
    sort_order: 1, status: 'published', featured: false, published_at: null
  }
];
export function newProject(sortOrder: number): EditableProject {
  return {
    id: crypto.randomUUID(), slug: '', title: '', subtitle: '', overview: '', challenge: '', process: '', result: '',
    category: '3D', roles: [], software: ['Blender'], cover_url: '', media: [], sort_order: sortOrder,
    status: 'draft', featured: false, published_at: null
  };
}
