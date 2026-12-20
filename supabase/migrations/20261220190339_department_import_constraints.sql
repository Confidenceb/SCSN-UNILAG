create unique index if not exists executive_sessions_title_key
  on public.executive_sessions (title);

create unique index if not exists executives_session_position_key
  on public.executives (session_id, position);

create unique index if not exists lecturers_full_name_key
  on public.lecturers (full_name);
