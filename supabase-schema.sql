-- Run once in the Supabase SQL Editor before deploying the Vercel API.
create table if not exists public.portfolio_content (
  id integer primary key check (id = 1),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;
revoke all on public.portfolio_content from anon, authenticated;

insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read portfolio photos" on storage.objects;
create policy "Public can read portfolio photos" on storage.objects
  for select using (bucket_id = 'portfolio');
