import { useCallback, useEffect, useState } from 'react';
import type { ChangeEvent, DragEvent, FormEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, ChevronDown, Eye, EyeOff, FilePlus2, GripVertical, ImagePlus, LoaderCircle, LogOut, Plus, Save, ShieldCheck, Trash2, Upload } from 'lucide-react';
import type { EditableProject, MediaType, Project, ProjectMedia, ProjectStatus, SiteSettings, Testimonial } from '../lib/types';
import { loadProjects, loadSettings, deleteProject, saveProject, saveProjectOrder, saveSettings } from '../lib/api';
import { defaultSettings, newProject } from '../lib/seed';
import { configured, mediaBucket, supabase } from '../lib/supabase';
import { homeUrl, projectUrl, slugify } from '../lib/urls';
import { ProjectDetail } from './Project';

const inputClass = 'admin-input';
const mediaOptions: { type: MediaType; title: string }[] = [
  { type: 'image', title: 'Image / Render' }, { type: 'video', title: 'Video / Breakdown' },
  { type: 'compare', title: 'Before / After Slider' }, { type: 'model', title: 'Interactive GLB / GLTF' },
  { type: 'embed', title: 'Sketchfab / Marmoset Embed' }
];
const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,model/gltf-binary,model/gltf+json,.glb,.gltf,application/pdf';

async function uploadFile(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase is not connected.');
  if (file.size > 45 * 1024 * 1024) throw new Error('Files must be under 45 MB on this free-tier starter. For 4K videos use a hosted video URL.');
  const extension = file.name.split('.').pop()?.toLowerCase() || '';
  if (!['jpg','jpeg','png','webp','avif','gif','mp4','webm','glb','gltf','pdf'].includes(extension)) throw new Error('Unsupported file type. Upload an image, MP4/WebM video, GLB/GLTF model or PDF.');
  const clean = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, '_');
  const path = `uploads/${crypto.randomUUID()}-${clean}`;
  const { error } = await supabase.storage.from(mediaBucket).upload(path, file, { cacheControl: '3600', upsert: false });
  if (error) throw error;
  return supabase.storage.from(mediaBucket).getPublicUrl(path).data.publicUrl;
}

function Field({ label, value, onChange, placeholder = '', multiline = false, rows = 3, help }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string; multiline?: boolean; rows?: number; help?: string;
}) {
  return <label className="admin-field"><span>{label}</span>{multiline
    ? <textarea className={inputClass} rows={rows} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/>
    : <input className={inputClass} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/>}
    {help && <small>{help}</small>}</label>;
}


// Keep a local raw text buffer so typing a trailing comma does not erase it.
function CsvField({ label, values, onChange, placeholder = '' }: {
  label: string; values: string[]; onChange: (values:string[])=>void; placeholder?: string;
}) {
  const [text, setText] = useState(values.join(', '));
  return <label className="admin-field"><span>{label}</span><input className={inputClass} value={text} placeholder={placeholder}
    onChange={e=>{const raw=e.target.value;setText(raw);onChange(raw.split(',').map(v=>v.trim()).filter(Boolean));}}/></label>;
}

function UploadField({ label, value, onChange, hint = 'Drop an image, video, GLB/GLTF model or PDF here', accept = ACCEPT }: {
  label: string; value: string; onChange: (value:string)=>void; hint?: string; accept?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function handle(file?: File) {
    if (!file) return;
    try {setBusy(true);setError('');onChange(await uploadFile(file));}
    catch(e){setError((e as Error).message);}finally{setBusy(false);}
  }
  function drop(e: DragEvent<HTMLDivElement>) {e.preventDefault();void handle(e.dataTransfer.files[0]);}
  return <div className="admin-field"><span>{label}</span>
    <div className={`upload-zone ${busy?'upload-busy':''}`} onDragOver={e=>e.preventDefault()} onDrop={drop}>
      <Upload size={18}/><span>{busy?'Uploading…':hint}</span>
      <label className="upload-button">SELECT FILE<input hidden type="file" accept={accept} disabled={busy} onChange={(e:ChangeEvent<HTMLInputElement>)=>{void handle(e.target.files?.[0]);e.target.value='';}}/></label>
    </div>
    {error && <small className="error-message">{error}</small>}
    <input className={inputClass} value={value} placeholder="Or paste an existing HTTPS media URL" onChange={e=>onChange(e.target.value)}/>
    {value && <small className="upload-complete"><Check size={13}/> Media URL set</small>}
  </div>;
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to,0,item);
  return copy;
}

