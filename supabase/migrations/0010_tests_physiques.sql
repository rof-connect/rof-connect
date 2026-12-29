-- « Mes tests » : résultats des tests physiques des joueuses (données de mineures).
-- Voient : le compte de la joueuse (un parent y accède en basculant sur la fiche de son enfant) et la Direction.
-- Modifient : la Direction seulement. Entraîneurs, autres familles et visiteurs : aucun accès.
-- À exécuter dans Supabase > SQL Editor. Peut être relancé sans danger.

-- ============================================================
-- 1. Protéger le rôle des comptes
-- « profiles_update_own » (0001) laisse chaque membre modifier sa propre ligne, rôle compris.
-- Sans ce verrou, la règle « Direction seulement » ne protégerait rien.
-- L'application écrit ces colonnes avec la clé serveur, qui n'est pas touchée.
-- ============================================================
create or replace function public.proteger_role_profil()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated')
     and (new.role is distinct from old.role or new.parent_id is distinct from old.parent_id) then
    raise exception 'Le rôle et le rattachement d''un compte sont réservés à la Direction.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists proteger_role_profil on public.profiles;
create trigger proteger_role_profil
  before update on public.profiles
  for each row execute function public.proteger_role_profil();

-- ============================================================
-- 2. Table des résultats
-- ============================================================
create table if not exists public.tests_physiques (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles(id) on delete cascade,
  date_test date not null,
  categorie text not null check (categorie in ('14U','16U','18U')),
  test text not null check (test in ('t_5_10_5','t_60_pieds','exit_velo','pull_down','pop_time','rapide','changement')),
  valeur numeric(5,2) not null check (valeur > 0),
  created_at timestamptz not null default now(),
  unique (player_id, date_test, test)
);
create index if not exists tests_physiques_player_idx on public.tests_physiques (player_id, date_test);

-- ============================================================
-- 3. Accès (appliqué par la base, pas seulement à l'écran)
-- ============================================================
alter table public.tests_physiques enable row level security;

revoke all on public.tests_physiques from anon;
grant select, insert, update, delete on public.tests_physiques to authenticated;
grant all on public.tests_physiques to service_role;

drop policy if exists "tests_physiques_select" on public.tests_physiques;
create policy "tests_physiques_select" on public.tests_physiques
  for select to authenticated
  using (player_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "tests_physiques_write" on public.tests_physiques;
create policy "tests_physiques_write" on public.tests_physiques
  for all to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));
