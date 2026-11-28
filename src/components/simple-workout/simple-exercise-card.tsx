import Link from "next/link";
import { ExerciseCover } from "@/components/exercises/exercise-cover";
import { buildExerciseDetailHref } from "@/components/exercises/exercise-search-href";
import { SubstitutionControl } from "@/components/substitution/substitution-control";
import { ExerciseDemoDisclosure } from "@/components/workout/exercise-demo-disclosure";
import { describeDailyChange } from "@/components/workout/workout-exercise-card";
import { describePrescription } from "@/components/workout/workout-labels";
import type { DraftSubstitution } from "@/lib/substitution/substitution-schema";
import type { WorkoutExercise } from "@/lib/training/plan-types";

interface SimpleExerciseCardProps {
  workoutExercise: WorkoutExercise;
  /** Exercises shown today, left out of the swap options (step 3B.4). */
  excludeSlugs: readonly string[];
  onSubstitutionChange: (substitution: DraftSubstitution | null) => void;
}

const NAME_LINK_CLASS =
  "flex min-h-11 items-center font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong";

/** Simple mode card (spec 016): what to do, how it looks and how to swap it; nothing to fill in. */
export function SimpleExerciseCard({ workoutExercise, excludeSlugs, onSubstitutionChange }: SimpleExerciseCardProps) {
  const { exercise, notes, dailyChange } = workoutExercise;
  return (
    <article aria-label={exercise.name} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3">
      <div className="flex items-center gap-4">
        <ExerciseCover media={exercise.coverMedia} />
        <div className="flex min-w-0 flex-col gap-1">
          <Link href={buildExerciseDetailHref(exercise.slug)} className={NAME_LINK_CLASS}>{exercise.name}</Link>
          <p className="text-sm">{describePrescription(workoutExercise)}</p>
          {notes && <p className="text-sm text-muted">{notes}</p>}
        </div>
      </div>
      {dailyChange && <p className="text-sm font-medium text-accent-strong">{describeDailyChange(dailyChange)}</p>}
      <ExerciseDemoDisclosure exercise={exercise} />
      <SubstitutionControl key={exercise.slug} workoutExercise={workoutExercise} excludeSlugs={excludeSlugs} onChange={onSubstitutionChange} />
    </article>
  );
}
