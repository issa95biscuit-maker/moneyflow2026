-- Newsletter MoneyFlow. Tables dans un schéma privé, jamais exposé au navigateur.
-- Seule la fonction serveur (service_role) peut appeler les deux fonctions publiques.
create schema if not exists moneyflow;
revoke all on schema moneyflow from public;

create table if not exists moneyflow.subscribers (
  id bigint generated always as identity primary key,
  email text not null unique check (email = lower(email) and length(email) between 6 and 254),
  source text check (length(source) <= 120),
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  consent_at timestamptz not null default now()
);
create table if not exists moneyflow.attempts (
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists attempts_created_idx on moneyflow.attempts (created_at);
alter table moneyflow.subscribers enable row level security;
alter table moneyflow.attempts enable row level security;

create or replace function public.moneyflow_subscribe(p_email text, p_source text, p_ip_hash text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  -- Un appel à la fois, sinon des requêtes simultanées passent sous la limite.
  perform pg_advisory_xact_lock(20261223);
  delete from moneyflow.attempts where created_at < now() - interval '1 hour';
  if (select count(*) from moneyflow.attempts where ip_hash = p_ip_hash) >= 5
     or (select count(*) from moneyflow.attempts) >= 300 then
    return 'rate';
  end if;
  insert into moneyflow.attempts (ip_hash) values (p_ip_hash);
  insert into moneyflow.subscribers (email, source)
    values (lower(trim(p_email)), left(p_source, 120))
    on conflict (email) do nothing;
  return 'ok';
end $$;

create or replace function public.moneyflow_unsubscribe(p_token uuid)
returns void language sql security definer set search_path = '' as $$
  delete from moneyflow.subscribers where unsubscribe_token = p_token;
$$;

revoke all on function public.moneyflow_subscribe(text, text, text) from public, anon, authenticated;
revoke all on function public.moneyflow_unsubscribe(uuid) from public, anon, authenticated;
grant execute on function public.moneyflow_subscribe(text, text, text) to service_role;
grant execute on function public.moneyflow_unsubscribe(uuid) to service_role;
