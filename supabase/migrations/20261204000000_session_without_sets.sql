-- Spec 016 (decision D5): the simple mode finishes a workout without logging sets
-- ("treino feito"). An empty set list is now accepted; everything else is unchanged.

create or replace function public.finish_workout_session(
  p_workout_id uuid,
  p_started_at timestamptz,
  p_sets jsonb,
  p_readiness_checkin_id uuid default null,
  p_substitutions jsonb default '[]'::jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_session_id uuid;
  v_inserted integer;
begin
  if jsonb_typeof(p_sets) is distinct from 'array' then
    raise exception 'finish_workout_session: sets must be an array' using errcode = '22023';
  end if;
  if jsonb_typeof(p_substitutions) is distinct from 'array' then
    raise exception 'finish_workout_session: substitutions must be an array' using errcode = '22023';
  end if;
  if p_readiness_checkin_id is not null and not exists (
    select 1 from public.readiness_checkins c
    where c.id = p_readiness_checkin_id and c.workout_id = p_workout_id) then
    raise exception 'finish_workout_session: check-in does not match the workout' using errcode = '22023';
  end if;

  insert into public.workout_sessions (user_id, workout_id, started_at, finished_at, readiness_checkin_id)
  values ((select auth.uid()), p_workout_id, least(p_started_at, now()), now(), p_readiness_checkin_id)
  returning id into v_session_id;

  perform public.save_exercise_substitutions(v_session_id, p_workout_id, p_readiness_checkin_id, p_substitutions);

  insert into public.set_logs (session_id, exercise_id, workout_exercise_id, set_number, load_kg, reps_done, effort)
  select v_session_id, coalesce(es.replacement_exercise_id, a.replacement_exercise_id, we.exercise_id), we.id, s.set_number, s.load_kg, s.reps_done, s.effort
  from jsonb_to_recordset(p_sets) as s (workout_exercise_id uuid, set_number integer, load_kg numeric, reps_done integer, effort text)
  join public.workout_exercises we
    on we.id = s.workout_exercise_id
   and we.workout_id = p_workout_id
  left join public.session_adjustments a
    on a.checkin_id = p_readiness_checkin_id
   and a.workout_exercise_id = we.id
  left join public.exercise_substitutions es
    on es.session_id = v_session_id
   and es.workout_exercise_id = we.id
  where a.change_type is distinct from 'removed'
    and s.set_number <= coalesce(a.sets, we.sets);

  get diagnostics v_inserted = row_count;
  if v_inserted <> jsonb_array_length(p_sets) then
    raise exception 'finish_workout_session: sets do not match the workout' using errcode = '22023';
  end if;

  return v_session_id;
end;
$$;

revoke all on function public.finish_workout_session(uuid, timestamptz, jsonb, uuid, jsonb) from public, anon;
grant execute on function public.finish_workout_session(uuid, timestamptz, jsonb, uuid, jsonb) to authenticated;
