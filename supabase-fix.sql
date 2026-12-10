-- 1) facility_photos tablosu + bucket
create table if not exists public.facility_photos (
  id uuid primary key default gen_random_uuid(),
  slot_order int not null unique check (slot_order between 1 and 4),
  storage_path text,
  created_at timestamptz default now()
);
alter table public.facility_photos enable row level security;
drop policy if exists "Public read" on public.facility_photos;
drop policy if exists "Auth write" on public.facility_photos;
create policy "Public read" on public.facility_photos for select using (true);
create policy "Auth write" on public.facility_photos for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public) values ('facility-photos','facility-photos',true) on conflict (id) do nothing;
drop policy if exists "facility public read" on storage.objects;
drop policy if exists "facility auth write" on storage.objects;
create policy "facility public read" on storage.objects for select using (bucket_id='facility-photos');
create policy "facility auth write" on storage.objects for all to authenticated using (bucket_id='facility-photos') with check (bucket_id='facility-photos');

-- 2) "permission denied" düzeltmesi: tablo yetkileri
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon;
grant all on all tables in schema public to authenticated;
grant all on all sequences in schema public to authenticated;
alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public grant all on tables to authenticated;

-- 3) catalogs için RLS politikaları
alter table public.catalogs enable row level security;
drop policy if exists "Public read" on public.catalogs;
drop policy if exists "Auth write" on public.catalogs;
create policy "Public read" on public.catalogs for select using (true);
create policy "Auth write" on public.catalogs for all to authenticated using (true) with check (true);

notify pgrst, 'reload schema';
