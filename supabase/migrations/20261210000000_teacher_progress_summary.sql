alter table public.classroom_participants
  add column if not exists progress_summary jsonb not null default '{}'::jsonb;

alter table public.classroom_participants
  add constraint classroom_participants_progress_summary_size_check
  check (
    jsonb_typeof(progress_summary) = 'object'
    and octet_length(progress_summary::text) <= 32768
  );

create or replace function public.save_student_progress_summary(
  p_classroom_id uuid,
  p_status text,
  p_progress_summary jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'student'
  ) then
    raise exception 'Acesso restrito a alunos autenticados';
  end if;

  if p_status is null
    or p_status not in ('not_started', 'in_progress', 'completed')
    or p_progress_summary is null
    or jsonb_typeof(p_progress_summary) <> 'object'
    or octet_length(p_progress_summary::text) > 32768
  then
    raise exception 'Resumo de progresso inválido';
  end if;

  if jsonb_typeof(p_progress_summary -> 'xp') is distinct from 'number'
    or p_progress_summary ->> 'xp' !~ '^(0|[1-9][0-9]{0,8})$'
    or jsonb_typeof(p_progress_summary -> 'achievementIds') is distinct from 'array'
    or jsonb_typeof(p_progress_summary -> 'completedMissionIds') is distinct from 'array'
    or jsonb_typeof(p_progress_summary -> 'decisions') is distinct from 'array'
  then
    raise exception 'Resumo de progresso inválido';
  end if;

  if jsonb_array_length(p_progress_summary -> 'achievementIds') > 6
    or jsonb_array_length(p_progress_summary -> 'completedMissionIds') > 9
    or jsonb_array_length(p_progress_summary -> 'decisions') > 100
  then
    raise exception 'Resumo de progresso inválido';
  end if;

  update public.classroom_participants
  set status = p_status,
      progress_summary = p_progress_summary
  where classroom_id = p_classroom_id
    and student_id = (select auth.uid());

  if not found then
    raise exception 'Vínculo de turma não encontrado';
  end if;

  return true;
end;
$$;

revoke all on function public.save_student_progress_summary(uuid, text, jsonb)
  from public, anon;
grant execute on function public.save_student_progress_summary(uuid, text, jsonb)
  to authenticated;
