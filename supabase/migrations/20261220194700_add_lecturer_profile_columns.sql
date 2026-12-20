alter table public.lecturers
  add column if not exists qualification text,
  add column if not exists publications jsonb not null default '[]'::jsonb,
  add column if not exists research_details text;

alter table public.executives
  add column if not exists nickname text,
  add column if not exists level_text text,
  add column if not exists birthday text,
  add column if not exists hobbies text[] not null default '{}',
  add column if not exists socials jsonb not null default '{}'::jsonb;
