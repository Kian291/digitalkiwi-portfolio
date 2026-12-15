# Digitalkiwi — showcase redesign

This version adapts the **cinematic, showreel-first, high-impact layout language** of the portfolio reference https://michosu.com/ into an original Digitalkiwi design. It does not copy artwork, logos, video footage, text, code, or proprietary assets from the reference.

## What's new

- Full-width, oversized `DIGITALKIWI.` wordmark with electric-blue punctuation.
- Simplified primary navigation: Showcase, Projects, Breakdowns, Experience, Contact.
- Movie-like reel area; automatically displays the admin-managed showreel once configured.
- Feature-led projects area; admin **Featured** flag controls which projects appear in the spotlight.
- Separate More Projects archive with filters for published project categories.
- Automatically extracted before/after comparison sliders from published project media blocks.
- Editorial Experience, Skills, Testimonials and Contact sections; populated from existing admin Site Settings.
- Scroll-reveal transitions with reduced-motion support.
- Matching editorial styling for public project case-study pages; admin draft previews keep their functional editing layout.
- Responsive typography and media layouts. Cover images are always shown with `object-fit: contain` and are never cropped.

## What's unchanged

- GitHub Pages + Supabase architecture and secure `/admin/` publishing workflow.
- Create/edit/delete, drafts and publish/unpublish, drag ordering, and media uploads.
- Project case-study pages, native 3D model viewer, external viewer embeds and media support.
- Site Settings and contact/social/resume information managed without editing code.

## Where to begin

1. Open the extracted folder in VS Code.
2. Run `npm install`, then `npm run dev`.
3. View `http://localhost:5173/` to inspect the redesigned public homepage.
4. Follow the original `README.md` for one-time Supabase and GitHub Pages setup.
5. Use `http://localhost:5173/admin/` to sign in, publish a project and assign a project as **Featured**. The homepage updates without source-code changes.
6. Enter a showreel URL and your contact information in **Site Settings**. These update on the public homepage.

### Notes

- The demo cards are clearly marked as placeholders and do not represent finished Digitalkiwi work.
- The animated hero placeholder remains until you provide your own showreel URL.
- Use paired, aligned before/after imagery in project media blocks for best results.
- Avoid uploading NDA-protected client assets to a public Supabase storage bucket. See `README.md`.
