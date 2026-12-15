import { ArrowDownRight, ArrowUpRight, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { homeUrl } from '../lib/urls';

export function Header({ brand = 'Digitalkiwi' }: { brand?: string }) {
  const [open, setOpen] = useState(false);
  const links = [
    ['#work', 'Work'], ['#breakdowns', 'Breakdowns'], ['#about', 'About'], ['#skills', 'Skills'],
    ['#testimonials', 'Testimonials'], ['#contact', 'Contact']
  ];
  return <header className="site-header"><div className="container header-inner">
    <a className="brand" href={homeUrl()} aria-label={`${brand} home`}><span className="brand-mark">D<span>.</span></span><span>{brand.toUpperCase()}</span></a>
    <button className="mobile-toggle" aria-expanded={open} aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <X size={22}/> : <Menu size={22}/>}</button>
    <nav className={`nav ${open ? 'nav-open' : ''}`} aria-label="Main navigation">
      {links.map(([href, name]) => <a key={href} href={`${homeUrl()}${href}`} onClick={() => setOpen(false)}>{name}</a>)}
      <a className="nav-contact" href={`${homeUrl()}#contact`}>LET'S TALK <ArrowUpRight size={14}/></a>
    </nav>
  </div></header>;
}
export function Footer({ brand = 'Digitalkiwi' }: { brand?: string }) {
  return <footer className="footer container"><span>© {new Date().getFullYear()} {brand}. Made to make an impression.</span>
    <a href="#top">Back to top <ArrowDownRight size={14}/></a></footer>;
}
export function SectionHeading({ number, eyebrow, title, aside }: { number: string; eyebrow: string; title: string; aside?: string }) {
  return <div className="section-heading"><div><div className="eyebrow"><span className="section-number">/{number}</span> {eyebrow}</div><h2>{title}</h2></div>{aside && <p>{aside}</p>}</div>;
}
export function Tags({ items }: { items: string[] }) {
  return <div className="tags">{items.map(t => <span className="tag" key={t}>{t}</span>)}</div>;
}
export function DemoArtwork({ variant = 0, label = 'ARTWORK PLACEHOLDER' }: { variant?: number; label?: string }) {
  return <div className={`demo-art demo-art-${variant % 3}`} aria-label={label} role="img"><div className="demo-grid"/><div className="demo-object"/><span className="demo-art-label">{label}</span><span className="demo-art-cross">✳</span></div>;
}
