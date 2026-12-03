create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  avatar_url text not null default '',
  phone text not null default '',
  preferences jsonb not null default '{"notificaciones":true,"recordatorios":true}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  species text not null check (length(trim(species)) > 0),
  breed text not null default '',
  birth_date date not null,
  sex text not null check (sex in ('Macho', 'Hembra')),
  weight numeric(8, 2) not null check (weight > 0),
  photo_url text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null,
  long_description text not null default '',
  includes text[] not null default '{}',
  price numeric(10, 2) not null check (price >= 0),
  price_max numeric(10, 2) check (price_max is null or price_max >= price),
  image_url text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pet_id uuid not null,
  service_id uuid not null references public.services(id) on delete restrict,
  appointment_date date not null,
  appointment_time time not null,
  reason text not null default '',
  status text not null default 'Pendiente' check (status in ('Pendiente', 'Confirmada', 'Cancelada', 'Completada')),
  created_at timestamptz not null default now(),
  constraint appointments_pet_owner_fk foreign key (pet_id, user_id)
    references public.pets(id, user_id) on delete cascade
);

create table if not exists public.vaccines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pet_id uuid not null,
  vaccine_name text not null check (length(trim(vaccine_name)) > 0),
  application_date date,
  next_dose_date date,
  notes text not null default '',
  veterinarian text not null default '',
  created_at timestamptz not null default now(),
  constraint vaccines_pet_owner_fk foreign key (pet_id, user_id)
    references public.pets(id, user_id) on delete cascade,
  constraint vaccines_next_after_application check (
    application_date is null or next_dose_date is null or next_dose_date > application_date
  ),
  constraint vaccines_has_a_date check (application_date is not null or next_dose_date is not null)
);

create index if not exists pets_user_id_idx on public.pets(user_id);
create index if not exists appointments_user_date_idx on public.appointments(user_id, appointment_date, appointment_time);
create index if not exists vaccines_user_pet_idx on public.vaccines(user_id, pet_id);
create index if not exists services_active_idx on public.services(active, name);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture', '')
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    email = excluded.email,
    avatar_url = excluded.avatar_url;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.pets enable row level security;
alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.vaccines enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "pets_select_own" on public.pets;
create policy "pets_select_own" on public.pets for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "pets_insert_own" on public.pets;
create policy "pets_insert_own" on public.pets for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "pets_update_own" on public.pets;
create policy "pets_update_own" on public.pets for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "pets_delete_own" on public.pets;
create policy "pets_delete_own" on public.pets for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "services_read_active" on public.services;
create policy "services_read_active" on public.services for select to anon, authenticated using (active);

drop policy if exists "appointments_select_own" on public.appointments;
create policy "appointments_select_own" on public.appointments for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "appointments_insert_own" on public.appointments;
create policy "appointments_insert_own" on public.appointments for insert to authenticated with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.pets p where p.id = pet_id and p.user_id = (select auth.uid()))
  and exists (select 1 from public.services s where s.id = service_id and s.active)
);
drop policy if exists "appointments_update_own" on public.appointments;
create policy "appointments_update_own" on public.appointments for update to authenticated using (user_id = (select auth.uid())) with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.pets p where p.id = pet_id and p.user_id = (select auth.uid()))
  and exists (select 1 from public.services s where s.id = service_id and s.active)
);
drop policy if exists "appointments_delete_own" on public.appointments;
create policy "appointments_delete_own" on public.appointments for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "vaccines_select_own" on public.vaccines;
create policy "vaccines_select_own" on public.vaccines for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "vaccines_insert_own" on public.vaccines;
create policy "vaccines_insert_own" on public.vaccines for insert to authenticated with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.pets p where p.id = pet_id and p.user_id = (select auth.uid()))
);
drop policy if exists "vaccines_update_own" on public.vaccines;
create policy "vaccines_update_own" on public.vaccines for update to authenticated using (user_id = (select auth.uid())) with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.pets p where p.id = pet_id and p.user_id = (select auth.uid()))
);
drop policy if exists "vaccines_delete_own" on public.vaccines;
create policy "vaccines_delete_own" on public.vaccines for delete to authenticated using (user_id = (select auth.uid()));

