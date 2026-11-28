-- Spec 009 bug (2026-11-28): media of a dead host were disabled, so a plan could hold an exercise
-- without enabled media; editing that workout (or "Séries em todos os exercícios", spec 016) then failed.
-- Enabled media is now required only for items being added; kept items (same id and exercise) pass.

create or replace function public.save_workout_exercises(p_workout_id uuid, p_exercises jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_expected integer;
  v_matched integer;
begin
  if jsonb_typeof(p_exercises) is distinct from 'array' or jsonb_array_length(p_exercises) = 0 then
    raise exception 'save_workout_exercises: at least one exercise is required' using errcode = '22023';
  end if;

  if not exists (
    select 1 from public.workouts w join public.plans p on p.id = w.plan_id
    where w.id = p_workout_id and p.status = 'active' and p.user_id = (select auth.uid())
  ) then
    raise exception 'save_workout_exercises: workout not found' using errcode = 'WK002';
  end if;

  v_expected := jsonb_array_length(p_exercises);

  -- New items need enabled media; kept items may stay even if their media was disabled later.
  select count(*) into v_matched
  from jsonb_to_recordset(p_exercises) as x (id uuid, exercise_slug text)
  join public.exercises e on e.slug = x.exercise_slug
  where x.id is not null
     or exists (select 1 from public.exercise_media md where md.exercise_id = e.id and md.is_enabled);

  if v_matched <> v_expected or exists (
    select 1 from jsonb_to_recordset(p_exercises) as x (id uuid, exercise_slug text)
    where x.id is not null and not exists (
      select 1 from public.workout_exercises we
      join public.exercises e on e.id = we.exercise_id
      where we.id = x.id and we.workout_id = p_workout_id and e.slug = x.exercise_slug)
  ) then
    raise exception 'save_workout_exercises: exercises do not match' using errcode = '22023';
  end if;

  delete from public.workout_exercises we
  where we.workout_id = p_workout_id
    and we.id not in (select x.id from jsonb_to_recordset(p_exercises) as x (id uuid) where x.id is not null);

  update public.workout_exercises we
  set category = x.category, position = x.position, sets = x.sets, reps_min = x.reps_min,
      reps_max = x.reps_max, rest_seconds = x.rest_seconds, notes = x.notes
  from rows from (jsonb_to_recordset(p_exercises) as (
      id uuid, exercise_slug text, category text, sets integer, reps_min integer, reps_max integer,
      rest_seconds integer, notes text))
    with ordinality as x (id, exercise_slug, category, sets, reps_min, reps_max, rest_seconds, notes, position)
  where we.id = x.id and we.workout_id = p_workout_id;

  insert into public.workout_exercises
    (workout_id, exercise_id, category, position, sets, reps_min, reps_max, rest_seconds, notes)
  select p_workout_id, e.id, x.category, x.position, x.sets, x.reps_min, x.reps_max, x.rest_seconds, x.notes
  from rows from (jsonb_to_recordset(p_exercises) as (
      id uuid, exercise_slug text, category text, sets integer, reps_min integer, reps_max integer,
      rest_seconds integer, notes text))
    with ordinality as x (id, exercise_slug, category, sets, reps_min, reps_max, rest_seconds, notes, position)
  join public.exercises e on e.slug = x.exercise_slug
  where x.id is null;
end;
$$;