function MediaEditor({ media, onChange }: { media: ProjectMedia[]; onChange: (value:ProjectMedia[])=>void }) {
  const add = (type: MediaType) => onChange([...media,{ id: crypto.randomUUID(), type, title:'', caption:'', url:'', posterUrl:'', beforeUrl:'', afterUrl:'', embedUrl:'' }]);
  const patch = (id:string, p:Partial<ProjectMedia>)=>onChange(media.map(m=>m.id===id?{...m,...p}:m));
  return <div className="admin-field"><span>Project media blocks <small>— add as many as needed; order them with arrows</small></span>
    <div className="add-media-row">{mediaOptions.map(o=><button className="chip-button" type="button" key={o.type} onClick={()=>add(o.type)}><Plus size={13}/>{o.title}</button>)}</div>
    {media.map((m,index)=><div className="media-editor" key={m.id}>
      <div className="media-editor-top"><strong>{index+1}. {mediaOptions.find(o=>o.type===m.type)?.title}</strong><div className="small-actions">
        <button title="Move media up" onClick={()=>onChange(move(media,index,index-1))} disabled={index===0}><ArrowUp size={15}/></button>
        <button title="Move media down" onClick={()=>onChange(move(media,index,index+1))} disabled={index===media.length-1}><ArrowDown size={15}/></button>
        <button title="Remove media" className="danger" onClick={()=>onChange(media.filter(item=>item.id!==m.id))}><Trash2 size={15}/></button>
      </div></div>
      <div className="admin-two-col"><Field label="Block title" value={m.title} onChange={v=>patch(m.id,{title:v})} placeholder="e.g. Compositing breakdown"/>
        <Field label="Caption" value={m.caption} onChange={v=>patch(m.id,{caption:v})} placeholder="Describe what we are seeing"/></div>
      {(m.type==='image'||m.type==='model'||m.type==='video') && <UploadField label={m.type==='video'?'Video URL / file':m.type==='model'?'3D model .glb / .gltf':'Image / render'} value={m.url||''} onChange={v=>patch(m.id,{url:v})} hint={m.type==='video'?'Upload MP4/WebM under 45MB, or paste a YouTube/Vimeo URL':m.type==='model'?'Upload .glb (preferred) or self-contained .gltf':'Drag & drop a full-resolution image'}/>}
      {m.type==='video' && <UploadField label="Optional video poster" accept="image/*" value={m.posterUrl||''} onChange={v=>patch(m.id,{posterUrl:v})} hint="A poster is shown before playback"/>}
      {m.type==='compare' && <div className="admin-two-col"><UploadField label="BEFORE image" accept="image/*" value={m.beforeUrl||''} onChange={v=>patch(m.id,{beforeUrl:v})} hint="Raw plate / wireframe"/><UploadField label="AFTER image" accept="image/*" value={m.afterUrl||''} onChange={v=>patch(m.id,{afterUrl:v})} hint="Final composite / render"/></div>}
      {m.type==='embed' && <Field label="HTTPS embed URL" value={m.embedUrl||''} onChange={v=>patch(m.id,{embedUrl:v})} placeholder="https://sketchfab.com/models/YOUR-MODEL-ID/embed" help="Only trusted Sketchfab or Marmoset embeds are displayed."/>}
    </div>)}
    {media.length===0 && <div className="editor-empty">No media yet. Add an image, video, model or comparison block.</div>}
  </div>;
}

