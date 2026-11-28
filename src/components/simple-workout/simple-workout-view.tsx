import { EmptyState } from "@/components/layout/empty-state";
import { HealthNotice } from "@/components/layout/health-notice";
import { GeneratePlanButton } from "@/components/plan-generation/generate-plan-button";
import { RenewalNotice } from "@/components/plan-generation/renewal-notice";
import { WorkoutTabs } from "@/components/workout/workout-tabs";
import { translate } from "@/lib/i18n/translate";
import type { ActivePlanOverview, Workout } from "@/lib/training/plan-types";
import { isRenewalDue } from "@/lib/training/plan-renewal";
import { selectWorkout } from "@/lib/training/workout-display";
import { SetsForAllPicker } from "./sets-for-all-picker";
import { SimpleWorkoutTracker } from "./simple-workout-tracker";

interface SimpleWorkoutViewProps {
  overview: ActivePlanOverview;
  /** Label from the URL; unknown or missing → first workout. */
  requestedLabel?: string;
  /** Latest assessment reports injuries or limitations (step 3.7). */
  hasLimitations?: boolean;
}

function SelectedWorkout({ workouts, workout }: { workouts: readonly Workout[]; workout: Workout }) {
  return (
    <>
      {workouts.length > 1 ? <WorkoutTabs workouts={workouts} selectedLabel={workout.label} /> : <h2 className="text-2xl font-semibold">{workout.label}</h2>}
      <p className="text-muted">{translate("simple.workout.intro")}</p>
      <GeneratePlanButton hasActivePlan labelKey="simple.workout.changeWorkout" variant="secondary" />
      <SetsForAllPicker key={workout.id} workout={workout} />
      <SimpleWorkoutTracker key={`tracker-${workout.id}`} workout={workout} />
    </>
  );
}

function EmptyWorkout() {
  return (
    <>
      <EmptyState title={translate("training.emptyWorkoutTitle")} description={translate("training.emptyWorkoutDescription")} />
      <GeneratePlanButton hasActivePlan labelKey="simple.workout.changeWorkout" />
    </>
  );
}

/** Simple mode workout screen (spec 016): see, swap if needed, train, finish once. */
export function SimpleWorkoutView({ overview, requestedLabel, hasLimitations = false }: SimpleWorkoutViewProps) {
  const { plan, validity } = overview;
  const selected = selectWorkout(plan.workouts, requestedLabel);
  return (
    <>
      {isRenewalDue(validity) && <RenewalNotice renewal={{ validUntil: plan.validUntil, remainingDays: validity.remainingDays, isExpired: validity.isExpired }} />}
      <HealthNotice hasLimitations={hasLimitations} />
      {selected && selected.exercises.length > 0
        ? <SelectedWorkout workouts={plan.workouts} workout={selected} />
        : <EmptyWorkout />}
    </>
  );
}
