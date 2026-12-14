-- EXIT Garden: Supabase kurulum betigi (tek seferlik, tekrar calistirilabilir).
-- Supabase > SQL Editor'e yapistirip Run: yeni bir Supabase projesine gecildiginde 1 kez calistirin.
-- Not: ana tablolar (collections, products, product_images, projects, project_images) onceden mevcut olmalidir.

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

-- Katalog: dil alani + storage ayarlari
alter table public.catalogs add column if not exists lang text not null default 'tr';

insert into storage.buckets (id, name, public) values ('catalogs','catalogs',true) on conflict (id) do update set public = true;

drop policy if exists "catalogs public read" on storage.objects;
drop policy if exists "catalogs auth write" on storage.objects;
create policy "catalogs public read" on storage.objects for select using (bucket_id = 'catalogs');
create policy "catalogs auth write" on storage.objects for all to authenticated using (bucket_id = 'catalogs') with check (bucket_id = 'catalogs');

notify pgrst, 'reload schema';

-- Fuarlar + Fuar fotoğrafları (Supabase > SQL Editor'de bir kez çalıştırın)

-- 1) fairs tablosu (yoksa oluşturur, varsa dokunmaz) + herkese okuma izni
create table if not exists public.fairs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  fair_date date,
  city text,
  country text default 'Türkiye',
  is_past boolean default false,
  created_at timestamptz default now()
);
alter table public.fairs enable row level security;
drop policy if exists "Public read" on public.fairs;
drop policy if exists "Auth write" on public.fairs;
create policy "Public read" on public.fairs for select using (true);
create policy "Auth write" on public.fairs for all to authenticated using (true) with check (true);

-- 2) fair_photos tablosu + bucket
create table if not exists public.fair_photos (
  id uuid primary key default gen_random_uuid(),
  storage_path text,          -- yüklenen fotoğraflar (fair-photos bucket)
  url text,                   -- sitedeki hazır dosyalar (ör. fuar-foto-1-o.jpg)
  display_order int default 0,
  created_at timestamptz default now(),
  check (storage_path is not null or url is not null)
);
alter table public.fair_photos enable row level security;
drop policy if exists "Public read" on public.fair_photos;
drop policy if exists "Auth write" on public.fair_photos;
create policy "Public read" on public.fair_photos for select using (true);
create policy "Auth write" on public.fair_photos for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public) values ('fair-photos','fair-photos',true) on conflict (id) do nothing;
drop policy if exists "fair public read" on storage.objects;
drop policy if exists "fair auth write" on storage.objects;
create policy "fair public read" on storage.objects for select using (bucket_id='fair-photos');
create policy "fair auth write" on storage.objects for all to authenticated using (bucket_id='fair-photos') with check (bucket_id='fair-photos');

-- 3) Sitedeki mevcut 8 fotoğrafı panelden yönetilebilir hale getir (yalnızca tablo boşsa)
insert into public.fair_photos (url, display_order)
select v.url, v.ord from (values
  ('fuar-foto-1-o.jpg',1),('fuar-foto-2-o.jpg',2),('fuar-foto-3-o.jpg',3),('fuar-foto-4-o.jpg',4),
  ('fuar-foto-5-o.jpg',5),('fuar-foto-6-o.jpg',6),('fuar-foto-7-o.jpg',7),('fuar-foto-8-o.jpg',8)
) as v(url,ord)
where not exists (select 1 from public.fair_photos);

-- Fuarlar: bitis tarihi
alter table public.fairs add column if not exists end_date date;

-- Eski kayitlari yeni dosya adlarina cevir (gorsel optimizasyonu sonrasi .webp -> -o.jpg)
update public.fair_photos set url = replace(url, '.webp', '-o.jpg') where url like 'fuar-foto-%.webp';