function ProjectEditor({ initial, exists, onClose, onSaved }: {
  initial: EditableProject; exists: boolean; onClose:()=>void; onSaved:()=>Promise<void>;
}) {
  const [draft, setDraft] = useState<EditableProject>(initial);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const patch = (value: Partial<EditableProject>)=>setDraft(p=>({...p,...value}));
  async function save(status: ProjectStatus) {
    if (!draft.title.trim()) {setMessage('A project title is required.');return;}
    const slug = slugify(draft.slug || draft.title);
    if (!slug) {setMessage('Enter a valid project slug.');return;}
    if (status==='published' && !draft.cover_url) {setMessage('Add a cover image before publishing.');return;}
    try {
      setBusy(true);setMessage('');
      await saveProject({...draft, slug, status},exists);
      await onSaved();
    } catch(e){setMessage((e as Error).message);}finally{setBusy(false);}
  }
  return <div className="editor-layout"><div className="editor-titlebar"><button className="text-action" onClick={onClose}><ArrowLeft size={16}/> ALL PROJECTS</button>
    <div className="editor-top-actions"><button className="button-quiet" onClick={()=>setPreview(!preview)}>{preview?<EyeOff size={15}/>:<Eye size={15}/>} {preview?'CLOSE PREVIEW':'PREVIEW DRAFT'}</button></div></div>
    {preview ? <div className="admin-preview"><div className="preview-banner">UNPUBLISHED LOCAL PREVIEW — ONLY YOU CAN SEE THIS EDITING STATE</div><ProjectDetail project={{...draft,slug:slugify(draft.slug||draft.title)}} preview/></div>
    : <div className="editor-form"><div className="editor-intro"><span className="tiny-overline">{exists?'EDIT PROJECT':'NEW PROJECT'}</span><h2>{draft.title||'Untitled project'}</h2><span className={`status status-${draft.status}`}>{draft.status}</span></div>
      <section className="admin-panel"><h3>Project information</h3><div className="admin-two-col"><Field label="Project title *" value={draft.title} onChange={v=>patch({title:v, slug:(!exists && (!draft.slug || draft.slug===slugify(draft.title))) ? slugify(v):draft.slug})} placeholder="e.g. Signal Lost"/><Field label="URL slug" value={draft.slug} onChange={v=>patch({slug:slugify(v)})} placeholder="signal-lost" help="Used in the shareable project link"/></div>
        <Field label="Short subtitle" value={draft.subtitle} onChange={v=>patch({subtitle:v})} placeholder="An atmospheric 3D environment study"/>
        <div className="admin-two-col"><label className="admin-field"><span>Category</span><select className={inputClass} value={draft.category} onChange={e=>patch({category:e.target.value as EditableProject['category']})}><option>3D</option><option>VFX</option><option>Motion</option><option>Breakdown</option></select></label>
        <label className="admin-field"><span>Featured project?</span><label className="inline-check"><input type="checkbox" checked={draft.featured} onChange={e=>patch({featured:e.target.checked})}/> Highlight on your portfolio</label></label></div>
        <div className="admin-two-col"><CsvField label="Software badges (comma separated)" values={draft.software} onChange={v=>patch({software:v})} placeholder="Blender, After Effects"/><CsvField label="Role tags (comma separated)" values={draft.roles} onChange={v=>patch({roles:v})} placeholder="Modelling, Lighting, Compositing"/></div>
        <UploadField label="Cover image * required for publishing" accept="image/*" hint="Drag a full-resolution hero render here" value={draft.cover_url} onChange={v=>patch({cover_url:v})}/>
      </section>
      <section className="admin-panel"><h3>Case study narrative</h3><Field label="Overview" value={draft.overview} onChange={v=>patch({overview:v})} multiline rows={4} placeholder="What is the project about and what did you personally create?"/>
        <Field label="Challenge" value={draft.challenge} onChange={v=>patch({challenge:v})} multiline placeholder="What creative or technical problem did you solve?"/>
        <Field label="Process" value={draft.process} onChange={v=>patch({process:v})} multiline rows={5} placeholder="Modelling, lighting, rendering, simulations, compositing…"/>
        <Field label="Result" value={draft.result} onChange={v=>patch({result:v})} multiline placeholder="What did you learn or achieve?"/>
      </section>
      <section className="admin-panel"><h3>Media & visual breakdowns</h3><MediaEditor media={draft.media} onChange={media=>patch({media})}/></section>
    </div>}
    <div className="editor-savebar"><span className="form-message" role="status">{message}</span><div>
      <button disabled={busy} className="button-quiet" onClick={()=>void save('draft')}><Save size={16}/> {draft.status==='published'?'UNPUBLISH / SAVE DRAFT':'SAVE DRAFT'}</button>
      <button disabled={busy} className="button-primary" onClick={()=>void save('published')}>{busy?<LoaderCircle size={16} className="spin"/>:<Check size={16}/>} {draft.status==='published'?'SAVE PUBLISHED PROJECT':'PUBLISH NOW'}</button>
    </div></div>
  </div>;
}

