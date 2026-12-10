-- Katalog: dil alani + storage ayarlari
alter table public.catalogs add column if not exists lang text not null default 'tr';

insert into storage.buckets (id, name, public) values ('catalogs','catalogs',true) on conflict (id) do update set public = true;

drop policy if exists "catalogs public read" on storage.objects;
drop policy if exists "catalogs auth write" on storage.objects;
create policy "catalogs public read" on storage.objects for select using (bucket_id = 'catalogs');
create policy "catalogs auth write" on storage.objects for all to authenticated using (bucket_id = 'catalogs') with check (bucket_id = 'catalogs');

notify pgrst, 'reload schema';
