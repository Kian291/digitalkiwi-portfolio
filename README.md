# DIGITALKIWI — 3D Generalist & VFX Artist Portfolio

A complete **React + TypeScript + Vite** portfolio starter, built for **GitHub Pages** with a genuine browser-based **admin dashboard** powered by **Supabase**. Once connected, you can publish and reorder projects **without changing code or redeploying**.

**Designed for:** Digitalkiwi — Blender, After Effects, 3D, VFX, renders, showreels, breakdowns.

## Featured redesign — cinematic Showcase

This edition includes a revised homepage inspired by the immersive, reel-first presentation at https://michosu.com/, while using original Digitalkiwi branding and artwork placeholders. See `DESIGN-UPDATE.md` for the visual changes and editor mapping. All original admin, database and deployment features remain.

## Features

- Cinematic dark, showreel-first editorial design, electric-blue `#5AA9FF` accent; mobile-responsive.
- Public sections: Showreel, Selected Work (category filters), Breakdowns, About & Resume, Skills, Testimonials and Contact.
- Admin login at `/admin/`, no public signup form; only manually approved accounts may edit.
- Add, edit, delete, drag-reorder, move up/down, draft, unpublished preview, publish/unpublish.
- Edit hero copy, showreel link, bio, skills, CV, contact links and testimonials.
- Drag-and-drop uploading for images, videos, `.glb` / self-contained `.gltf` models and PDF CVs.
- Native 3D GLB/GLTF viewer with orbit controls, studio/soft lighting and wireframe toggle; Sketchfab/Marmoset embeds.
- Before/after comparison slider, YouTube/Vimeo or direct MP4/WebM video player.
- `object-fit: contain` on image/render surfaces: original aspect ratios are preserved, never cropped.
- Lazy loading for project thumbnails, image assets, iframe media and the optional heavy 3D viewer bundle.
- New published content is fetched live from Supabase; no GitHub rebuild needed.

## The architecture, and why it matters

GitHub Pages hosts **static files only**. A secure `/admin` **cannot store or protect data on GitHub Pages by itself**. This starter hosts the frontend on GitHub Pages and delegates actual auth, database and uploads to Supabase. Row Level Security (RLS) is enforced in PostgreSQL and Supabase Storage — not just by hiding the admin page.

- **Public app:** GitHub Pages → React UI → published data from Supabase.
- **Admin:** GitHub Pages `/admin/` → Supabase Auth → `admin_users` authorization → protected database/storage writes.
- **3D viewer:** React Three Fiber and Drei, dynamically imported on model project blocks.
- **Project URLs:** `/project/?slug=my-project` — actual static HTML page at `/project/`, so reloads work on GitHub Pages without an SPA 404 fallback.
- **Base URL:** configured at build time for `https://USERNAME.github.io/REPO/`. Custom domain sites use `/`.

### Important free-tier restrictions

Supabase's free tier currently offers approximately **1 GB file storage**, a **50 MB per-file upload ceiling**, and limited bandwidth. This project enforces a **45 MB app upload limit** for headroom. For 4K showreels or larger projects, host videos on **Vimeo/YouTube** and paste their URLs into the admin instead of uploading huge MP4s. Public media in this starter uses a **public storage bucket**: *unpublished draft project metadata is private*, but a draft's individual uploaded file is accessible to anyone who somehow obtains its exact media URL. Do not upload confidential client plates/assets into this bucket.

Supabase free projects may pause after a period of inactivity. Check Supabase's current free-plan terms and use small, compressed media when possible.

## Step 1 — Install what you need

1. Install **Visual Studio Code** (VS Code) from https://code.visualstudio.com/.
2. Install **Node.js 22 LTS or a compatible current LTS** from https://nodejs.org/.
3. Make a free GitHub account at https://github.com/ if you don't have one.
4. Make a free Supabase account at https://supabase.com/.
5. Extract `digitalkiwi-portfolio.zip` into a folder; choose **File → Open Folder…** in VS Code.
6. Open **Terminal → New Terminal** in VS Code.

Verify versions:

```bash
node -v
npm -v
```

Install website dependencies (one-time):

```bash
npm install
```

> The provided ZIP doesn't include `node_modules` to keep it small. Running `npm install` downloads dependencies and generates `package-lock.json`. Commit that lockfile to Git for more reproducible builds. The GitHub Actions workflow uses `npm install` so it also works when the lockfile hasn't been committed yet; once you have a lockfile, you may change it to `npm ci`.

## Step 2 — Create your Supabase backend

