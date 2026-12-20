-- Initial SCSN UNILAG schema. Apply with Supabase CLI or the SQL editor.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_roles (
  id uuid primary key default gen_random_uuid(),
  role_key text not null unique,
  label text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.admin_permissions (
  id uuid primary key default gen_random_uuid(),
  permission_key text not null unique,
  label text not null
);
create table if not exists public.profile_admin_roles (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.admin_roles(id) on delete cascade,
  granted_at timestamptz not null default now(),
  granted_by uuid references public.profiles(id) on delete set null,
  primary key (profile_id, role_id)
);
create table if not exists public.role_permissions (
  role_id uuid not null references public.admin_roles(id) on delete cascade,
  permission_id uuid not null references public.admin_permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

create table if not exists public.academic_programs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.levels (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.academic_programs(id) on delete restrict,
  name text not null,
  sort_order smallint not null default 0,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (program_id, name)
);
create table if not exists public.lecturers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  designation text,
  specialization text,
  research_interests text[] not null default '{}',
  biography text,
  photo_path text,
  official_email text,
  profile_url text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.non_teaching_staff (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role_title text,
  unit text,
  biography text,
  photo_path text,
  official_email text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.executive_sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  theme text,
  starts_on date,
  ends_on date,
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);
create table if not exists public.executives (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.executive_sessions(id) on delete restrict,
  full_name text not null,
  position text not null,
  level_id uuid references public.levels(id) on delete set null,
  department text,
  biography text,
  photo_path text,
  sort_order smallint not null default 0,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.academic_programs(id) on delete restrict,
  level_id uuid not null references public.levels(id) on delete restrict,
  course_code text not null,
  title text not null,
  credit_units smallint check (credit_units is null or credit_units > 0),
  description text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (program_id, course_code)
);
create table if not exists public.course_lecturers (
  course_id uuid not null references public.courses(id) on delete cascade,
  lecturer_id uuid not null references public.lecturers(id) on delete cascade,
  primary key (course_id, lecturer_id)
);
create table if not exists public.course_reps (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.levels(id) on delete restrict,
  course_id uuid references public.courses(id) on delete set null,
  academic_year text,
  full_name text not null,
  photo_path text,
  contact_is_public boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.course_rep_contacts (
  course_rep_id uuid primary key references public.course_reps(id) on delete cascade,
  contact_value text not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses(id) on delete set null,
  level_id uuid references public.levels(id) on delete set null,
  title text not null,
  description text,
  material_type text not null check (material_type in ('lecture_note','lecture_slide','past_question','study_guide','practical_manual','other')),
  storage_path text not null unique,
  original_filename text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0),
  uploaded_by uuid references public.profiles(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.executive_sessions(id) on delete set null,
  title text not null,
  slug text not null unique,
  description text,
  starts_at timestamptz,
  ends_at timestamptz,
  venue text,
  category text,
  cover_image_path text,
  highlights text,
  outcomes text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at >= starts_at)
);
create table if not exists public.event_media (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  media_type text not null check (media_type in ('image','video','external')),
  storage_path text,
  external_url text,
  alt_text text,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  check ((storage_path is not null)::integer + (external_url is not null)::integer = 1)
);
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text,
  body text,
  category text not null default 'general',
  is_featured boolean not null default false,
  published_at timestamptz,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.announcement_events (
  announcement_id uuid not null references public.announcements(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  primary key (announcement_id, event_id)
);
create table if not exists public.gallery_entries (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete set null,
  session_id uuid references public.executive_sessions(id) on delete set null,
  title text not null,
  caption text,
  category text,
  storage_path text,
  external_url text,
  alt_text text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check ((storage_path is not null)::integer + (external_url is not null)::integer = 1)
);
create table if not exists public.department_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  content jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','academic_programs','levels','lecturers','non_teaching_staff','executive_sessions','executives','courses','course_reps','materials','events','announcements','gallery_entries','department_pages'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_auth_user();

create or replace function public.has_permission(permission_key text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profile_admin_roles pr
    join public.role_permissions rp on rp.role_id = pr.role_id
    join public.admin_permissions ap on ap.id = rp.permission_id
    where pr.profile_id = (select auth.uid()) and ap.permission_key = $1
  );
$$;
revoke all on function public.has_permission(text) from public;
grant execute on function public.has_permission(text) to anon, authenticated;

create or replace function public.can_manage_public_media(object_path text)
returns boolean language sql stable security definer set search_path = '' as $$
  select
    (split_part($1, '/', 1) = 'lecturers' and public.has_permission('manage.lecturers')) or
    (split_part($1, '/', 1) = 'non-teaching-staff' and public.has_permission('manage.non_teaching_staff')) or
    (split_part($1, '/', 1) = 'executives' and public.has_permission('manage.executives')) or
    (split_part($1, '/', 1) = 'course-reps' and public.has_permission('manage.course_reps')) or
    (split_part($1, '/', 1) = 'events' and (public.has_permission('manage.events') or public.has_permission('manage.event_media'))) or
    (split_part($1, '/', 1) = 'gallery' and public.has_permission('manage.gallery_entries'));
$$;
revoke all on function public.can_manage_public_media(text) from public;
grant execute on function public.can_manage_public_media(text) to anon, authenticated;

insert into public.admin_roles (role_key, label) values
  ('super_admin','Super Administrator'), ('executive_admin','Executive Administrator'), ('content_editor','Content Editor')
on conflict (role_key) do nothing;
insert into public.admin_permissions (permission_key, label) values
  ('admin.access','Access administration portal'),
  ('manage.academic_programs','Manage academic programmes'), ('manage.levels','Manage academic levels'),
  ('manage.lecturers','Manage lecturers'), ('manage.non_teaching_staff','Manage non-teaching staff'),
  ('manage.executive_sessions','Manage executive sessions'), ('manage.executives','Manage executives'),
  ('manage.courses','Manage courses'), ('manage.course_reps','Manage course representatives'),
  ('manage.materials','Manage academic materials'), ('manage.events','Manage events'),
  ('manage.event_media','Manage event media'), ('manage.announcements','Manage announcements'),
  ('manage.gallery_entries','Manage gallery'), ('manage.department_pages','Manage department pages')
on conflict (permission_key) do nothing;
-- Seed role permissions, never seed an actual administrator or bypass explicit account provisioning.
do $$
declare r_id uuid; p_id uuid; permission_key text; permission_row record;
begin
  select id into r_id from public.admin_roles where role_key = 'super_admin';
  for permission_row in select id from public.admin_permissions loop
    insert into public.role_permissions(role_id, permission_id) values (r_id, permission_row.id) on conflict do nothing;
  end loop;
  select id into r_id from public.admin_roles where role_key = 'executive_admin';
  foreach permission_key in array array[
    'admin.access','manage.executive_sessions','manage.executives','manage.course_reps','manage.events','manage.event_media','manage.announcements','manage.gallery_entries','manage.department_pages'
  ] loop
    select id into p_id from public.admin_permissions where admin_permissions.permission_key = permission_key;
    insert into public.role_permissions(role_id, permission_id) values (r_id, p_id) on conflict do nothing;
  end loop;
  select id into r_id from public.admin_roles where role_key = 'content_editor';
  foreach permission_key in array array[
    'admin.access','manage.academic_programs','manage.levels','manage.lecturers','manage.non_teaching_staff','manage.courses','manage.materials','manage.announcements','manage.gallery_entries','manage.department_pages'
  ] loop
    select id into p_id from public.admin_permissions where admin_permissions.permission_key = permission_key;
    insert into public.role_permissions(role_id, permission_id) values (r_id, p_id) on conflict do nothing;
  end loop;
end $$;

create index if not exists levels_program_sort_idx on public.levels(program_id, sort_order);
create index if not exists lecturers_status_name_idx on public.lecturers(status, full_name);
create index if not exists non_teaching_staff_status_name_idx on public.non_teaching_staff(status, full_name);
create index if not exists executives_session_order_idx on public.executives(session_id, sort_order);
create index if not exists courses_level_code_idx on public.courses(level_id, course_code);
create index if not exists course_reps_level_idx on public.course_reps(level_id);
create index if not exists materials_status_date_idx on public.materials(status, published_at desc);
create index if not exists materials_course_idx on public.materials(course_id);
create index if not exists events_status_date_idx on public.events(status, starts_at);
create index if not exists announcements_status_date_idx on public.announcements(status, published_at desc);
create index if not exists gallery_status_created_idx on public.gallery_entries(status, created_at desc);
create index if not exists executive_sessions_status_date_idx on public.executive_sessions(status, starts_on desc);
create index if not exists department_pages_slug_status_idx on public.department_pages(slug, status);

-- Row-level security for every exposed application table. Writes require table-specific grants.
do $$
declare t text; tables text[] := array[
  'academic_programs','levels','lecturers','non_teaching_staff','executive_sessions','executives',
  'courses','course_reps','materials','events','announcements','gallery_entries','department_pages'
];
begin
  foreach t in array tables loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists public_read_published on public.%I', t);
    execute format('create policy public_read_published on public.%I for select to anon, authenticated using (status = ''published'' or public.has_permission(%L))', t, 'manage.' || t);
    execute format('drop policy if exists authorised_insert on public.%I', t);
    execute format('create policy authorised_insert on public.%I for insert to authenticated with check (public.has_permission(%L))', t, 'manage.' || t);
    execute format('drop policy if exists authorised_update on public.%I', t);
    execute format('create policy authorised_update on public.%I for update to authenticated using (public.has_permission(%L)) with check (public.has_permission(%L))', t, 'manage.' || t, 'manage.' || t);
    execute format('drop policy if exists authorised_delete on public.%I', t);
    execute format('create policy authorised_delete on public.%I for delete to authenticated using (public.has_permission(%L))', t, 'manage.' || t);
  end loop;
end $$;

alter table public.profiles enable row level security;
create policy profile_read_self_or_admin on public.profiles for select to authenticated using (id = (select auth.uid()) or public.has_permission('admin.access'));
create policy profile_insert_self on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy profile_update_self on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
alter table public.admin_roles enable row level security;
alter table public.admin_permissions enable row level security;
alter table public.profile_admin_roles enable row level security;
alter table public.role_permissions enable row level security;
create policy admin_roles_read_authorised on public.admin_roles for select to authenticated using (public.has_permission('admin.access'));
create policy admin_permissions_read_authorised on public.admin_permissions for select to authenticated using (public.has_permission('admin.access'));
create policy profile_admin_roles_read_authorised on public.profile_admin_roles for select to authenticated using (public.has_permission('admin.access'));
create policy role_permissions_read_authorised on public.role_permissions for select to authenticated using (public.has_permission('admin.access'));

alter table public.course_rep_contacts enable row level security;
create policy course_rep_contact_public_read on public.course_rep_contacts for select to anon, authenticated using (
  exists (select 1 from public.course_reps r where r.id = course_rep_id and r.status = 'published' and r.contact_is_public)
);
create policy course_rep_contact_admin_manage on public.course_rep_contacts for all to authenticated using (public.has_permission('manage.course_reps')) with check (public.has_permission('manage.course_reps'));

alter table public.course_lecturers enable row level security;
create policy course_lecturers_read_public on public.course_lecturers for select to anon, authenticated using (
  exists (select 1 from public.courses c where c.id = course_id and (c.status = 'published' or public.has_permission('manage.courses')))
);
create policy course_lecturers_manage on public.course_lecturers for all to authenticated using (public.has_permission('manage.courses')) with check (public.has_permission('manage.courses'));
alter table public.announcement_events enable row level security;
create policy announcement_events_read_public on public.announcement_events for select to anon, authenticated using (
  exists (select 1 from public.announcements a where a.id = announcement_id and (a.status = 'published' or public.has_permission('manage.announcements')))
);
create policy announcement_events_manage on public.announcement_events for all to authenticated using (public.has_permission('manage.announcements')) with check (public.has_permission('manage.announcements'));
alter table public.event_media enable row level security;
create policy event_media_read_public on public.event_media for select to anon, authenticated using (
  exists (select 1 from public.events e where e.id = event_id and (e.status = 'published' or public.has_permission('manage.event_media')))
);
create policy event_media_manage on public.event_media for all to authenticated using (public.has_permission('manage.event_media')) with check (public.has_permission('manage.event_media'));

-- Storage: public media is readable, private academic files are readable only when their material is published.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('public-media','public-media',false,10485760,array['image/jpeg','image/png','image/webp','image/avif']),
  ('academic-materials','academic-materials',false,52428800,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/msword','application/vnd.ms-powerpoint'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy public_media_published_read on storage.objects for select to anon, authenticated using (
  bucket_id = 'public-media' and (
    public.can_manage_public_media(name) or
    exists (select 1 from public.lecturers r where r.photo_path = name and r.status = 'published') or
    exists (select 1 from public.non_teaching_staff r where r.photo_path = name and r.status = 'published') or
    exists (select 1 from public.executives r where r.photo_path = name and r.status = 'published') or
    exists (select 1 from public.course_reps r where r.photo_path = name and r.status = 'published') or
    exists (select 1 from public.events r where r.cover_image_path = name and r.status = 'published') or
    exists (select 1 from public.event_media r join public.events e on e.id = r.event_id where r.storage_path = name and e.status = 'published') or
    exists (select 1 from public.gallery_entries r where r.storage_path = name and r.status = 'published')
  )
);
create policy authorised_media_upload on storage.objects for insert to authenticated with check (
  (bucket_id = 'public-media' and public.can_manage_public_media(name)) or
  (bucket_id = 'academic-materials' and public.has_permission('manage.materials'))
);
create policy published_material_read on storage.objects for select to anon, authenticated using (
  bucket_id = 'academic-materials' and (
    public.has_permission('manage.materials') or exists (
      select 1 from public.materials m where m.storage_path = name and m.status = 'published'
    )
  )
);
create policy authorised_media_update on storage.objects for update to authenticated using (
  (bucket_id = 'public-media' and public.can_manage_public_media(name)) or
  (bucket_id = 'academic-materials' and public.has_permission('manage.materials'))
) with check (
  (bucket_id = 'public-media' and public.can_manage_public_media(name)) or
  (bucket_id = 'academic-materials' and public.has_permission('manage.materials'))
);
create policy authorised_media_delete on storage.objects for delete to authenticated using (
  (bucket_id = 'public-media' and public.can_manage_public_media(name)) or
  (bucket_id = 'academic-materials' and public.has_permission('manage.materials'))
);

-- Explicit API privileges; RLS remains the authority for row-level decisions.
grant usage on schema public to anon, authenticated;
grant select on public.academic_programs, public.levels, public.lecturers,
  public.non_teaching_staff, public.executive_sessions, public.executives,
  public.courses, public.course_reps, public.materials, public.events,
  public.event_media, public.announcements, public.gallery_entries,
  public.department_pages, public.course_lecturers, public.announcement_events
to anon, authenticated;
grant insert, update, delete on public.academic_programs, public.levels,
  public.lecturers, public.non_teaching_staff, public.executive_sessions,
  public.executives, public.courses, public.course_reps, public.materials,
  public.events, public.event_media, public.announcements,
  public.gallery_entries, public.department_pages, public.course_lecturers,
  public.announcement_events
to authenticated;
grant select on public.profiles, public.admin_roles, public.admin_permissions,
  public.profile_admin_roles, public.role_permissions
to authenticated;
grant select on public.course_rep_contacts to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.course_rep_contacts to authenticated;
grant select, insert, update, delete on storage.objects to authenticated;
grant select on storage.objects to anon;
