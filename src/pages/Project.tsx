import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { loadProject, loadSettings } from '../lib/api';
import type { Project, SiteSettings } from '../lib/types';
import { defaultSettings } from '../lib/seed';
import { homeUrl } from '../lib/urls';
import { DemoArtwork, Footer, Header, Tags } from '../components/SiteChrome';
import { MediaBlock } from '../components/Media';

export function ProjectDetail({ project, preview = false }: { project: Project; preview?: boolean }) {
  return <article className="container project-detail">
    <a className="back-link" href={preview ? '#' : `${homeUrl()}#work`} onClick={preview ? e => e.preventDefault() : undefined}><ArrowLeft size={16}/> {preview ? 'DRAFT PREVIEW' : 'BACK TO PROJECTS'}</a>
    <div className="project-detail-top"><span className="eyebrow">/ {project.category} &nbsp; / &nbsp; {project.roles.join(' · ') || 'CREATIVE PROJECT'}</span><h1>{project.title || 'Untitled project'}</h1><p>{project.subtitle}</p><Tags items={[...project.software, ...project.roles]}/></div>
    <div className="detail-cover">{project.cover_url ? <img src={project.cover_url} alt={project.title} decoding="async"/> : <DemoArtwork label="PROJECT COVER IMAGE"/>}</div>
    <div className="case-study-grid"><div><span className="tiny-overline">THE BRIEF</span><h2>Overview</h2></div><p>{project.overview || 'Add a project overview in the admin dashboard.'}</p></div>
    {project.challenge && <div className="case-study-grid"><div><span className="tiny-overline">01 / THE PROBLEM</span><h2>Challenge</h2></div><p>{project.challenge}</p></div>}
    {project.process && <div className="case-study-grid"><div><span className="tiny-overline">02 / BEHIND THE FRAMES</span><h2>Process</h2></div><p>{project.process}</p></div>}
    {project.media.map(item => <MediaBlock key={item.id} item={item}/>)}
    {project.result && <div className="case-study-grid"><div><span className="tiny-overline">03 / THE OUTCOME</span><h2>Result</h2></div><p>{project.result}</p></div>}
    {!preview && <div className="detail-next"><p>MORE TO EXPLORE</p><a href={`${homeUrl()}#work`}>SEE ALL PROJECTS <ArrowUpRight size={21}/></a></div>}
  </article>;
}
export default function ProjectPage() {
  const slug = new URLSearchParams(window.location.search).get('slug') || '';
  const [project, setProject] = useState<Project | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {Promise.all([loadProject(slug), loadSettings()]).then(([p,s]) => {setProject(p);setSettings(s);})
    .catch(e => setError((e as Error).message)).finally(()=>setLoading(false));},[slug]);
  useEffect(() => {if (project) document.title = `${project.title} — Digitalkiwi`;},[project]);
  return <div id="top" className="dk-case-page"><Header brand={settings.brand_name}/><main>{loading ? <div className="container loading-page">Loading project…</div> : project ? <ProjectDetail project={project}/> : <div className="container missing-page"><h1>Project not found.</h1><p>{error || 'This project may be unpublished or its link may have changed.'}</p><a className="pill-button" href={homeUrl()}>RETURN HOME <ArrowUpRight size={16}/></a></div>}</main><Footer brand={settings.brand_name}/></div>;
}
