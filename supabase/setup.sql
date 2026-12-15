-- DIGITAlKIWI PORTFOLIO — run once in the Supabase SQL Editor.
-- IMPORTANT: Do not put a service_role or secret key in your frontend or GitHub variables.
-- Public visitors may read published projects. Only manually approved admins may write.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_portfolio_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) > 0),
  subtitle text not null default '',
  overview text not null default '',
  challenge text not null default '',
  process text not null default '',
  result text not null default '',
  category text not null default '3D' check (category in ('3D','VFX','Motion','Breakdown')),
  roles text[] not null default '{}',
  software text[] not null default '{}',
  cover_url text not null default '',
  media jsonb not null default '[]'::jsonb check (jsonb_typeof(media) = 'array'),
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','published')),
  featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_public_order_idx on public.projects (status, sort_order);

create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  brand_name text not null default 'Digitalkiwi',
  hero_eyebrow text not null default '3D GENERALIST / VFX ARTIST',
  hero_title text not null default 'Making the impossible feel real.',
  hero_intro text not null default 'Exploring cinematic worlds, striking visuals and seamless effects through Blender and After Effects.',
  showreel_url text not null default '',
  showreel_poster_url text not null default '',
  about text not null default 'Digitalkiwi is a developing 3D Generalist and VFX Artist exploring the full creative pipeline—from the first model to the final composite.',
  contact_email text not null default '',
  linkedin_url text not null default '',
  artstation_url text not null default '',
  resume_url text not null default '',
  skills text[] not null default array['3D Modelling','Look Development','Lighting','Rendering','Compositing','Blender','After Effects'],
  testimonials jsonb not null default '[]'::jsonb check (jsonb_typeof(testimonials) = 'array')
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at before update on public.projects
for each row execute function public.set_updated_at();

alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "Admin membership visible to member" on public.admin_users;
create policy "Admin membership visible to member" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Visitors read published projects" on public.projects;
create policy "Visitors read published projects" on public.projects
  for select to anon, authenticated using (status = 'published');
drop policy if exists "Admins read all projects" on public.projects;
create policy "Admins read all projects" on public.projects
  for select to authenticated using (public.is_portfolio_admin());
drop policy if exists "Admins create projects" on public.projects;
create policy "Admins create projects" on public.projects
  for insert to authenticated with check (public.is_portfolio_admin());
drop policy if exists "Admins update projects" on public.projects;
create policy "Admins update projects" on public.projects
  for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
drop policy if exists "Admins delete projects" on public.projects;
create policy "Admins delete projects" on public.projects
  for delete to authenticated using (public.is_portfolio_admin());

drop policy if exists "Visitors read public site settings" on public.site_settings;
create policy "Visitors read public site settings" on public.site_settings
  for select to anon, authenticated using (true);
drop policy if exists "Admins edit site settings" on public.site_settings;
create policy "Admins edit site settings" on public.site_settings
  for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Public media are public by URL. Only approved admins may upload/replace/delete.
insert into storage.buckets (id, name, public, file_size_limit)
values ('portfolio-media','portfolio-media',true,52428800)
on conflict (id) do update set public = true, file_size_limit = 52428800;

drop policy if exists "Portfolio admins upload" on storage.objects;
create policy "Portfolio admins upload" on storage.objects
  for insert to authenticated with check (bucket_id='portfolio-media' and public.is_portfolio_admin());
drop policy if exists "Portfolio admins read storage metadata" on storage.objects;
create policy "Portfolio admins read storage metadata" on storage.objects
  for select to authenticated using (bucket_id='portfolio-media' and public.is_portfolio_admin());
drop policy if exists "Portfolio admins modify files" on storage.objects;
create policy "Portfolio admins modify files" on storage.objects
  for update to authenticated using (bucket_id='portfolio-media' and public.is_portfolio_admin())
  with check (bucket_id='portfolio-media' and public.is_portfolio_admin());
drop policy if exists "Portfolio admins delete files" on storage.objects;
create policy "Portfolio admins delete files" on storage.objects
  for delete to authenticated using (bucket_id='portfolio-media' and public.is_portfolio_admin());

-- Explicit API grants. RLS still restricts which rows may be read and written.
grant select on public.projects, public.site_settings to anon;
grant select, insert, update, delete on public.projects to authenticated;
grant select, update on public.site_settings to authenticated;
grant select on public.admin_users to authenticated;
grant execute on function public.is_portfolio_admin() to authenticated;

-- NEXT: create your ONLY administrator in Supabase > Authentication > Users.
-- Then execute this statement separately, using your actual email address:
-- insert into public.admin_users(user_id)
-- select id from auth.users where email = 'YOUR-ADMIN-EMAIL@example.com'
-- on conflict (user_id) do nothing;
-- Do NOT uncomment this until the user account exists.
