export const base = import.meta.env.BASE_URL;
export const homeUrl = () => base;
export const adminUrl = () => `${base}admin/`;
export const projectUrl = (slug: string) => `${base}project/?slug=${encodeURIComponent(slug)}`;
export const slugify = (text: string) => text.toLowerCase().trim().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Only allow 3D embedding from supported providers (not arbitrary arbitrary websites).
export function safeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host === 'sketchfab.com' || host === 'www.sketchfab.com') {
      return /^\/models\/[a-z0-9-]+\/embed\/?$/i.test(parsed.pathname) ? parsed.toString() : null;
    }
    if (host === 'marmoset.co' || host.endsWith('.marmoset.co')) return parsed.toString();
    return null;
  } catch { return null; }
}

export function playableVideoUrl(url: string): { kind: 'direct' | 'iframe'; url: string } | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host === 'youtu.be' || host === 'www.youtube.com' || host === 'youtube.com') {
      const id = host === 'youtu.be' ? parsed.pathname.slice(1) : parsed.searchParams.get('v');
      return id && /^[\w-]{11}$/.test(id) ? { kind: 'iframe', url: `https://www.youtube-nocookie.com/embed/${id}` } : null;
    }
    if (host === 'vimeo.com' || host === 'www.vimeo.com') {
      const id = parsed.pathname.match(/^\/(\d+)/)?.[1];
      return id ? { kind: 'iframe', url: `https://player.vimeo.com/video/${id}` } : null;
    }
    if (host === 'player.vimeo.com' && /^\/video\/\d+/.test(parsed.pathname)) return { kind: 'iframe', url: parsed.toString() };
    if (host === 'www.youtube-nocookie.com' && /^\/embed\/[\w-]{11}/.test(parsed.pathname)) return { kind: 'iframe', url: parsed.toString() };
    return { kind: 'direct', url: parsed.toString() };
  } catch { return null; }
}
