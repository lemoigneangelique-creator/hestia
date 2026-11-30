alter table public.famille
  add column if not exists roles jsonb not null default '{}'::jsonb;
