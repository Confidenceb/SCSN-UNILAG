alter table public.executives
  add column if not exists nickname text,
  add column if not exists level_text text,
  add column if not exists birthday text,
  add column if not exists hobbies text[] not null default '{}',
  add column if not exists socials jsonb not null default '{}'::jsonb;

alter table public.materials
  drop constraint if exists materials_material_type_check;

alter table public.materials
  add constraint materials_material_type_check
  check (material_type in ('lecture_note','lecture_slide','past_question','study_guide','practical_manual','department_handbook','other'));

comment on column public.executives.nickname is 'Approved executive nickname or alias.';
comment on column public.executives.level_text is 'Published academic level text when no level record exists.';
comment on column public.executives.birthday is 'Optional approved birthday label.';
comment on column public.executives.hobbies is 'Approved hobbies and interests.';
comment on column public.executives.socials is 'Approved public social media handles and URLs.';
