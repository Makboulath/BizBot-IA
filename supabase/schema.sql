-- Schéma BizBot IA : à exécuter une fois dans l'éditeur SQL de Supabase.

create table if not exists bots (
  id text primary key,
  admin_key text not null,
  profile jsonb not null default '{}'::jsonb,
  monthly_limit integer not null default 500,
  usage_month text not null,
  usage_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  bot_id text not null references bots(id) on delete cascade,
  name text not null default '',
  contact text not null default '',
  request text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists leads_bot_id_created_at on leads (bot_id, created_at desc);

-- Seul le serveur (clé service_role) accède aux tables : aucune politique publique.
alter table bots enable row level security;
alter table leads enable row level security;

-- Compte un message de façon atomique et renvoie false si le quota mensuel est atteint.
create or replace function consume_bot_message(p_bot_id text, p_month text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  updated integer;
begin
  update bots
     set usage_count = case when usage_month = p_month then usage_count + 1 else 1 end,
         usage_month = p_month
   where id = p_bot_id
     and (usage_month <> p_month or usage_count < monthly_limit);
  get diagnostics updated = row_count;
  return updated > 0;
end;
$$;

revoke execute on function consume_bot_message(text, text) from public, anon, authenticated;