1. Go to https://supabase.com/dashboard and create a new project on the Free plan.
2. Open **SQL Editor → New query**.
3. Open `supabase/setup.sql` in VS Code; copy **all** the SQL into Supabase SQL Editor and click **Run**.
4. This creates `projects`, `site_settings`, `admin_users`, protected permissions, and a `portfolio-media` storage bucket.
5. In **Authentication → Users**, create your admin user with your real email and a **strong password**. Depending on the current Supabase dashboard, this may be labelled **Add user → Create new user**. Do not share this password.
6. After the account exists, run a **separate SQL statement** in SQL Editor, replacing the email with your admin account's email:

```sql
insert into public.admin_users(user_id)
select id from auth.users where email = 'YOUR-REAL-ADMIN-EMAIL@example.com'
on conflict (user_id) do nothing;
```

7. Verify that one row appears in **Table Editor → admin_users**. This manual whitelist is what grants permissions. Signing up for Supabase does *not* automatically make someone a portfolio administrator.
8. For a private single-admin site, disable public user signup in the Supabase Auth configuration where available; there is deliberately **no signup form on the website**.

> The file `supabase/setup.sql` is intended to be executed in your Supabase project as the SQL Editor's trusted owner. Never paste it into the browser console.

## Step 3 — Connect the app locally

1. In Supabase, open **Project Settings → API** (the exact menu may be called *API Keys*).
2. Copy the **Project URL** and **publishable/anon key** (NOT the `service_role` secret).
3. In VS Code, duplicate `.env.example` and name the copy `.env.local`.
4. Replace the placeholders with your own values. Keep `VITE_BASE_PATH=/` for local development.

Example (fake values):

```dotenv
VITE_SUPABASE_URL=https://EXAMPLE.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
VITE_BASE_PATH=/
```

**Never** place a Supabase secret/service-role key in `VITE_*` variables. Vite environment values are included in the public browser bundle. The publishable/anon key is public by design, and RLS provides actual protection.

Run the local server:

```bash
npm run dev
```

Then open:

- **Public portfolio:** http://localhost:5173/
- **Project editor:** http://localhost:5173/admin/

The default site includes portfolio-branded placeholder artwork while Supabase is unconfigured. After configuration, your live project gallery will start empty until you publish your first real project.

## Step 4 — Add your first project without touching code

1. Open `/admin/` on your local site and sign in as the approved admin.
2. Select **New Project**.
3. Enter a title (e.g. *Signal Lost*), subtitle, category, software (Blender, After Effects) and roles (Lighting, Compositing, etc.).
4. Upload a **cover image** by dragging a file into the upload zone or selecting a file.
5. Write a short overview and, if you have them, the challenge/process/result narrative.
6. Select **+ Image / Render**, **+ Video / Breakdown**, **+ Before / After Slider**, **+ Interactive GLB / GLTF**, or **+ Sketchfab / Marmoset** to append content blocks.
7. Within each block, upload the file or paste a supported HTTPS URL. Use media up/down buttons to reorder the case study.
8. Select **Save Draft**. Your draft isn't shown in the public gallery.
9. Select **Preview Draft** and review the case-study layout; the preview stays in the admin browser only.
10. Select **Publish Now** when happy. Public visitors will now see it in Selected Work (and Breakdowns if it has video/comparison media).
11. Return to the project list and **drag projects to reorder**, or use the up/down arrow buttons on mobile.
12. To hide a project later, edit it and select **Unpublish / Save Draft**. To edit the homepage, use **Site Settings**.

**No code edits, Git commands or redeployments are needed for steps 1–12 after the backend is connected.**

### Media tips

- Upload `.glb` for the most portable 3D experience. A `.gltf` must be self-contained (embedded textures/data or publicly accessible dependencies).
- For Sketchfab, use an iframe URL like `https://sketchfab.com/models/MODEL_ID/embed` (not a normal edit page).
- For Marmoset, provide a trusted `.marmoset.co` embed URL. Model Viewer is interactive; no media conversion is performed by the portfolio.
- For large breakdown videos, use a YouTube or Vimeo URL. Videos can be hosted externally and don't count against the Supabase storage quota.
- Use optimized **WebP or AVIF** cover images, ideally under 1–2 MB. High-res originals in case studies remain uncropped (`object-fit: contain`).
- A comparison slider works best with *before* and *after* images at identical dimensions/registration.
- For client material, check licence, NDA and permission before uploading.

## Step 5 — Deploy to free GitHub Pages

1. Create a **public** GitHub repository named something like `digitalkiwi-portfolio`.
2. In VS Code Terminal (inside the extracted project):

```bash
git init
git add .
git commit -m "Launch Digitalkiwi portfolio"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/digitalkiwi-portfolio.git
git push -u origin main
```

If you're new to Git, VS Code's **Source Control → Publish to GitHub** is an alternative to these commands.

3. In GitHub repo **Settings → Secrets and variables → Actions → Variables**, add:
   - `VITE_SUPABASE_URL` = your Supabase project URL.
   - `VITE_SUPABASE_ANON_KEY` = your Supabase publishable/anon key.
   - Optional: `VITE_BASE_PATH` = `/` only if using a root Pages repository (`YOUR-USERNAME.github.io`) or custom domain. **For a normal project repository, leave unset.**
