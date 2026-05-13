create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'qr_type') then
    create type public.qr_type as enum ('url', 'text', 'wifi', 'phone', 'email', 'vcard');
  end if;
end $$;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text not null default '#2dd4bf',
  created_at timestamptz not null default now()
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  color text not null default '#a78bfa',
  created_at timestamptz not null default now()
);

create table if not exists public.qr_codes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  type public.qr_type not null,
  payload jsonb not null default '{}'::jsonb,
  destination text not null,
  folder_id uuid references public.folders(id) on delete set null,
  is_active boolean not null default true,
  expires_at timestamptz,
  foreground_color text not null default '#111827',
  background_color text not null default '#ffffff',
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.qr_code_tags (
  qr_code_id uuid not null references public.qr_codes(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (qr_code_id, tag_id)
);

create table if not exists public.scan_events (
  id uuid primary key default gen_random_uuid(),
  qr_code_id uuid not null references public.qr_codes(id) on delete cascade,
  scanned_at timestamptz not null default now(),
  ip_hash text,
  user_agent text,
  country text,
  device text,
  os text,
  browser text,
  referrer text
);

create table if not exists public.app_settings (
  id boolean primary key default true,
  app_name text not null default 'Private QR',
  redirect_domain text,
  default_foreground_color text not null default '#111827',
  default_background_color text not null default '#ffffff',
  default_logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint app_settings_singleton check (id)
);

insert into public.app_settings (id)
values (true)
on conflict (id) do nothing;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists qr_codes_set_updated_at on public.qr_codes;
create trigger qr_codes_set_updated_at
before update on public.qr_codes
for each row execute function public.set_updated_at();

drop trigger if exists app_settings_set_updated_at on public.app_settings;
create trigger app_settings_set_updated_at
before update on public.app_settings
for each row execute function public.set_updated_at();

create index if not exists qr_codes_slug_idx on public.qr_codes(slug);
create index if not exists qr_codes_folder_idx on public.qr_codes(folder_id);
create index if not exists qr_codes_type_idx on public.qr_codes(type);
create index if not exists scan_events_qr_scanned_idx on public.scan_events(qr_code_id, scanned_at desc);
create index if not exists scan_events_scanned_idx on public.scan_events(scanned_at desc);
create index if not exists scan_events_ip_hash_idx on public.scan_events(qr_code_id, ip_hash);

create or replace view public.qr_code_metrics
with (security_invoker = true)
as
select
  q.id as qr_code_id,
  count(s.id)::bigint as scan_count,
  count(distinct s.ip_hash) filter (where s.ip_hash is not null)::bigint as unique_scan_count,
  max(s.scanned_at) as last_scanned_at
from public.qr_codes q
left join public.scan_events s on s.qr_code_id = q.id
group by q.id;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and is_active = true
  );
$$;

alter table public.admin_users enable row level security;
alter table public.folders enable row level security;
alter table public.tags enable row level security;
alter table public.qr_codes enable row level security;
alter table public.qr_code_tags enable row level security;
alter table public.scan_events enable row level security;
alter table public.app_settings enable row level security;

drop policy if exists "Admin users can read self" on public.admin_users;
create policy "Admin users can read self"
on public.admin_users
for select
using (auth.uid() = user_id);

drop policy if exists "Admins can manage folders" on public.folders;
create policy "Admins can manage folders"
on public.folders
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can manage tags" on public.tags;
create policy "Admins can manage tags"
on public.tags
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can manage qr codes" on public.qr_codes;
create policy "Admins can manage qr codes"
on public.qr_codes
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can manage qr tags" on public.qr_code_tags;
create policy "Admins can manage qr tags"
on public.qr_code_tags
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can read scans" on public.scan_events;
create policy "Admins can read scans"
on public.scan_events
for select
using (public.is_admin());

drop policy if exists "Admins can manage settings" on public.app_settings;
create policy "Admins can manage settings"
on public.app_settings
for all
using (public.is_admin())
with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'qr-assets',
  'qr-assets',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can manage QR assets" on storage.objects;
create policy "Admins can manage QR assets"
on storage.objects
for all
using (bucket_id = 'qr-assets' and public.is_admin())
with check (bucket_id = 'qr-assets' and public.is_admin());
