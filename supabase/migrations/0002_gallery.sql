-- Phase 7 : galerie privée (tentatives, stats, bucket)

-- Tentatives de code (rate limit: 5 / 10 min / IP)
create table if not exists public.gallery_access_attempts (
  id bigint generated always as identity primary key,
  ip text not null,
  attempted_at timestamptz not null default now()
);

create index if not exists gallery_access_attempts_ip_time_idx
  on public.gallery_access_attempts (ip, attempted_at desc);

alter table public.gallery_access_attempts enable row level security;
-- Pas de policy : accessible uniquement via service role (Edge Functions).

-- Stats simples (compteurs)
create table if not exists public.gallery_stats (
  key text primary key,
  value integer not null default 0
);

insert into public.gallery_stats (key, value) values
  ('visits', 0),
  ('downloads', 0)
on conflict (key) do nothing;

alter table public.gallery_stats enable row level security;
create policy "gallery_stats_admin_select" on public.gallery_stats
  for select to authenticated using (true);
create policy "gallery_stats_admin_update" on public.gallery_stats
  for update to authenticated using (true) with check (true);

-- Bucket privé pour les photos (à créer via dashboard ou API; SQL indicatif)
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', false)
on conflict (id) do nothing;

-- Les photos ne sont jamais lues directement par le public : accès via Edge Function (service role).
-- Admins (authentifiés) peuvent gérer le stockage.
create policy "gallery_storage_admin_select" on storage.objects
  for select to authenticated using (bucket_id = 'gallery');
create policy "gallery_storage_admin_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'gallery');
create policy "gallery_storage_admin_update" on storage.objects
  for update to authenticated using (bucket_id = 'gallery');
create policy "gallery_storage_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'gallery');

-- RPC utilitaire pour incrémenter les stats (appelé par Edge Functions via service role).
create or replace function public.increment_gallery_stat(stat_key text)
returns void
language sql
security definer
as $$
  insert into public.gallery_stats (key, value) values (stat_key, 1)
  on conflict (key) do update set value = public.gallery_stats.value + 1;
$$;
