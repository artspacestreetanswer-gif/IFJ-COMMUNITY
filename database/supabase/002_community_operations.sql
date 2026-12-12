-- IFJ Community — Migration 002: community organizing and mutual-aid directory
-- Apply only after 001_community_schema.sql, in the dedicated Community Supabase project.
-- All writes remain server/admin-only. Public read is limited to approved public records.

create table if not exists public.community_organizations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  region text not null,
  website_url text,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','suspended')),
  visibility text not null default 'private'
    check (visibility in ('private','public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.community_organizations(id) on delete restrict,
  slug text not null,
  title text not null,
  description text not null default '',
  region text,
  status text not null default 'draft'
    check (status in ('draft','active','completed','archived')),
  visibility text not null default 'private'
    check (visibility in ('private','public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);

create table if not exists public.community_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.community_projects(id) on delete cascade,
  title text not null,
  description text not null default '',
  role_needed text,
  due_date date,
  status text not null default 'open'
    check (status in ('open','in_progress','completed','cancelled')),
  visibility text not null default 'private'
    check (visibility in ('private','public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.community_organizations(id) on delete restrict,
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  location_general text,
  status text not null default 'draft'
    check (status in ('draft','published','cancelled')),
  visibility text not null default 'private'
    check (visibility in ('private','public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

create table if not exists public.community_resource_posts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.community_organizations(id) on delete restrict,
  post_type text not null check (post_type in ('need','offer')),
  item text not null,
  description text not null default '',
  region text not null,
  status text not null default 'open'
    check (status in ('open','matched','closed')),
  visibility text not null default 'private'
    check (visibility in ('private','public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists community_projects_public_idx
  on public.community_projects(status, visibility, organization_id);
create index if not exists community_tasks_public_idx
  on public.community_tasks(status, visibility, project_id, due_date);
create index if not exists community_events_public_idx
  on public.community_events(status, visibility, starts_at);
create index if not exists community_resource_posts_public_idx
  on public.community_resource_posts(status, visibility, region);

alter table public.community_organizations enable row level security;
alter table public.community_projects enable row level security;
alter table public.community_tasks enable row level security;
alter table public.community_events enable row level security;
alter table public.community_resource_posts enable row level security;

revoke all on table public.community_organizations from anon, authenticated;
revoke all on table public.community_projects from anon, authenticated;
revoke all on table public.community_tasks from anon, authenticated;
revoke all on table public.community_events from anon, authenticated;
revoke all on table public.community_resource_posts from anon, authenticated;

grant select on table public.community_organizations to anon, authenticated;
grant select on table public.community_projects to anon, authenticated;
grant select on table public.community_tasks to anon, authenticated;
grant select on table public.community_events to anon, authenticated;
grant select on table public.community_resource_posts to anon, authenticated;

drop policy if exists "community_public_verified_organizations" on public.community_organizations;
create policy "community_public_verified_organizations"
  on public.community_organizations for select to anon, authenticated
  using (verification_status = 'verified' and visibility = 'public');

drop policy if exists "community_public_active_projects" on public.community_projects;
create policy "community_public_active_projects"
  on public.community_projects for select to anon, authenticated
  using (
    status in ('active','completed')
    and visibility = 'public'
    and exists (
      select 1 from public.community_organizations o
      where o.id = organization_id
        and o.verification_status = 'verified'
        and o.visibility = 'public'
    )
  );

drop policy if exists "community_public_open_tasks" on public.community_tasks;
create policy "community_public_open_tasks"
  on public.community_tasks for select to anon, authenticated
  using (
    visibility = 'public'
    and status in ('open','in_progress')
    and exists (
      select 1 from public.community_projects p
      join public.community_organizations o on o.id = p.organization_id
      where p.id = project_id
        and p.status = 'active'
        and p.visibility = 'public'
        and o.verification_status = 'verified'
        and o.visibility = 'public'
    )
  );

drop policy if exists "community_public_published_events" on public.community_events;
create policy "community_public_published_events"
  on public.community_events for select to anon, authenticated
  using (
    status = 'published'
    and visibility = 'public'
    and exists (
      select 1 from public.community_organizations o
      where o.id = organization_id
        and o.verification_status = 'verified'
        and o.visibility = 'public'
    )
  );

drop policy if exists "community_public_open_resources" on public.community_resource_posts;
create policy "community_public_open_resources"
  on public.community_resource_posts for select to anon, authenticated
  using (
    status = 'open'
    and visibility = 'public'
    and exists (
      select 1 from public.community_organizations o
      where o.id = organization_id
        and o.verification_status = 'verified'
        and o.visibility = 'public'
    )
  );

comment on table public.community_organizations is
  'Organization directory. Public rows require manual verification and explicit public visibility.';
comment on table public.community_projects is
  'Community projects. Public visibility requires an approved public organization.';
comment on table public.community_tasks is
  'Public task listings use role-based responsibility only; do not store personal contact details.';
comment on table public.community_events is
  'Public events should use general locations only; do not publish private meeting locations.';
comment on table public.community_resource_posts is
  'Mutual-aid needs/offers. Do not store beneficiary names, home addresses, or personal contact details.';
