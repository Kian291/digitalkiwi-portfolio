import type { EditableProject, Project, SiteSettings } from './types';
import { defaultSettings, demoProjects } from './seed';
import { configured, supabase } from './supabase';

export async function loadSettings(): Promise<SiteSettings> {
  if (!supabase) return defaultSettings;
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).single();
  if (error) throw error;
  return data as SiteSettings;
}
export async function loadProjects(includeDrafts = false): Promise<Project[]> {
  if (!supabase) return demoProjects;
  let query = supabase.from('projects').select('*').order('sort_order', { ascending: true });
  if (!includeDrafts) query = query.eq('status', 'published');
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Project[];
}
export async function loadProject(slug: string): Promise<Project | null> {
  if (!supabase) return demoProjects.find(p => p.slug === slug) ?? null;
  const { data, error } = await supabase.from('projects').select('*').eq('slug', slug).eq('status', 'published').maybeSingle();
  if (error) throw error;
  return data as Project | null;
}
export async function saveProject(input: EditableProject, exists: boolean): Promise<void> {
  if (!supabase || !configured) throw new Error('Connect Supabase before saving.');
  const record = { ...input, published_at: input.status === 'published' ? (input.published_at || new Date().toISOString()) : null };
  const result = exists
    ? await supabase.from('projects').update(record).eq('id', input.id)
    : await supabase.from('projects').insert(record);
  if (result.error) throw result.error;
}
export async function deleteProject(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
}
export async function saveSettings(settings: SiteSettings): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  const { error } = await supabase.from('site_settings').update(settings).eq('id', 1);
  if (error) throw error;
}
export async function saveProjectOrder(projects: Project[]): Promise<void> {
  if (!supabase) throw new Error('Supabase not configured');
  for (let i = 0; i < projects.length; i++) {
    const { error } = await supabase.from('projects').update({ sort_order: i }).eq('id', projects[i].id);
    if (error) throw error;
  }
}
