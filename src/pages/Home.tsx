import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, ExternalLink, Menu, X } from 'lucide-react';
import { loadProjects, loadSettings } from '../lib/api';
import { configured } from '../lib/supabase';
import { defaultSettings } from '../lib/seed';
import type { Project, ProjectMedia, SiteSettings } from '../lib/types';
import { playableVideoUrl } from '../lib/urls';
import { ProjectCard } from '../components/ProjectCard';
import { CompareSlider, VideoPlayer } from '../components/Media';
import '../styles/showcase.css';

type Breakdown = { project: Project; media: ProjectMedia };

function Lead({ eyebrow, title, detail }: { eyebrow: string; title: string; detail?: string }) {
  return <div className="dk-lead dk-reveal"><span className="dk-overline">{eyebrow}</span><div className="dk-lead-row"><h2>{title}</h2>{detail && <p>{detail}</p>}</div></div>;
}

function ShowcaseNav({ brand }: { brand: string }) {
  const [open, setOpen] = useState(false);
  const links: [string, string][] = [['#showreel', 'Showcase'], ['#work', 'Projects'], ['#breakdowns', 'Breakdowns'], ['#about', 'Experience'], ['#contact', 'Contact']];
  return <header className="dk-header"><a className="dk-logo" href="#top" aria-label={`${brand} home`}>{brand}<i>.</i></a>
    <button type="button" className="dk-menu-button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="dk-nav" onClick={() => setOpen(s => !s)}>{open ? <X size={22}/> : <Menu size={22}/>}</button>
    <nav id="dk-nav" className={open ? 'dk-navigation is-open' : 'dk-navigation'} aria-label="Main navigation">
      {links.map(([href, label], index) => <a href={href} key={href} onClick={() => setOpen(false)}><span>{String(index+1).padStart(2,'0')}</span>{label}</a>)}
    </nav>
    <span className="dk-header-meta">3D / VFX / MOTION</span>
  </header>;
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    Promise.all([loadProjects(), loadSettings()]).then(([p, s]) => { if (active) { setProjects(p); setSettings(s); } })
      .catch(e => { if (active) setError((e as Error).message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  // Only enhance visible sections when scrolling; all content remains visible if animations are unavailable.
  useEffect(() => {
    const root = document.querySelector('.showcase-home');
    if (!root || typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('.dk-reveal'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('dk-visible'); observer.unobserve(entry.target); } });
    }, { rootMargin: '0px 0px -45px 0px', threshold: 0.06 });
    targets.forEach(target => observer.observe(target));
    root.classList.add('dk-motion-ready');
    return () => { observer.disconnect(); root.classList.remove('dk-motion-ready'); };
  }, [loading, filter, projects]);

  const brand = settings.brand_name || 'Digitalkiwi';
  const spotlight = projects.filter(p => p.featured).slice(0,3);
  const featured = spotlight.length ? spotlight : projects.slice(0,2);
  const featuredIds = new Set(featured.map(p => p.id));
  const allOther = projects.filter(p => !featuredIds.has(p.id));
  const categories = ['All', ...new Set(projects.map(p => p.category))];
  const other = filter === 'All' ? allOther : allOther.filter(p => p.category === filter);
  const comparisons: Breakdown[] = projects.flatMap(project => project.media.filter(m => m.type === 'compare' && m.beforeUrl && m.afterUrl).map(media => ({ project, media }))).slice(0,3);
  const hasReel = Boolean(settings.showreel_url && playableVideoUrl(settings.showreel_url));
  const realWorkCount = configured ? projects.length : 0;

  return <div className="showcase-home" id="top">
    <ShowcaseNav brand={brand}/>
    <main>
      <section className="dk-intro" aria-label="Introduction">
        <div className="dk-intro-top"><span>AN INDEPENDENT DIGITAL ARTIST</span><span>BLENDER × AFTER EFFECTS</span></div>
        <h1 className="dk-wordmark" aria-label={brand}>{brand.toUpperCase()}<span>.</span></h1>
        <div className="dk-intro-bottom"><span>{settings.hero_eyebrow || '3D GENERALIST / VFX ARTIST'}</span><span>SCROLL TO EXPLORE <ArrowDown size={15}/></span></div>
      </section>

      <section className="dk-reel-section" id="showreel" aria-labelledby="dk-reel-title">
        <div className="dk-reel-heading"><span className="dk-overline">01 — SHOWCASE</span><h2 id="dk-reel-title">REEL <span>{hasReel ? 'PLAY' : 'SOON'}</span></h2><p>{settings.hero_intro}</p></div>
        <div className="dk-reel-screen dk-reveal">
          {hasReel ? <VideoPlayer url={settings.showreel_url} poster={settings.showreel_poster_url} autoplay={playableVideoUrl(settings.showreel_url)?.kind === 'direct'}/>
            : <div className="dk-reel-empty"><div className="dk-reel-core" aria-hidden="true"><span/><span/><span/></div><span className="dk-reel-empty-label">SHOWREEL IN PROGRESS</span><p>New work is taking shape.<br/>The first reel will premiere here.</p><a href="#work">DISCOVER THE PROJECTS <ArrowUpRight size={15}/></a></div>}
          <div className="dk-reel-overlay" aria-hidden="true"><span>DIGITALKIWI / MOTION PORTFOLIO</span><span>{hasReel ? 'PRESS PLAY' : 'PREVIEW / 01'}</span></div>
        </div>
        <div className="dk-reel-foot"><span>ART DIRECTION / 3D / VISUAL EFFECTS</span><a href="#work">VIEW THE WORK <ArrowDown size={15}/></a></div>
      </section>

      <section className="dk-section" id="work" aria-label="Featured work">
        <Lead eyebrow="02 / THE SHOWCASE" title="FEATURED WORK" detail="A selection of 3D and VFX projects. See the finished frames and the work that went into them."/>
        {error && <p role="alert" className="dk-alert">Could not load your portfolio: {error}</p>}
        {loading ? <div className="dk-empty">Loading projects…</div> : featured.length > 0 ?
          <div className="dk-featured-grid dk-reveal">{featured.map((project,i)=><ProjectCard key={project.id} project={project} index={i} demo={!configured}/>)}</div> :
          <div className="dk-empty dk-reveal"><span className="dk-overline">YOUR FIRST PROJECT GOES HERE</span><h3>The best work is worth the wait.</h3><p>Publish your first project in the Digitalkiwi admin dashboard to feature it here.</p></div>}
        {!configured && <p className="dk-preview-note">DESIGN PREVIEW / Project imagery is placeholder artwork until Supabase is connected and you publish your own work.</p>}
      </section>

      <section className="dk-section dk-more-section" aria-label="More projects">
        <Lead eyebrow="03 / THE ARCHIVE" title="MORE PROJECTS" detail="Every experiment is part of the process."/>
        <div className="dk-filter-row" role="group" aria-label="Filter projects by discipline">{categories.map(category => <button type="button" key={category} className={filter === category ? 'is-active' : ''} aria-pressed={filter===category} onClick={() => setFilter(category)}>{category}</button>)}</div>
        {other.length ? <div className="dk-more-grid">{other.map((p,i)=><ProjectCard key={p.id} project={p} index={i + featured.length} demo={!configured}/>)}</div> :
          <div className="dk-archive-empty dk-reveal"><span>{realWorkCount === 0 ? 'THE ARCHIVE IS TAKING SHAPE' : filter === 'All' ? 'EVERY PROJECT IS SHOWN ABOVE' : 'NO PROJECTS IN THIS CATEGORY YET'}</span><ArrowRight size={18}/></div>}
      </section>

      <section className="dk-section dk-breakdowns" id="breakdowns">
        <Lead eyebrow="04 / BEHIND THE FRAMES" title="VFX BREAKDOWNS" detail="A look beneath the pixels — from raw footage and clay renders to the final composite."/>
        {comparisons.length ? <div className="dk-comparison-grid">{comparisons.map(({project,media}) => <div className="dk-comparison-card dk-reveal" key={media.id}><CompareSlider before={media.beforeUrl!} after={media.afterUrl!} title={media.title || project.title}/><div><span>{project.title}</span><span>DRAG TO COMPARE ↔</span></div></div>)}</div> :
          <div className="dk-breakdown-empty dk-reveal"><div className="dk-breakdown-split" aria-hidden="true"><div><span>01 / ORIGINAL</span></div><div><span>02 / FINAL</span></div></div><div><span className="dk-overline">BEFORE / AFTER</span><h3>Every frame has layers.</h3><p>Add a before-and-after media block in any project. It will appear here automatically, with an interactive comparison slider.</p></div></div>}
      </section>

      <section className="dk-section dk-about" id="about">
        <Lead eyebrow="05 / THE PERSON BEHIND THE PIXELS" title="EXPERIENCE" detail="Building worlds, one detail at a time."/>
        <div className="dk-about-layout dk-reveal"><div className="dk-about-aside"><span>WHO IS DIGITALKIWI?</span><div className="dk-about-glyph" aria-hidden="true">DK<span>✳</span></div><p>3D / VFX / CREATIVE EXPLORATION</p></div>
          <div className="dk-about-body"><span className="dk-overline">ABOUT THE ARTIST</span><p>{settings.about}</p><div className="dk-about-links">{settings.resume_url && <a href={settings.resume_url} target="_blank" rel="noopener noreferrer">VIEW RESUME <ExternalLink size={15}/></a>}{settings.artstation_url && <a href={settings.artstation_url} target="_blank" rel="noopener noreferrer">ARTSTATION <ArrowUpRight size={15}/></a>}{settings.linkedin_url && <a href={settings.linkedin_url} target="_blank" rel="noopener noreferrer">LINKEDIN <ArrowUpRight size={15}/></a>}</div></div></div>
      </section>

      <section className="dk-section dk-skills" id="skills">
        <Lead eyebrow="06 / THE TOOLKIT" title="SKILLS & SOFTWARE" detail="The tools behind the pixels."/>
        <div className="dk-skill-grid dk-reveal">{settings.skills.map((skill,i)=><div className="dk-skill-item" key={`${skill}-${i}`}><span>{String(i+1).padStart(2,'0')}</span><strong>{skill}</strong><ArrowUpRight size={16}/></div>)}</div>
      </section>

      <section className="dk-section dk-testimonials" id="testimonials">
        <Lead eyebrow="07 / COLLABORATIONS" title="KIND WORDS" detail="Feedback and creative collaborations."/>
        {settings.testimonials.length ? <div className="dk-quote-grid">{settings.testimonials.map(t => <blockquote key={t.id}><p>“{t.quote}”</p><footer><strong>{t.name}</strong><span>{t.role}</span></footer></blockquote>)}</div> : <p className="dk-muted-message">This space is reserved for real testimonials from future collaborations.</p>}
      </section>

      <section className="dk-contact" id="contact">
        <div className="dk-contact-top"><span className="dk-overline">08 / GET IN TOUCH</span><span>HAVE SOMETHING IN MIND?</span></div>
        <h2>LET'S MAKE<br/><em>IT REAL<span>.</span></em></h2>
        {settings.contact_email ? <a className="dk-contact-email" href={`mailto:${settings.contact_email}`}>{settings.contact_email}<ArrowUpRight size={23}/></a> : <p className="dk-contact-placeholder">Contact email can be added anytime in Site Settings.</p>}
        <div className="dk-contact-links">{settings.linkedin_url && <a href={settings.linkedin_url} target="_blank" rel="noopener noreferrer">LINKEDIN ↗</a>}{settings.artstation_url && <a href={settings.artstation_url} target="_blank" rel="noopener noreferrer">ARTSTATION ↗</a>}</div>
      </section>
    </main>
    <footer className="dk-footer"><span>© {new Date().getFullYear()} {brand.toUpperCase()}</span><span>3D GENERALIST / VFX ARTIST</span><a href="#top">BACK TO TOP ↑</a></footer>
  </div>;
}