insert into public.services (id, name, description, long_description, includes, price, price_max, image_url, active)
values
  ('c6e9f475-71d3-45b7-9a67-000000000001', 'Consulta general', 'Valoración completa del estado de salud de tu mascota.', 'Una revisión de pies a cola con nuestro médico veterinario: escuchamos tus dudas, exploramos a tu mascota y te damos un plan claro de cuidados o tratamiento.', array['Exploración física', 'Toma de peso y temperatura', 'Recomendaciones de cuidado'], 150, null, 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=960&h=720&q=75', true),
  ('c6e9f475-71d3-45b7-9a67-000000000002', 'Vacunación', 'Aplicación de vacunas y actualización de su cartilla.', 'Aplicamos la vacuna que le corresponde según su edad y especie, registramos la dosis en su cartilla y te avisamos cuándo toca el siguiente refuerzo.', array['Revisión previa', 'Aplicación de la vacuna', 'Registro en cartilla'], 150, null, 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=960&h=720&q=75', true),
  ('c6e9f475-71d3-45b7-9a67-000000000003', 'Desparasitación', 'Protección interna y externa contra parásitos.', 'Elegimos el desparasitante adecuado para el peso y tamaño de tu mascota. El precio varía según el producto y la talla.', array['Desparasitante interno o externo', 'Dosis según peso', 'Calendario de refuerzos'], 100, 350, 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=960&h=720&q=75', true),
  ('c6e9f475-71d3-45b7-9a67-000000000004', 'Baño y estética', 'Baño, secado, cepillado y corte para que luzca increíble.', 'Un día de spa: baño con shampoo suave, secado, cepillado y corte de pelo según su raza o como tú lo prefieras.', array['Baño y secado', 'Cepillado', 'Corte de pelo', 'Limpieza de oídos'], 350, null, 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=960&h=720&q=75', true),
  ('c6e9f475-71d3-45b7-9a67-000000000005', 'Revisión médica', 'Chequeo a fondo para detectar a tiempo cualquier problema.', 'Un chequeo más detallado que la consulta general, ideal para mascotas mayores o con algún padecimiento que requiere seguimiento.', array['Exploración detallada', 'Revisión dental y de articulaciones', 'Plan de seguimiento'], 300, null, 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=960&h=720&q=75', true),
  ('c6e9f475-71d3-45b7-9a67-000000000006', 'Corte de uñas', 'Corte seguro y sin estrés para sus patitas.', 'Recortamos y limamos sus uñas con cuidado para evitar molestias al caminar y rasguños en casa.', array['Corte de uñas', 'Limado', 'Revisión de almohadillas'], 200, null, 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=960&h=720&q=75', true)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  long_description = excluded.long_description,
  includes = excluded.includes,
  price = excluded.price,
  price_max = excluded.price_max,
  image_url = excluded.image_url,
  active = excluded.active;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pet-photos', 'pet-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit;

drop policy if exists "pet_photos_public_read" on storage.objects;
create policy "pet_photos_public_read" on storage.objects for select using (bucket_id = 'pet-photos');
drop policy if exists "pet_photos_insert_own_folder" on storage.objects;
create policy "pet_photos_insert_own_folder" on storage.objects for insert to authenticated with check (
  bucket_id = 'pet-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
);
drop policy if exists "pet_photos_update_own_folder" on storage.objects;
create policy "pet_photos_update_own_folder" on storage.objects for update to authenticated using (
  bucket_id = 'pet-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
) with check (
  bucket_id = 'pet-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
);
drop policy if exists "pet_photos_delete_own_folder" on storage.objects;
create policy "pet_photos_delete_own_folder" on storage.objects for delete to authenticated using (
  bucket_id = 'pet-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
);