4. In GitHub repo **Settings → Pages → Build and deployment**, choose **GitHub Actions**.
5. Open the **Actions** tab and run **Deploy Digitalkiwi to GitHub Pages** if necessary; new pushes to `main` also trigger it.
6. Your site becomes available at `https://YOUR-USERNAME.github.io/digitalkiwi-portfolio/` and the admin at `https://YOUR-USERNAME.github.io/digitalkiwi-portfolio/admin/`.
7. To use custom domains later, follow GitHub Pages domain instructions and set `VITE_BASE_PATH=/`.
8. Test public pages in a logged-out browser/incognito window; check mobile layout and play the videos and model viewers.

**Why Actions variables instead of secrets?** Both variables are public at build time; never put the `service_role` key in either. Your email/password are entered securely in the admin login (via Supabase Auth) and not stored in project source.

### Deployment troubleshooting

- **Blank page on GitHub Pages:** check `VITE_BASE_PATH` — for a repo named `digitalkiwi-portfolio`, it should be `/digitalkiwi-portfolio/` (the workflow sets this automatically).
- **Admin says “Connect your backend”:** check your GitHub Actions variables; they must be set before the build.
- **Cannot login:** confirm you've created a Supabase Auth user and added their ID to `admin_users`.
- **Permission denied when saving/uploading:** check `supabase/setup.sql` completed and that you are an approved administrator.
- **Upload exceeds file limit:** compress the file or host large videos externally.
- **Model doesn't render:** use a valid self-contained GLB with accessible textures; external GLTF dependencies must be reachable and permit cross-origin requests.
- **Video won't play from external URL:** use a direct MP4/WebM URL or a standard YouTube/Vimeo watch URL.
- **Public site has no work:** publish a project. Drafts are intentionally not public.

## Directory structure

```text
digitalkiwi-portfolio/
├── .github/workflows/deploy.yml       GitHub Pages build and deployment
├── .env.example                       Safe template for Supabase configuration
├── .gitignore
├── index.html                         Public homepage entry
├── admin/index.html                   /admin/ entry (real page, refresh-safe)
├── project/index.html                 /project/?slug=... entry
├── package.json                       React/3D/Supabase dependencies
├── tsconfig.json
├── vite.config.ts                     Multi-page static build + base path
├── supabase/setup.sql                 Database schema, RLS and storage rules
└── src/
    ├── main.tsx                       Entrypoint / route switch
    ├── lib/
    │   ├── types.ts                   TypeScript project / media schemas
    │   ├── seed.ts                    Default content and demo placeholders
    │   ├── supabase.ts                Supabase browser client
    │   ├── api.ts                     Read/write publishing functions
    │   └── urls.ts                    Project links and safe embed URLs
    ├── components/
    │   ├── SiteChrome.tsx             Header, footer, badges and demo art
    │   ├── ProjectCard.tsx            Project gallery cards
    │   ├── Media.tsx                  Images, videos, before/after, embeds
    │   └── ModelViewer.tsx            Native 3D viewer, lighting/wireframe
    ├── pages/
    │   ├── Home.tsx                   Full public homepage
    │   ├── Project.tsx                Project case-study page and preview
    │   └── Admin.tsx                  Protected dashboard + all admin forms
    └── styles/
        ├── main.css                  Shared component and admin styles
        └── showcase.css              Updated cinematic homepage design
```

## Security and maintenance notes

- **Login alone isn't enough:** the admin whitelist + Supabase RLS are what prevent unauthorised writes.
- Only **published rows** can be read by anonymous visitors. The frontend checks admin status for a good user experience; real security is enforced in the database and storage policies.
- Draft media URLs are publicly accessible by URL. For NDA-protected work use a separate private bucket and expiring signed URLs; that feature is not part of this starter.
- Project deletion does not automatically delete previously uploaded storage objects. Remove unused files manually in the Supabase Storage dashboard to avoid storage bloat.
- This starter doesn't implement image conversion, video transcoding, automatic backups, analytics, custom domains or a contact-form backend. For contact, use `mailto:` to avoid spam-prone unauthenticated forms.
- **Accessibility/performance:** a focusable comparison slider, alt text, lazy media, responsive layouts, reduced-motion handling. Always test with your own real content and devices.
- There are intentionally **no fictional testimonials, false client logos or fabricated completed projects**. The demo work is clearly labelled as placeholder content when not connected.

## Official references

- GitHub Pages: https://docs.github.com/en/pages
- Vite static deployment: https://vite.dev/guide/static-deploy
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase storage security: https://supabase.com/docs/guides/storage/security/access-control
- Supabase storage limits: https://supabase.com/docs/guides/storage/uploads/file-limits
