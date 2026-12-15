# Digitalkiwi — First Launch Checklist

## Before you begin

You will need VS Code, Node.js, a GitHub account and a Supabase account. The public site uses React/Vite. The `/admin/` dashboard uses Supabase Auth + PostgreSQL + Storage.

## Do these steps once

- [ ] **Extract ZIP** and open the folder in VS Code.
- [ ] **Install** using `npm install` in VS Code's terminal.
- [ ] **Create Supabase free project** on https://supabase.com/dashboard.
- [ ] **Run `supabase/setup.sql`** in Supabase SQL Editor.
- [ ] **Create your admin user** under Supabase Authentication → Users.
- [ ] **Whitelist that user's email** by running this SQL (replace address):

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = 'you@example.com'
on conflict (user_id) do nothing;
```

- [ ] **Make `.env.local`** by copying `.env.example`. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with your Supabase project URL and public/anon key.
- [ ] **Start** with `npm run dev`.
- [ ] **Visit** http://localhost:5173/admin/ and log in.
- [ ] **Create a project:** upload cover → fill title/overview → save draft → preview → publish.
- [ ] **Edit homepage** from Admin → Site Settings. Add your own contact email.
- [ ] **Create GitHub repository**, push code, set GitHub Actions variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- [ ] **Enable GitHub Pages → GitHub Actions**; deploy and check `/admin/` on the live URL.

## After setup, projects are no-code

**Visit `/admin/` from any browser → sign in → New Project / Edit → upload / reorder → Publish.** New public work appears immediately without modifying source code or redeploying.

**Storage limit:** Free Supabase projects cap uploads at 50 MB each; this starter limits uploads to 45 MB and supports externally hosted YouTube/Vimeo video links for larger projects. Draft file URLs are not confidential because the starter uses a public media bucket.

For detailed instructions, troubleshooting, complete structure and security notes, open **README.md**.
