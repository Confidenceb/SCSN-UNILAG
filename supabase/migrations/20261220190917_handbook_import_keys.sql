create unique index if not exists lecturers_full_name_key
  on public.lecturers (full_name);

create unique index if not exists non_teaching_staff_full_name_key
  on public.non_teaching_staff (full_name);

alter table public.lecturers
  add column if not exists qualification text,
  add column if not exists publications jsonb not null default '[]'::jsonb,
  add column if not exists research_details text;
