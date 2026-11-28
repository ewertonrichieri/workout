import type { Workout } from "./plan-types";
import type { EditedExercise } from "./workout-edit-schema";

/** "Séries em todos os exercícios" of the simple mode (spec 016, D4). */
export const SIMPLE_SET_CHOICES = [2, 3, 4, 5] as const;

/** Full exercise list for PUT /api/workouts/:id/exercises with only the sets changed. */
export function applySetsToAll(workout: Workout, sets: number): EditedExercise[] {
  return workout.exercises.map((item) => ({
    id: item.id,
    exerciseSlug: item.exercise.slug,
    category: item.category,
    sets,
    repsMin: item.repsMin,
    repsMax: item.repsMax,
    restSeconds: item.restSeconds,
    notes: item.notes,
  }));
}

/** Number of sets shared by every exercise; null when they differ (no choice marked). */
export function sharedSetCount(workout: Workout): number | null {
  const counts = new Set(workout.exercises.map((item) => item.sets));
  const [only] = counts;
  return counts.size === 1 ? only : null;
}
