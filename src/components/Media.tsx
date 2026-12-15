import { Suspense, lazy, useState } from 'react';
import type { ProjectMedia } from '../lib/types';
import { playableVideoUrl, safeEmbedUrl } from '../lib/urls';
import { DemoArtwork } from './SiteChrome';
import { ExternalLink } from 'lucide-react';

const ModelViewer = lazy(() => import('./ModelViewer'));

export function VideoPlayer({ url, poster, autoplay = false }: { url: string; poster?: string; autoplay?: boolean }) {
  const parsed = playableVideoUrl(url);
  if (!parsed) return <div className="media-empty">Enter a valid HTTPS video URL.</div>;
  if (parsed.kind === 'iframe') return <div className="video-frame"><iframe
    src={parsed.url} title="Portfolio video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
    allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></div>;
  return <video className="full-video" src={parsed.url} poster={poster || undefined}
    controls={!autoplay} muted={autoplay} autoPlay={autoplay} playsInline loop={autoplay} preload={autoplay ? 'metadata' : 'none'}/>;
}

export function CompareSlider({ before, after, title }: { before: string; after: string; title: string }) {
  const [value, setValue] = useState(50);
  return <div className="compare" aria-label={title}>
    <img src={after} alt={`${title}: finished result`} loading="lazy" decoding="async"/>
    <img className="compare-before" src={before} alt={`${title}: before`} loading="lazy" decoding="async" style={{clipPath: `inset(0 ${100 - value}% 0 0)`}}/>
    <div className="compare-divider" style={{left:`${value}%`}}><span>↔</span></div>
    <span className="compare-label before-label">BEFORE</span><span className="compare-label after-label">AFTER</span>
    <input type="range" min="0" max="100" value={value} aria-label={`Slide to compare before and after for ${title}`}
      onChange={e => setValue(Number(e.target.value))}/>
  </div>;
}

export function MediaBlock({ item }: { item: ProjectMedia }) {
  let body: React.ReactNode;
  switch (item.type) {
    case 'image': body = item.url ? <img className="detail-image" src={item.url} alt={item.title || 'Project render'} loading="lazy" decoding="async"/> : <DemoArtwork/>; break;
    case 'video': body = item.url ? <VideoPlayer url={item.url} poster={item.posterUrl}/> : <div className="media-empty">Video not yet added</div>; break;
    case 'compare': body = item.beforeUrl && item.afterUrl ? <CompareSlider before={item.beforeUrl} after={item.afterUrl} title={item.title || 'Before and after comparison'}/> : <div className="media-empty">Upload both comparison images.</div>; break;
    case 'model': body = item.url ? <Suspense fallback={<div className="model-loading">Loading interactive 3D viewer…</div>}><ModelViewer url={item.url}/></Suspense> : <div className="media-empty">Upload a .glb or self-contained .gltf model.</div>; break;
    case 'embed': {
      const url = safeEmbedUrl(item.embedUrl || '');
      body = url ? <div className="model-embed"><iframe title={item.title || '3D model'} src={url} loading="lazy" allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen sandbox="allow-scripts allow-same-origin allow-popups"/></div>
        : <div className="media-empty">Use a supported Sketchfab or Marmoset HTTPS embed URL.</div>;
      break;
    }
  }
  return <figure className="project-media"><div className="media-surface">{body}</div>
    {(item.title || item.caption) && <figcaption><strong>{item.title}</strong>{item.caption && <span>{item.caption}</span>}</figcaption>}
    {item.type === 'embed' && safeEmbedUrl(item.embedUrl || '') && <a className="tiny-link" target="_blank" rel="noopener noreferrer" href={safeEmbedUrl(item.embedUrl || '')!}>View full 3D viewer <ExternalLink size={12}/></a>}
  </figure>;
}