function SettingsEditor({ initial, onSaved }: { initial:SiteSettings; onSaved:()=>Promise<void> }) {
  const [draft, setDraft] = useState<SiteSettings>(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const patch = (p:Partial<SiteSettings>)=>setDraft(d=>({...d,...p}));
  const addTestimonial = ()=>patch({testimonials:[...draft.testimonials,{id:crypto.randomUUID(),quote:'',name:'',role:''}]});
  const editTestimonial = (id:string,p:Partial<Testimonial>)=>patch({testimonials:draft.testimonials.map(t=>t.id===id?{...t,...p}:t)});
  async function save(e:FormEvent) {e.preventDefault();try{setBusy(true);setMessage('');await saveSettings(draft);setMessage('Site settings saved. Reload the public page to see updates.');await onSaved();}catch(err){setMessage((err as Error).message);}finally{setBusy(false);}}
  return <form className="editor-form" onSubmit={e=>void save(e)}><div className="editor-intro"><span className="tiny-overline">BRAND & CONTENT</span><h2>Site settings</h2><p>Edit the homepage without opening code.</p></div>
    <section className="admin-panel"><h3>Identity & hero</h3><Field label="Artist / portfolio brand" value={draft.brand_name} onChange={v=>patch({brand_name:v})}/>
      <Field label="Eyebrow / professional role" value={draft.hero_eyebrow} onChange={v=>patch({hero_eyebrow:v})}/>
      <Field label="Main hero headline" value={draft.hero_title} onChange={v=>patch({hero_title:v})}/>
      <Field label="Hero introduction" value={draft.hero_intro} onChange={v=>patch({hero_intro:v})} multiline/>
      <UploadField label="Showreel / hero video" value={draft.showreel_url} onChange={v=>patch({showreel_url:v})} hint="Upload an MP4/WebM under 45MB or paste YouTube/Vimeo URL"/>
      <UploadField label="Showreel poster (optional)" accept="image/*" value={draft.showreel_poster_url} onChange={v=>patch({showreel_poster_url:v})} hint="Poster image for video player"/>
    </section>
    <section className="admin-panel"><h3>About & skills</h3><Field label="About me" value={draft.about} onChange={v=>patch({about:v})} multiline rows={6}/>
      <CsvField label="Skills / software (comma separated)" values={draft.skills} onChange={v=>patch({skills:v})}/>
      <UploadField label="Resume / CV link" accept="application/pdf,.pdf" value={draft.resume_url} onChange={v=>patch({resume_url:v})} hint="Upload a PDF or paste your resume URL"/>
    </section>
    <section className="admin-panel"><h3>Contact & profiles</h3><Field label="Public contact email" value={draft.contact_email} onChange={v=>patch({contact_email:v})} placeholder="hello@example.com"/>
      <Field label="LinkedIn HTTPS URL" value={draft.linkedin_url} onChange={v=>patch({linkedin_url:v})}/><Field label="ArtStation HTTPS URL" value={draft.artstation_url} onChange={v=>patch({artstation_url:v})}/>
    </section>
    <section className="admin-panel"><div className="panel-title-row"><h3>Testimonials</h3><button className="chip-button" type="button" onClick={addTestimonial}><Plus size={14}/> ADD TESTIMONIAL</button></div>
      {draft.testimonials.length===0 && <p className="editor-empty">No testimonials yet. This section shows an honest placeholder until you add one.</p>}
      {draft.testimonials.map((t,i)=><div className="testimonial-editor" key={t.id}><div className="panel-title-row"><strong>Testimonial {i+1}</strong><button type="button" className="small-danger" onClick={()=>patch({testimonials:draft.testimonials.filter(x=>x.id!==t.id)})}><Trash2 size={15}/> Remove</button></div>
        <Field label="Quote" multiline value={t.quote} onChange={v=>editTestimonial(t.id,{quote:v})}/><div className="admin-two-col"><Field label="Name" value={t.name} onChange={v=>editTestimonial(t.id,{name:v})}/><Field label="Role / company" value={t.role} onChange={v=>editTestimonial(t.id,{role:v})}/></div></div>)}
    </section>
    <div className="editor-savebar"><span className="form-message" role="status">{message}</span><button className="button-primary" type="submit" disabled={busy}>{busy?<LoaderCircle size={16} className="spin"/>:<Save size={16}/>} SAVE SITE SETTINGS</button></div>
  </form>;
}

export default function Admin() {
  const [access, setAccess] = useState<'checking'|'login'|'denied'|'approved'>('checking');
  const [authError, setAuthError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [view, setView] = useState<'projects'|'settings'>('projects');
  const [editing, setEditing] = useState<{draft:EditableProject;exists:boolean}|null>(null);
  const [listMessage, setListMessage] = useState('');
  const [dataBusy, setDataBusy] = useState(false);
  const [dragId, setDragId] = useState<string|null>(null);

  const verify = useCallback(async () => {
    if (!supabase) {setAccess('denied');return;}
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {setAccess('login');return;}
    const { data: admin, error: membershipError } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
    setAccess(membershipError || !admin ? 'denied':'approved');
  },[]);
  useEffect(() => {
    void verify();
    const { data } = supabase?.auth.onAuthStateChange(()=>{window.setTimeout(()=>{void verify();},0);}) ?? { data: { subscription: { unsubscribe: ()=>{} } } };
    return ()=>data.subscription.unsubscribe();
  },[verify]);
  const refresh = useCallback(async () => {
    const [p,s] = await Promise.all([loadProjects(true),loadSettings()]);setProjects(p);setSettings(s);
  },[]);
  useEffect(()=>{if(access==='approved')void refresh().catch(e=>setListMessage((e as Error).message));},[access,refresh]);
  async function signIn(e:FormEvent) {
    e.preventDefault();if(!supabase)return;
    try {setLoginBusy(true);setAuthError('');const { error }=await supabase.auth.signInWithPassword({email,password});if(error)throw error;await verify();}
    catch(e){setAuthError((e as Error).message);}finally{setLoginBusy(false);}
  }
  async function signOut(){await supabase?.auth.signOut();setAccess('login');setEditing(null);}
  async function reorder(reordered:Project[]){try{setDataBusy(true);setListMessage('');setProjects(reordered);await saveProjectOrder(reordered);setListMessage('Order saved. Your public gallery now uses this order.');}catch(e){setListMessage((e as Error).message);await refresh();}finally{setDataBusy(false);}}
  async function remove(p:Project){if(!window.confirm(`Delete “${p.title}” permanently? Uploaded files are NOT automatically deleted.`))return;
    try {setDataBusy(true);setListMessage('');await deleteProject(p.id);await refresh();setListMessage('Project deleted.');}catch(e){setListMessage((e as Error).message);}finally{setDataBusy(false);}}
  const onSaved = async()=>{await refresh();setEditing(null);setListMessage('Project saved successfully. Published changes are live immediately.');};
  const setupNeeded = !configured;
  if (setupNeeded) return <div className="admin-auth-page"><div className="auth-card"><span className="admin-logo">D<span>.</span></span><span className="tiny-overline">DIGITALKIWI CMS</span><h1>Connect your backend.</h1><p>Before the admin can save projects, create a Supabase project, run the supplied SQL, and fill in <code>.env.local</code>. Follow the included README for exact steps.</p><a className="button-primary" href={homeUrl()}>BACK TO SITE <ArrowRight size={16}/></a></div></div>;
  if (access==='checking') return <div className="admin-auth-page"><LoaderCircle className="spin"/> Verifying access…</div>;
  if (access==='denied') return <div className="admin-auth-page"><div className="auth-card"><ShieldCheck size={32}/><h1>Administrator access required.</h1><p>Your account is not listed in the <code>admin_users</code> table. Use the SQL setup guide to grant yourself access.</p><button className="button-quiet" onClick={()=>void signOut()}>SIGN OUT</button></div></div>;
  if (access==='login') return <div className="admin-auth-page"><form className="auth-card" onSubmit={e=>void signIn(e)}><span className="admin-logo">D<span>.</span></span><span className="tiny-overline">PRIVATE CONTENT STUDIO</span><h1>Welcome back.</h1><p>Sign in with your administrator account to manage your portfolio.</p>
    <label className="admin-field"><span>Email</span><input className={inputClass} type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
    <label className="admin-field"><span>Password</span><input className={inputClass} type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
    {authError && <p className="error-message" role="alert">{authError}</p>}<button className="button-primary" disabled={loginBusy} type="submit">{loginBusy?'SIGNING IN…':'SIGN IN SECURELY'} <ArrowRight size={16}/></button><a href={homeUrl()} className="auth-back">← Return to portfolio</a></form></div>;
  return <div className="admin-app"><aside className="admin-sidebar"><a className="brand" href={homeUrl()}><span className="brand-mark">D<span>.</span></span><span>DIGITALKIWI</span></a><div className="admin-sidebar-label">CONTENT STUDIO</div>
    <button className={view==='projects'?'side-active':''} onClick={()=>{setView('projects');setEditing(null);}}><FilePlus2 size={18}/> Projects <span>{projects.length}</span></button>
    <button className={view==='settings'?'side-active':''} onClick={()=>{setView('settings');setEditing(null);}}><ImagePlus size={18}/> Site settings <ChevronDown size={14}/></button>
    <div className="sidebar-bottom"><a href={homeUrl()} target="_blank" rel="noreferrer">VIEW LIVE SITE <ArrowRight size={15}/></a><button onClick={()=>void signOut()}><LogOut size={17}/> Sign out</button></div>
  </aside>
  <main className="admin-main"><header className="admin-topbar"><span>STUDIO / {view.toUpperCase()}{editing?' / EDIT':''}</span><span className="secure-status"><ShieldCheck size={14}/> SECURE ADMIN</span></header>
    {view==='settings' ? <SettingsEditor initial={settings} onSaved={refresh}/> : editing ? <ProjectEditor key={editing.draft.id} initial={editing.draft} exists={editing.exists} onClose={()=>setEditing(null)} onSaved={onSaved}/> :
      <div className="admin-list"><div className="admin-list-heading"><div><span className="tiny-overline">PORTFOLIO LIBRARY</span><h1>Your projects<span className="blue-point">.</span></h1><p>Add, arrange, preview and publish your work—no code changes.</p></div>
        <button className="button-primary" onClick={()=>setEditing({draft:newProject(projects.length),exists:false})}><Plus size={17}/> NEW PROJECT</button></div>
        {listMessage && <p className="list-notice" role="status">{listMessage}</p>}
        <div className="admin-guide"><GripVertical size={19}/><p><strong>Reorder by dragging</strong> or use the arrow buttons. Changes are saved to your live portfolio automatically.</p></div>
        <div className="admin-project-list">
          {projects.length===0 && <div className="admin-zero-state"><FilePlus2 size={30}/><h3>Ready for your first project.</h3><p>Start with a draft, upload your strongest render, then preview before you publish.</p><button className="button-primary" onClick={()=>setEditing({draft:newProject(0),exists:false})}>CREATE FIRST PROJECT</button></div>}
          {projects.map((p,index)=><div className="admin-project-row" key={p.id} draggable={!dataBusy} onDragStart={e=>{setDragId(p.id);e.dataTransfer.effectAllowed='move';}} onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='move';}} onDrop={e=>{e.preventDefault();if(!dragId||dragId===p.id)return;const start=projects.findIndex(x=>x.id===dragId);void reorder(move(projects,start,index));setDragId(null);}} onDragEnd={()=>setDragId(null)}>
            <GripVertical size={17} className="drag-handle"/><div className="admin-project-thumb">{p.cover_url?<img src={p.cover_url} alt=""/>:<span>DK.</span>}</div>
            <div className="admin-project-info"><strong>{p.title}</strong><span>{p.category} · {p.software.join(', ')}</span><small>{p.slug}</small></div>
            <span className={`status status-${p.status}`}>{p.status}</span>
            <div className="row-actions"><button title="Move up" disabled={dataBusy||index===0} onClick={()=>void reorder(move(projects,index,index-1))}><ArrowUp size={16}/></button><button title="Move down" disabled={dataBusy||index===projects.length-1} onClick={()=>void reorder(move(projects,index,index+1))}><ArrowDown size={16}/></button>
              {p.status==='published' && <a title="View live project" href={projectUrl(p.slug)} target="_blank" rel="noreferrer"><Eye size={16}/></a>}
              <button className="row-edit" onClick={()=>setEditing({draft:p,exists:true})}>EDIT <ArrowRight size={15}/></button><button className="row-delete" title="Delete project" disabled={dataBusy} onClick={()=>void remove(p)}><Trash2 size={16}/></button></div>
          </div>)}
        </div>
        <div className="admin-footer-note">Drafts are only visible to authorised administrators in the editor. Public media links may still be accessible if shared.</div>
      </div>}
  </main></div>;
}
