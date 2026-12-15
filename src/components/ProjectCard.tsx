import { ArrowUpRight } from 'lucide-react';
import type { Project } from '../lib/types';
import { projectUrl } from '../lib/urls';
import { DemoArtwork, Tags } from './SiteChrome';
export function ProjectCard({ project, index = 0, demo = false }: { project: Project; index?: number; demo?: boolean }) {
  return <a className="project-card" href={projectUrl(project.slug)}>
    <div className="project-cover">
      {project.cover_url ? <img src={project.cover_url} alt={`${project.title} project cover`} loading="lazy" decoding="async"/> : <DemoArtwork variant={index} label={demo ? 'DEMO / REPLACE WITH YOUR WORK' : 'PROJECT IMAGE COMING SOON'}/>}
      {project.featured && <div className="cover-featured">FEATURED</div>}<div className="card-arrow"><ArrowUpRight size={19}/></div>
      <div className="cover-index">{String(index + 1).padStart(2, '0')} / {project.category}</div>
    </div>
    <div className="card-meta"><div><h3>{project.title}</h3><p>{project.subtitle || project.overview}</p></div><Tags items={project.software.slice(0, 3)}/></div>
  </a>;
}
