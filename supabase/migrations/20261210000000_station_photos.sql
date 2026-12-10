insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'station-photos',
  'station-photos',
  true,
  5242880,
  array['image/jpeg']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Foto SPBU dapat dilihat publik" on storage.objects;
create policy "Foto SPBU dapat dilihat publik"
on storage.objects for select
using (bucket_id = 'station-photos');

drop policy if exists "Admin dapat mengunggah foto SPBU" on storage.objects;
create policy "Admin dapat mengunggah foto SPBU"
on storage.objects for insert
with check (
  bucket_id = 'station-photos'
  and coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
);

drop policy if exists "Admin dapat memperbarui foto SPBU" on storage.objects;
create policy "Admin dapat memperbarui foto SPBU"
on storage.objects for update
using (
  bucket_id = 'station-photos'
  and coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
)
with check (
  bucket_id = 'station-photos'
  and coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
);

drop policy if exists "Admin dapat menghapus foto SPBU" on storage.objects;
create policy "Admin dapat menghapus foto SPBU"
on storage.objects for delete
using (
  bucket_id = 'station-photos'
  and coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
);
