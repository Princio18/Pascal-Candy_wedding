-- Schéma initial - Pascal & Candy
-- À exécuter dans le SQL Editor de Supabase (ou via supabase db push).

create extension if not exists pgcrypto;
create extension if not exists unaccent;

-- =========================
-- TABLES
-- =========================

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  household text,
  seats integer not null default 1 check (seats >= 1 and seats <= 10),
  invitation_downloads integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid references public.guests(id) on delete set null,
  full_name text not null,
  contact text not null,
  attendance text not null check (attendance in ('yes', 'no', 'maybe')),
  events text[] not null default '{}',
  guests jsonb not null default '[]'::jsonb, -- [{ "name": "..." }]
  menu_notes text,
  allergies text,
  message text,
  created_at timestamptz not null default now()
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid references public.albums(id) on delete cascade,
  storage_path text not null,
  thumb_path text,
  sort_order integer not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- Table de paramètres (une ligne par clé).
create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Valeurs par défaut.
insert into public.settings (key, value) values
  ('rsvp_deadline', '"2027-07-14"'::jsonb),
  ('event_date', '"2027-08-14"'::jsonb),
  ('gallery_open', 'false'::jsonb),
  ('gallery_open_at', 'null'::jsonb),
  ('gallery_code_hash', 'null'::jsonb),
  ('gift_url', '""'::jsonb)
on conflict (key) do nothing;

-- =========================
-- LIMITATION FRÉQUENCE RSVP (côté serveur)
-- =========================
create or replace function public.check_rsvp_rate_limit()
returns trigger
language plpgsql
security definer
as $$
declare
  deadline date;
begin
  -- Refuse si la date limite est dépassée (réglage serveur).
  select (value #>> '{}')::date into deadline from public.settings where key = 'rsvp_deadline';
  if deadline is not null and current_date > deadline then
    raise exception 'Les confirmations sont closes.';
  end if;

  -- Limite : max 3 envois par même contact sur 10 minutes.
  if exists (
    select 1 from public.rsvps
    where lower(contact) = lower(new.contact)
      and created_at > now() - interval '10 minutes'
    group by lower(contact)
    having count(*) >= 3
  ) then
    raise exception 'Trop de tentatives. Merci de réessayer dans quelques minutes.';
  end if;

  return new;
end;
$$;

drop trigger if exists rsvp_rate_limit on public.rsvps;
create trigger rsvp_rate_limit
before insert on public.rsvps
for each row execute function public.check_rsvp_rate_limit();

-- =========================
-- RECHERCHE INVITÉ (publique, limitée)
-- Retourne uniquement les colonnes nécessaires, 5 résultats max.
-- =========================
create or replace function public.search_guests(query text)
returns table (
  id uuid,
  first_name text,
  last_name text,
  household text,
  seats integer
)
language sql
stable
security definer
as $$
  select g.id, g.first_name, g.last_name, g.household, g.seats
  from public.guests g
  where
    length(trim(query)) >= 2
    and (
      unaccent(lower(g.first_name || ' ' || g.last_name)) like '%' || unaccent(lower(trim(query))) || '%'
      or unaccent(lower(g.last_name || ' ' || g.first_name)) like '%' || unaccent(lower(trim(query))) || '%'
      or unaccent(lower(coalesce(g.household, ''))) like '%' || unaccent(lower(trim(query))) || '%'
    )
  order by g.last_name, g.first_name
  limit 5;
$$;

-- =========================
-- COMPTEUR TÉLÉCHARGEMENT INVITATION
-- =========================
create or replace function public.increment_invitation_download(guest_uuid uuid)
returns void
language sql
security definer
as $$
  update public.guests
  set invitation_downloads = invitation_downloads + 1
  where id = guest_uuid;
$$;

-- =========================
-- ROW LEVEL SECURITY
-- =========================
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
alter table public.albums enable row level security;
alter table public.photos enable row level security;
alter table public.settings enable row level security;

-- Guests : aucune lecture publique directe (la recherche passe par la fonction).
create policy "guests_admin_select" on public.guests
  for select to authenticated using (true);
create policy "guests_admin_insert" on public.guests
  for insert to authenticated with check (true);
create policy "guests_admin_update" on public.guests
  for update to authenticated using (true) with check (true);
create policy "guests_admin_delete" on public.guests
  for delete to authenticated using (true);

-- RSVPs : insertion publique autorisée, lecture réservée aux admins.
create policy "rsvps_public_insert" on public.rsvps
  for insert to anon, authenticated with check (true);
create policy "rsvps_admin_select" on public.rsvps
  for select to authenticated using (true);
create policy "rsvps_admin_update" on public.rsvps
  for update to authenticated using (true) with check (true);
create policy "rsvps_admin_delete" on public.rsvps
  for delete to authenticated using (true);

-- Albums / Photos / Settings : admin uniquement.
create policy "albums_admin_all" on public.albums
  for all to authenticated using (true) with check (true);
create policy "photos_admin_all" on public.photos
  for all to authenticated using (true) with check (true);
create policy "settings_admin_all" on public.settings
  for all to authenticated using (true) with check (true);

-- Permettre aux fonctions security definer d'être appelées.
grant execute on function public.search_guests(text) to anon, authenticated;
grant execute on function public.increment_invitation_download(uuid) to anon, authenticated;
