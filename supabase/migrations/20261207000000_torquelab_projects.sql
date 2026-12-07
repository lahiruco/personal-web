-- TorqueLab · My Projects (milestone 6)
--
-- Cloud storage for TorqueLab calibration projects. Each signed-in user can
-- see and change only their own rows (row-level security). Versions are
-- immutable: they can be added and read, never edited. Deleting a project
-- deletes its versions.
--
-- Every object is prefixed `torquelab_` so it can share a Supabase project
-- with other apps without clashing.
--
-- Run once in the Supabase SQL editor (or with `supabase db push`).

-- ── Projects ──────────────────────────────────────────────────────────────

create table if not exists public.torquelab_projects (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(btrim(name)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 500),
  -- Snapshot of the engine the calibration was written for
  engine      jsonb not null check (jsonb_typeof(engine) = 'object' and octet_length(engine::text) <= 65536),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists torquelab_projects_user_updated_idx
  on public.torquelab_projects (user_id, updated_at desc);

-- ── Versions ──────────────────────────────────────────────────────────────

create table if not exists public.torquelab_versions (
  id               uuid primary key,
  project_id       uuid not null references public.torquelab_projects (id) on delete cascade,
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  number           integer not null check (number > 0),
  note             text not null default '' check (char_length(note) <= 280),
  maps             jsonb not null check (jsonb_typeof(maps) = 'object' and octet_length(maps::text) <= 262144),
  spec_fingerprint text not null check (char_length(spec_fingerprint) <= 2000),
  restored_from    integer check (restored_from is null or (restored_from > 0 and restored_from < number)),
  created_at       timestamptz not null default now(),
  unique (project_id, number)
);

create index if not exists torquelab_versions_user_idx on public.torquelab_versions (user_id);

-- ── Row-level security ────────────────────────────────────────────────────

alter table public.torquelab_projects enable row level security;
alter table public.torquelab_versions enable row level security;

-- Signed-out visitors get nothing; signed-in users get only what the policies allow.
revoke all on table public.torquelab_projects from anon, authenticated;
revoke all on table public.torquelab_versions from anon, authenticated;
grant select, insert, delete on table public.torquelab_projects to authenticated;
grant update (name, description, updated_at) on table public.torquelab_projects to authenticated;
grant select, insert on table public.torquelab_versions to authenticated;

drop policy if exists "torquelab_projects: owner reads" on public.torquelab_projects;
create policy "torquelab_projects: owner reads" on public.torquelab_projects
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "torquelab_projects: owner creates" on public.torquelab_projects;
create policy "torquelab_projects: owner creates" on public.torquelab_projects
  for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "torquelab_projects: owner updates" on public.torquelab_projects;
create policy "torquelab_projects: owner updates" on public.torquelab_projects
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "torquelab_projects: owner deletes" on public.torquelab_projects;
create policy "torquelab_projects: owner deletes" on public.torquelab_projects
  for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "torquelab_versions: owner reads" on public.torquelab_versions;
create policy "torquelab_versions: owner reads" on public.torquelab_versions
  for select to authenticated using (user_id = (select auth.uid()));

-- A version can only be added to one of your own projects.
drop policy if exists "torquelab_versions: owner adds" on public.torquelab_versions;
create policy "torquelab_versions: owner adds" on public.torquelab_versions
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.torquelab_projects p
      where p.id = project_id and p.user_id = (select auth.uid())
    )
  );

-- No update or delete policies on versions: they are immutable, and they are
-- removed only by the cascade when their project is deleted.
