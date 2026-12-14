-- EXIT Garden: Supabase kurulum betigi (tek seferlik, tekrar calistirilabilir).
-- Supabase > SQL Editor'e yapistirip Run: yeni bir Supabase projesine gecildiginde 1 kez calistirin.
-- Bu betik koleksiyon/urun/proje tablolarini da (yoksa) olusturur.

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
alter table public.fairs add column if not exists name_en text;
alter table public.fairs add column if not exists city_en text;
alter table public.fairs add column if not exists country_en text;

-- Eski kayitlari yeni dosya adlarina cevir (gorsel optimizasyonu sonrasi .webp -> -o.jpg)
update public.fair_photos set url = replace(url, '.webp', '-o.jpg') where url like 'fuar-foto-%.webp';

-- SSS (sik sorulan sorular): panelden eklenip silinebilir
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question_tr text not null,
  answer_tr text not null,
  question_en text,
  answer_en text,
  display_order int not null default 0,
  created_at timestamptz default now()
);
alter table public.faqs enable row level security;
drop policy if exists "Public read" on public.faqs;
drop policy if exists "Auth write" on public.faqs;
create policy "Public read" on public.faqs for select using (true);
create policy "Auth write" on public.faqs for all to authenticated using (true) with check (true);

-- mevcut 3 soruyu ilk kurulumda ekle (tablo bossa)
insert into public.faqs (question_tr, answer_tr, question_en, answer_en, display_order)
select v.a, v.b, v.c, v.d, v.o from (values
  ('Ürünleriniz dış mekan koşullarına dayanıklı mı?','Evet, tüm koleksiyonlarımız UV dayanımlı kumaşlar, toz boyalı alüminyum iskelet ve deniz kalitesinde paslanmaz aksam ile üretilmektedir. Ürünlerimiz her mevsim koşulunda zarafetle hizmet verecek şekilde tasarlanmıştır.','Are your products suitable for outdoor conditions?','Yes, all our collections are crafted with UV-resistant fabrics, powder-coated aluminium frames and marine-grade stainless accessories, designed to perform beautifully in all weather conditions.',1),
  ('Özel ölçülerde ya da renklerde üretim yapıyor musunuz?','Evet, kendi üretim tesisimiz sayesinde ölçü, renk ve konfigürasyon bazında özel üretim yapabiliyoruz. Proje detaylarınızı bizimle paylaşmanız yeterli.','Do you offer custom sizing or colour options?','Yes, our in-house production facility allows us to accommodate custom dimensions, colours and configurations. Simply share your project details with us.',2),
  ('Türkiye dışına teslimat yapıyor musunuz?','Evet, 28''den fazla ülkeye teslimat gerçekleştiriyoruz. Uluslararası lojistik süreçleri hakkında detaylı bilgi için bizimle iletişime geçebilirsiniz.','Do you ship internationally?','Yes, we deliver to over 28 countries. Please contact us for full details on international logistics.',3)
) as v(a,b,c,d,o)
where not exists (select 1 from public.faqs);

-- ===== Koleksiyonlar, urunler, projeler (panelden yonetilir, sitede gosterilir) =====
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text,
  display_order int not null default 0,
  created_at timestamptz default now()
);
alter table public.collections add column if not exists name_en text;
alter table public.collections add column if not exists category text;  -- sitedeki kategori sayfasi anahtari; 'ozel' = yeni koleksiyon (ayri sayfa)
alter table public.collections add column if not exists cover_path text;  -- yeni kategori kart kapagi (product-images/covers/...)
alter table public.collections add column if not exists display_order int not null default 0;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid references public.collections(id) on delete cascade,
  name text not null,
  description text,
  display_order int not null default 0,
  created_at timestamptz default now()
);
alter table public.products add column if not exists name_en text;
alter table public.products add column if not exists description_en text;
alter table public.products add column if not exists specs_tr text;  -- her satir: Etiket: Deger
alter table public.products add column if not exists specs_en text;
alter table public.products add column if not exists display_order int not null default 0;

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  storage_path text not null,
  display_order int not null default 0
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  display_order int not null default 0,
  created_at timestamptz default now()
);
alter table public.projects add column if not exists title_en text;
alter table public.projects add column if not exists display_order int not null default 0;

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  storage_path text not null,
  display_order int not null default 0
);

do $$
declare t text;
begin
  foreach t in array array['collections','products','product_images','projects','project_images'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Public read" on public.%I', t);
    execute format('drop policy if exists "Auth write" on public.%I', t);
    execute format('create policy "Public read" on public.%I for select using (true)', t);
    execute format('create policy "Auth write" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

insert into storage.buckets (id, name, public) values ('product-images','product-images',true) on conflict (id) do update set public = true;
insert into storage.buckets (id, name, public) values ('project-images','project-images',true) on conflict (id) do update set public = true;
drop policy if exists "product-images public read" on storage.objects;
drop policy if exists "product-images auth write" on storage.objects;
drop policy if exists "project-images public read" on storage.objects;
drop policy if exists "project-images auth write" on storage.objects;
create policy "product-images public read" on storage.objects for select using (bucket_id = 'product-images');
create policy "product-images auth write" on storage.objects for all to authenticated using (bucket_id = 'product-images') with check (bucket_id = 'product-images');
create policy "project-images public read" on storage.objects for select using (bucket_id = 'project-images');
create policy "project-images auth write" on storage.objects for all to authenticated using (bucket_id = 'project-images') with check (bucket_id = 'project-images');

-- sitedeki 6 hazir kategori, panelde koleksiyon olarak gorunur (yoksa eklenir)
insert into public.collections (name, name_en, slug, category, display_order)
select v.n, v.e, v.s, v.c, v.o from (values
  ('Oturma Grupları','Seating Groups','oturma-gruplari','oturma-grubu',1),
  ('Şezlonglar','Sun Loungers','sezlonglar','sezlonglar',2),
  ('Masalar','Tables','masalar','masalar',3),
  ('Sandalyeler','Chairs','sandalyeler','sandalyeler',4),
  ('Sehpalar & Banklar','Side Tables & Benches','sehpalar-banklar','sehpalar',5),
  ('Bar, Bistro & Barbekü','Bar, Bistro & Barbecue','bar-bistro-barbeku','bar-barbeku',6)
) as v(n,e,s,c,o)
where not exists (select 1 from public.collections x where x.category = v.c);
