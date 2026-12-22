-- Run once in a dedicated Supabase project. Only the Next.js server accesses these tables.
create table public.invitations (
  slug text primary key,
  owner uuid not null references auth.users(id) on delete cascade,
  card jsonb not null
);
create index invitation_owner on public.invitations(owner);
create table public.guest_opens (
  slug text references public.invitations(slug) on delete cascade,
  id uuid,
  opened_at timestamptz not null default now(),
  primary key(slug,id)
);
alter table public.invitations enable row level security;
alter table public.guest_opens enable row level security;
revoke all on public.invitations, public.guest_opens from anon, authenticated, public;
grant select,insert,update on public.invitations,public.guest_opens to service_role;
