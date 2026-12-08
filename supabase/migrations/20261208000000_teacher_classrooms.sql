create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'student'
    check (role in ('student', 'teacher')),
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

create or replace function public.create_student_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, role, display_name)
  values (
    new.id,
    'student',
    nullif(btrim(new.raw_user_meta_data ->> 'display_name'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_student_profile() from public, anon, authenticated;

create trigger on_auth_user_created_investlab
  after insert on auth.users
  for each row execute function public.create_student_profile();

insert into public.profiles (id, role, display_name)
select
  u.id,
  'student',
  nullif(btrim(u.raw_user_meta_data ->> 'display_name'), '')
from auth.users u
on conflict (id) do nothing;

create table public.classrooms (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 80),
  initial_capital_cents bigint not null
    check (initial_capital_cents between 100 and 1000000000000),
  duration_years smallint not null check (duration_years between 1 and 30),
  seed text not null check (char_length(btrim(seed)) between 1 and 80),
  created_at timestamptz not null default now()
);

create table public.classroom_join_codes (
  classroom_id uuid primary key references public.classrooms (id) on delete cascade,
  code_hash text not null unique check (code_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);

create table public.classroom_participants (
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 80),
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (classroom_id, student_id),
  unique (student_id)
);

create index classroom_participants_classroom_id_idx
  on public.classroom_participants (classroom_id);

create or replace function public.set_classroom_participant_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.set_classroom_participant_updated_at()
  from public, anon, authenticated;

create trigger set_classroom_participant_updated_at
  before update on public.classroom_participants
  for each row execute function public.set_classroom_participant_updated_at();

create or replace function public.is_classroom_teacher(p_classroom_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.classrooms c
    where c.id = p_classroom_id
      and c.teacher_id = (select auth.uid())
  );
$$;

create or replace function public.is_classroom_participant(p_classroom_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.classroom_participants cp
    where cp.classroom_id = p_classroom_id
      and cp.student_id = (select auth.uid())
  );
$$;

revoke all on function public.is_classroom_teacher(uuid) from public, anon;
revoke all on function public.is_classroom_participant(uuid) from public, anon;
grant execute on function public.is_classroom_teacher(uuid) to authenticated;
grant execute on function public.is_classroom_participant(uuid) to authenticated;

alter table public.classrooms enable row level security;
alter table public.classroom_join_codes enable row level security;
alter table public.classroom_participants enable row level security;

revoke all on public.classrooms, public.classroom_join_codes,
  public.classroom_participants from anon, authenticated;
grant select on public.classrooms, public.classroom_participants to authenticated;
grant update (status) on public.classroom_participants to authenticated;

create policy "Teachers and enrolled students can read classroom settings"
  on public.classrooms for select
  to authenticated
  using (
    teacher_id = (select auth.uid())
    or public.is_classroom_participant(id)
  );

create policy "Teachers can read participants in their classrooms"
  on public.classroom_participants for select
  to authenticated
  using (
    student_id = (select auth.uid())
    or public.is_classroom_teacher(classroom_id)
  );

create policy "Students can update only their own progress status"
  on public.classroom_participants for update
  to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()));

create or replace function public.create_classroom(
  p_name text,
  p_initial_capital_cents bigint,
  p_duration_years smallint,
  p_seed text,
  p_join_code text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_classroom_id uuid := gen_random_uuid();
  normalized_code text := upper(btrim(p_join_code));
begin
  if auth.uid() is null or not exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'teacher'
  ) then
    raise exception 'Acesso restrito a professores';
  end if;

  if p_name is null or char_length(btrim(p_name)) not between 2 and 80
    or p_initial_capital_cents is null
    or p_initial_capital_cents not between 100 and 1000000000000
    or p_duration_years is null
    or p_duration_years not between 1 and 30
    or p_seed is null
    or char_length(btrim(p_seed)) not between 1 and 80
    or normalized_code !~ '^[A-HJ-NP-Z2-9]{10}$'
  then
    raise exception 'Configuração de turma inválida';
  end if;

  insert into public.classrooms (
    id, teacher_id, name, initial_capital_cents, duration_years, seed
  ) values (
    new_classroom_id,
    (select auth.uid()),
    btrim(p_name),
    p_initial_capital_cents,
    p_duration_years,
    btrim(p_seed)
  );

  insert into public.classroom_join_codes (classroom_id, code_hash)
  values (
    new_classroom_id,
    encode(extensions.digest(normalized_code, 'sha256'), 'hex')
  );

  return new_classroom_id;
end;
$$;

create or replace function public.join_classroom(
  p_join_code text,
  p_display_name text
)
returns table (
  classroom_id uuid,
  classroom_name text,
  initial_capital_cents bigint,
  duration_years smallint,
  seed text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_classroom_id uuid;
begin
  if auth.uid() is null or not exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'student'
  ) then
    raise exception 'Acesso restrito a alunos autenticados';
  end if;

  if p_join_code is null
    or upper(btrim(p_join_code)) !~ '^[A-HJ-NP-Z2-9]{10}$'
    or p_display_name is null
    or char_length(btrim(p_display_name)) not between 1 and 80
  then
    raise exception 'Código ou nome inválido';
  end if;

  select c.id into target_classroom_id
  from public.classroom_join_codes jc
  join public.classrooms c on c.id = jc.classroom_id
  where jc.code_hash = encode(
    extensions.digest(upper(btrim(p_join_code)), 'sha256'),
    'hex'
  );

  if target_classroom_id is null then
    raise exception 'Código de turma inválido';
  end if;

  if exists (
    select 1
    from public.classroom_participants cp
    where cp.student_id = (select auth.uid())
      and cp.classroom_id <> target_classroom_id
  ) then
    raise exception 'Esta conta já está vinculada a outra turma';
  end if;

  insert into public.classroom_participants (
    classroom_id, student_id, display_name
  ) values (
    target_classroom_id, (select auth.uid()), btrim(p_display_name)
  )
  on conflict on constraint classroom_participants_pkey
  do update set display_name = excluded.display_name;

  return query
  select c.id, c.name, c.initial_capital_cents, c.duration_years, c.seed
  from public.classrooms c
  where c.id = target_classroom_id;
end;
$$;

revoke all on function public.create_classroom(text, bigint, smallint, text, text)
  from public, anon;
revoke all on function public.join_classroom(text, text) from public, anon;
grant execute on function public.create_classroom(text, bigint, smallint, text, text)
  to authenticated;
grant execute on function public.join_classroom(text, text) to authenticated;
