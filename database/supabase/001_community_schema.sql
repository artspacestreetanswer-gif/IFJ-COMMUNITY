-- IFJ FOR HUMANITY / IFJ COMMUNITY
-- Dedicated Supabase project: ruqomiqjvuwhkpiaalgu
-- Apply in the Community Supabase SQL Editor, not in the IFJ Core database.
-- This migration intentionally keeps complaint/evidence records private.
-- No anon/authenticated write policy is granted for reports or audit_events.

create extension if not exists pgcrypto;

create table if not exists public.community_reports (
  id uuid primary key default gen_random_uuid(),
  tracking_hash text not null unique,
  category text not null check (category in (
    'hak-asasi-manusia','kekerasan-aparat','konflik-agraria',
    'penggusuran','hak-pekerja','kekerasan-berbasis-gender',
    'pelayanan-publik','lingkungan','lainnya'
  )),
  title text not null check (char_length(title) between 5 and 140),
  region text not null check (char_length(region) between 2 and 120),
  summary text not null check (char_length(summary) between 20 and 3000),
  status text not null default 'received'
    check (status in ('received','review','referred','resolved','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_audit_events (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.community_reports(id) on delete cascade,
  event_type text not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.community_institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  institution_type text not null,
  region text not null,
  contact_url text,
  contact_phone text,
  description text,
  verified boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.community_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  body text not null,
  author_name text not null,
  category text not null default 'community',
  status text not null default 'draft'
    check (status in ('draft','review','published','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists public.community_editorial_events (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.community_articles(id) on delete cascade,
  event_type text not null,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists community_reports_status_idx
  on public.community_reports(status);
create index if not exists community_reports_created_idx
  on public.community_reports(created_at desc);
create index if not exists community_audit_report_idx
  on public.community_audit_events(report_id, created_at);
create index if not exists community_institutions_public_idx
  on public.community_institutions(active, verified, name);
create index if not exists community_articles_public_idx
  on public.community_articles(status, published_at desc);

alter table public.community_reports enable row level security;
alter table public.community_audit_events enable row level security;
alter table public.community_institutions enable row level security;
alter table public.community_articles enable row level security;
alter table public.community_editorial_events enable row level security;

-- Public read is limited to verified, active directory entries and published articles.
drop policy if exists "community_public_read_verified_institutions" on public.community_institutions;
create policy "community_public_read_verified_institutions"
  on public.community_institutions for select to anon, authenticated
  using (active = true and verified = true);

drop policy if exists "community_public_read_published_articles" on public.community_articles;
create policy "community_public_read_published_articles"
  on public.community_articles for select to anon, authenticated
  using (status = 'published');

-- Intentionally no public policies for reports, audit events, or editorial events.
-- Do not add a public INSERT policy for reports. Intake must go through a protected
-- server endpoint with validation, rate limiting, abuse controls, and an explicit
-- privacy/retention policy. Never expose the Supabase service_role key in browser code.

comment on table public.community_reports is
  'Private IFJ Community intake records. No public or authenticated direct access policy.';
comment on table public.community_audit_events is
  'Private audit trail for Community reports. Server-side access only.';

-- Explicit SQL privileges complement RLS; RLS alone does not grant table privileges.
revoke all on table public.community_reports from anon, authenticated;
revoke all on table public.community_audit_events from anon, authenticated;
revoke all on table public.community_editorial_events from anon, authenticated;
revoke all on table public.community_institutions from anon, authenticated;
revoke all on table public.community_articles from anon, authenticated;
grant select on table public.community_institutions to anon, authenticated;
grant select on table public.community_articles to anon, authenticated;
