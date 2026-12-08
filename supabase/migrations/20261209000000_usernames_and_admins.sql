alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('admin', 'teacher', 'student'));

create table public.usernames (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique
    check (
      username = lower(username)
      and username ~ '^[a-z0-9][a-z0-9._-]{2,31}$'
    ),
  created_at timestamptz not null default now()
);

alter table public.usernames enable row level security;
revoke all on public.usernames from public, anon, authenticated;
grant all on public.usernames to service_role;

with source_names as (
  select
    u.id,
    left(
      lower(
        regexp_replace(
          coalesce(nullif(u.raw_user_meta_data ->> 'username', ''), split_part(u.email, '@', 1)),
          '[^a-zA-Z0-9._-]',
          '',
          'g'
        )
      ),
      32
    ) as candidate
  from auth.users u
), valid_names as (
  select
    id,
    case
      when candidate ~ '^[a-z0-9][a-z0-9._-]{2,31}$' then candidate
      else 'user_' || substr(replace(id::text, '-', ''), 1, 12)
    end as base_username
  from source_names
), ranked_names as (
  select
    id,
    base_username,
    row_number() over (partition by base_username order by id) as duplicate_number,
    count(*) over (partition by base_username) as duplicate_count
  from valid_names
)
insert into public.usernames (user_id, username)
select
  id,
  case
    when duplicate_count = 1 then base_username
    else left(base_username, 23) || '_' || substr(replace(id::text, '-', ''), 1, 8)
  end
from ranked_names
on conflict (user_id) do nothing;

create or replace function public.is_investlab_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_investlab_admin() from public, anon;
grant execute on function public.is_investlab_admin() to authenticated;

create policy "Admins can read all profiles"
  on public.profiles for select
  to authenticated
  using (public.is_investlab_admin());

create policy "Admins can read all classrooms"
  on public.classrooms for select
  to authenticated
  using (public.is_investlab_admin());

create policy "Admins can read all participants"
  on public.classroom_participants for select
  to authenticated
  using (public.is_investlab_admin());
