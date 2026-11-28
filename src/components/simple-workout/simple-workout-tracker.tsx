"use client";

import { useRouter } from "next/navigation";
import type { Workout } from "@/lib/training/plan-types";
import type { SuggestedLoads } from "@/lib/training/suggested-loads";
import { useWorkoutDraft } from "@/components/workout/use-workout-draft";
import { SimpleExerciseCard } from "./simple-exercise-card";
import { SimpleFinishButton } from "./simple-finish-button";

const NO_SUGGESTIONS: SuggestedLoads = {};

/** Today's exercises (with swaps of the day kept on the device) and the single "Finalizar treino". */
export function SimpleWorkoutTracker({ workout: planned }: { workout: Workout }) {
  const router = useRouter();
  const day = useWorkoutDraft(planned, NO_SUGGESTIONS);
  const excludeSlugs = day.workout.exercises.map((item) => item.exercise.slug);
  const finished = () => {
    day.clearDraft();
    router.refresh();
  };
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3">
        {day.workout.exercises.map((workoutExercise) => (
          <li key={workoutExercise.id}>
            <SimpleExerciseCard
              workoutExercise={workoutExercise}
              excludeSlugs={excludeSlugs}
              onSubstitutionChange={(substitution) => day.changeSubstitution(workoutExercise.id, substitution)}
            />
          </li>
        ))}
      </ul>
      <SimpleFinishButton draft={day.draft} onFinished={finished} />
    </div>
  );
}
