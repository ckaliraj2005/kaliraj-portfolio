-- ============================================================================
-- Kaliraj C. Developer Portfolio + Admin CMS — Supabase PostgreSQL Schema
-- Free-tier compatible: Supabase Postgres + Auth + Storage + RLS
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper trigger for automatic updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. admin_profiles
-- ----------------------------------------------------------------------------
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  username text unique,
  full_name text not null,
  role text not null default 'admin' check (role in ('admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_admin_profiles_updated_at on public.admin_profiles;
create trigger trg_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_updated_at();

-- Helper function for RLS authorization checks
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and is_active = true
      and role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. portfolio_profile
-- ----------------------------------------------------------------------------
create table if not exists public.portfolio_profile (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role_title text not null,
  hero_heading text not null,
  hero_description text not null,
  about_intro text not null default '',
  about_description text not null default '',
  career_objectives text not null default '',
  technical_interests text not null default '',
  development_journey text not null default '',
  education_summary text not null default '',
  location text not null default '',
  email text not null default '',
  phone text not null default '',
  availability_status text not null default 'Open to Full-Stack & Java Developer Roles',
  is_available boolean not null default true,
  profile_image_path text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_portfolio_profile_updated_at on public.portfolio_profile;
create trigger trg_portfolio_profile_updated_at
  before update on public.portfolio_profile
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. resumes
-- ----------------------------------------------------------------------------
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  version_number integer not null,
  file_name text not null,
  storage_path text not null unique,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 10485760),
  mime_type text not null default 'application/pdf' check (mime_type = 'application/pdf'),
  sha256_checksum text not null default '',
  notes text,
  is_active boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  uploaded_by uuid references public.admin_profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  published_at timestamptz
);

create unique index if not exists idx_resumes_single_active
  on public.resumes (is_active)
  where is_active = true;

drop trigger if exists trg_resumes_updated_at on public.resumes;
create trigger trg_resumes_updated_at
  before update on public.resumes
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. projects
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  description text not null default '',
  technologies text[] not null default '{}',
  image_path text,
  github_url text,
  live_demo_url text,
  project_date text not null default '',
  project_status text not null default 'Completed' check (project_status in ('Completed', 'In Progress', 'Production', 'Archived')),
  featured boolean not null default true,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. skills
-- ----------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at
  before update on public.skills
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. education
-- ----------------------------------------------------------------------------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text not null,
  field_of_study text not null default '',
  location text not null default '',
  start_date text not null default '',
  end_date text,
  is_current boolean not null default false,
  grade_or_score text,
  description text not null default '',
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_education_updated_at on public.education;
create trigger trg_education_updated_at
  before update on public.education
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. experience
-- ----------------------------------------------------------------------------
create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'internship' check (type in ('internship', 'full_time', 'part_time', 'freelance', 'training')),
  organization text not null,
  position text not null,
  location text not null default '',
  start_date text not null default '',
  end_date text,
  is_current boolean not null default false,
  description text not null default '',
  supporting_url text,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_experience_updated_at on public.experience;
create trigger trg_experience_updated_at
  before update on public.experience
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. certifications
-- ----------------------------------------------------------------------------
create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  issue_date text not null default '',
  expiry_date text,
  credential_id text,
  credential_url text,
  asset_path text,
  description text not null default '',
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_certifications_updated_at on public.certifications;
create trigger trg_certifications_updated_at
  before update on public.certifications
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. social_links
-- ----------------------------------------------------------------------------
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  label text not null,
  url text not null,
  icon_key text not null default 'globe',
  display_order integer not null default 0,
  is_visible boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_social_links_updated_at on public.social_links;
create trigger trg_social_links_updated_at
  before update on public.social_links
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. contact_messages
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  subject text not null default 'Portfolio Inquiry',
  message text not null,
  is_read boolean not null default false,
  ip_hash text,
  created_at timestamptz not null default timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 11. website_settings
-- ----------------------------------------------------------------------------
create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  site_title text not null default 'Kaliraj C. — Full-Stack & Java Developer',
  site_description text not null default 'Personal developer portfolio of Kaliraj C., showcasing full-stack projects, Java backend systems, and technical skills.',
  github_username text not null default 'ckaliraj2005',
  show_github_section boolean not null default true,
  show_availability_badge boolean not null default true,
  default_theme text not null default 'light' check (default_theme in ('dark', 'light')),
  has_unpublished_changes boolean not null default false,
  current_publish_version integer not null default 1,
  last_draft_updated_at timestamptz,
  last_published_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_website_settings_updated_at on public.website_settings;
create trigger trg_website_settings_updated_at
  before update on public.website_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 12. published_snapshots & activity_logs (Draft vs Publish isolation)
-- ----------------------------------------------------------------------------
create table if not exists public.published_snapshots (
  id uuid primary key default gen_random_uuid(),
  version_number integer not null unique,
  snapshot_json jsonb not null,
  active_resume_id uuid references public.resumes(id) on delete set null,
  published_by text not null,
  summary text,
  published_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity_type text not null,
  entity_id text,
  description text not null,
  actor_email text not null,
  created_at timestamptz not null default timezone('utc', now())
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.admin_profiles enable row level security;
alter table public.portfolio_profile enable row level security;
alter table public.resumes enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.education enable row level security;
alter table public.experience enable row level security;
alter table public.certifications enable row level security;
alter table public.social_links enable row level security;
alter table public.contact_messages enable row level security;
alter table public.website_settings enable row level security;
alter table public.published_snapshots enable row level security;
alter table public.activity_logs enable row level security;

-- admin_profiles
create policy "Admins can read own or all admin profiles"
  on public.admin_profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Admins can manage admin profiles"
  on public.admin_profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- portfolio_profile
create policy "Public reads published profile"
  on public.portfolio_profile for select
  using (status = 'published' or public.is_admin());

create policy "Admins manage profile"
  on public.portfolio_profile for all
  using (public.is_admin())
  with check (public.is_admin());

-- resumes (private to admins; public downloads go through server-verified /api/resume/download)
create policy "Only admins can read resumes"
  on public.resumes for select
  using (public.is_admin());

create policy "Only admins can manage resumes"
  on public.resumes for all
  using (public.is_admin())
  with check (public.is_admin());

-- projects
create policy "Public reads published projects"
  on public.projects for select
  using (status = 'published' or public.is_admin());

create policy "Admins manage projects"
  on public.projects for all
  using (public.is_admin())
  with check (public.is_admin());

-- skills
create policy "Public reads published skills"
  on public.skills for select
  using (status = 'published' or public.is_admin());

create policy "Admins manage skills"
  on public.skills for all
  using (public.is_admin())
  with check (public.is_admin());

-- education
create policy "Public reads published education"
  on public.education for select
  using (status = 'published' or public.is_admin());

create policy "Admins manage education"
  on public.education for all
  using (public.is_admin())
  with check (public.is_admin());

-- experience
create policy "Public reads published experience"
  on public.experience for select
  using (status = 'published' or public.is_admin());

create policy "Admins manage experience"
  on public.experience for all
  using (public.is_admin())
  with check (public.is_admin());

-- certifications
create policy "Public reads published certifications"
  on public.certifications for select
  using (status = 'published' or public.is_admin());

create policy "Admins manage certifications"
  on public.certifications for all
  using (public.is_admin())
  with check (public.is_admin());

-- social_links
create policy "Public reads published visible social links"
  on public.social_links for select
  using ((status = 'published' and is_visible = true) or public.is_admin());

create policy "Admins manage social links"
  on public.social_links for all
  using (public.is_admin())
  with check (public.is_admin());

-- contact_messages (public inserts handled via rate-limited API route using service role; admins read/manage)
create policy "Only admins can read contact messages"
  on public.contact_messages for select
  using (public.is_admin());

create policy "Only admins can update or delete contact messages"
  on public.contact_messages for all
  using (public.is_admin())
  with check (public.is_admin());

-- website_settings
create policy "Public reads website settings"
  on public.website_settings for select
  using (true);

create policy "Admins manage website settings"
  on public.website_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- published_snapshots
create policy "Public reads published snapshots"
  on public.published_snapshots for select
  using (true);

create policy "Admins manage published snapshots"
  on public.published_snapshots for all
  using (public.is_admin())
  with check (public.is_admin());

-- activity_logs
create policy "Only admins read activity logs"
  on public.activity_logs for select
  using (public.is_admin());

create policy "Only admins insert activity logs"
  on public.activity_logs for insert
  with check (public.is_admin());

-- ============================================================================
-- SUPABASE PRIVATE STORAGE BUCKETS
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('resumes', 'resumes', false, 10485760, array['application/pdf']),
  ('portfolio-media', 'portfolio-media', false, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

-- Storage RLS: only authenticated admins may insert/update/delete objects directly
create policy "Admins manage resumes bucket"
  on storage.objects for all
  using (bucket_id = 'resumes' and public.is_admin())
  with check (bucket_id = 'resumes' and public.is_admin());

create policy "Admins manage portfolio-media bucket"
  on storage.objects for all
  using (bucket_id = 'portfolio-media' and public.is_admin())
  with check (bucket_id = 'portfolio-media' and public.is_admin());
