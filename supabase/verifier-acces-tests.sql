-- Vérification de l'accès à « Mes tests » (après 0010_tests_physiques.sql).
-- À coller dans Supabase > SQL Editor. RIEN n'est conservé : le script se termine
-- volontairement par un message d'erreur qui contient le rapport et annule tout.
do $$
declare
  a uuid; b uuid; coach uuid; direction uuid;
  n int;
  rapport text := '';
  echecs int := 0;
begin
  select id into a from public.profiles where role = 'member' order by created_at limit 1;
  select id into b from public.profiles where role = 'member' and id <> a order by created_at limit 1;
  select id into coach from public.profiles where role = 'coach' limit 1;
  select id into direction from public.profiles where role = 'admin' limit 1;

  -- Deux résultats fictifs, à une date qui ne peut pas exister pour vrai.
  insert into public.tests_physiques (player_id, date_test, categorie, test, valeur)
  values (a, '1900-01-01', '14U', 'rapide', 1), (b, '1900-01-01', '14U', 'rapide', 2);

  -- Joueuse A
  perform set_config('request.jwt.claim.sub', a::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  select count(*) into n from public.tests_physiques where date_test = '1900-01-01' and player_id = a;
  if n = 1 then rapport := rapport || E'\nOK     joueuse A voit ses résultats'; else rapport := rapport || E'\nÉCHEC  joueuse A ne voit pas ses résultats'; echecs := echecs + 1; end if;

  select count(*) into n from public.tests_physiques where player_id <> a;
  if n = 0 then rapport := rapport || E'\nOK     joueuse A ne voit pas ceux des autres'; else rapport := rapport || E'\nÉCHEC  joueuse A voit ceux des autres'; echecs := echecs + 1; end if;

  update public.tests_physiques set valeur = 99 where player_id = a;
  get diagnostics n = row_count;
  if n = 0 then rapport := rapport || E'\nOK     joueuse A ne peut pas modifier'; else rapport := rapport || E'\nÉCHEC  joueuse A peut modifier'; echecs := echecs + 1; end if;

  delete from public.tests_physiques where player_id = a;
  get diagnostics n = row_count;
  if n = 0 then rapport := rapport || E'\nOK     joueuse A ne peut pas supprimer'; else rapport := rapport || E'\nÉCHEC  joueuse A peut supprimer'; echecs := echecs + 1; end if;

  begin
    insert into public.tests_physiques (player_id, date_test, categorie, test, valeur) values (a, '1900-01-02', '14U', 'rapide', 3);
    rapport := rapport || E'\nÉCHEC  joueuse A peut ajouter'; echecs := echecs + 1;
  exception when insufficient_privilege then
    rapport := rapport || E'\nOK     joueuse A ne peut pas ajouter';
  end;

  begin
    update public.profiles set role = 'admin' where id = a;
    rapport := rapport || E'\nÉCHEC  un membre peut se donner le rôle Direction'; echecs := echecs + 1;
  exception when insufficient_privilege then
    rapport := rapport || E'\nOK     un membre ne peut pas se donner le rôle Direction';
  end;
  execute 'reset role';

  -- Entraîneur
  if coach is null then
    rapport := rapport || E'\n--     aucun compte entraîneur à vérifier';
  else
    perform set_config('request.jwt.claim.sub', coach::text, true);
    perform set_config('request.jwt.claims', json_build_object('sub', coach, 'role', 'authenticated')::text, true);
    execute 'set local role authenticated';
    select count(*) into n from public.tests_physiques where player_id <> coach;
    if n = 0 then rapport := rapport || E'\nOK     entraîneur ne voit rien'; else rapport := rapport || E'\nÉCHEC  entraîneur voit des résultats'; echecs := echecs + 1; end if;
    execute 'reset role';
  end if;

  -- Visiteur sans compte
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
  begin
    select count(*) into n from public.tests_physiques;
    if n = 0 then rapport := rapport || E'\nOK     visiteur ne voit rien'; else rapport := rapport || E'\nÉCHEC  visiteur voit des résultats'; echecs := echecs + 1; end if;
  exception when insufficient_privilege then
    rapport := rapport || E'\nOK     visiteur ne voit rien (accès refusé)';
  end;
  execute 'reset role';

  -- Direction
  perform set_config('request.jwt.claim.sub', direction::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', direction, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.tests_physiques where date_test = '1900-01-01';
  if n = 2 then rapport := rapport || E'\nOK     Direction voit tout'; else rapport := rapport || E'\nÉCHEC  Direction ne voit pas tout'; echecs := echecs + 1; end if;
  update public.tests_physiques set valeur = 5 where date_test = '1900-01-01';
  get diagnostics n = row_count;
  if n = 2 then rapport := rapport || E'\nOK     Direction peut corriger'; else rapport := rapport || E'\nÉCHEC  Direction ne peut pas corriger'; echecs := echecs + 1; end if;
  execute 'reset role';

  raise exception E'RAPPORT (rien n''a été écrit) : % échec(s)%', echecs, rapport;
end $$;
