-- Run this once in the Supabase SQL Editor.
-- Replace owner@example.com with the email address that will own the portfolio.
create table if not exists public.portfolio_content (
    id integer primary key default 1 check (id = 1),
    content jsonb not null default '{"experience":[],"certifications":[],"profile":{}}'::jsonb,
    updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;
drop policy if exists "Public can read portfolio" on public.portfolio_content;
create policy "Public can read portfolio" on public.portfolio_content
    for select using (true);
drop policy if exists "Owner can insert portfolio" on public.portfolio_content;
create policy "Owner can insert portfolio" on public.portfolio_content
    for insert to authenticated
    with check ((auth.jwt() ->> 'email') = 'owner@example.com');
drop policy if exists "Owner can update portfolio" on public.portfolio_content;
create policy "Owner can update portfolio" on public.portfolio_content
    for update to authenticated
    using ((auth.jwt() ->> 'email') = 'owner@example.com')
    with check ((auth.jwt() ->> 'email') = 'owner@example.com');

insert into public.portfolio_content (id, content)
values (1, '{"experience":[],"certifications":[],"profile":{}}'::jsonb)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do nothing;

drop policy if exists "Public can view portfolio images" on storage.objects;
create policy "Public can view portfolio images" on storage.objects
    for select using (bucket_id = 'portfolio');
drop policy if exists "Owner can upload portfolio images" on storage.objects;
create policy "Owner can upload portfolio images" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'owner@example.com');
drop policy if exists "Owner can update portfolio images" on storage.objects;
create policy "Owner can update portfolio images" on storage.objects
    for update to authenticated
    using (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'owner@example.com')
    with check (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'owner@example.com');
