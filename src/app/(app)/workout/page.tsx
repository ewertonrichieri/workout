import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { SimpleWorkoutView } from "@/components/simple-workout/simple-workout-view";
import { WorkoutPlanView } from "@/components/workout/workout-plan-view";
import { WorkoutSkeleton } from "@/components/workout/workout-skeleton";
import type { AppMode } from "@/lib/app-mode/app-mode";
import { getAppMode } from "@/lib/app-mode/server-app-mode";
import { getAuthenticatedUserId } from "@/lib/auth/server-auth";
import { APP_ROUTES, REVIEW_QUERY_PARAM, REVIEW_QUERY_VALUE } from "@/lib/constants/routes";
import { WORKOUT_QUERY_PARAM } from "@/lib/constants/training";
import { translate } from "@/lib/i18n/translate";
import { createServerPlanGenerationService } from "@/lib/plan-generation/server-plan-generation-service";
import { createServerPlanService } from "@/lib/training/server-plan-service";

type WorkoutSearchParams = PageProps<"/workout">["searchParams"];

/** The simple mode (spec 016) shows only the workout; the catalog link stays in the advanced mode. */
const CATALOG_LINK_CLASS =
  "flex min-h-11 items-center justify-center rounded-lg border border-border px-4 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong";

async function WorkoutContent({ searchParams }: { searchParams: WorkoutSearchParams }) {
  const mode = await getAppMode();
  return (
    <>
      <WorkoutForMode searchParams={searchParams} mode={mode} />
      {mode === "advanced" && <Link href={APP_ROUTES.exercises} className={CATALOG_LINK_CLASS}>{translate("catalog.browseLink")}</Link>}
    </>
  );
}

async function WorkoutForMode({ searchParams, mode }: { searchParams: WorkoutSearchParams; mode: AppMode }) {
  const params = await searchParams;
  const requested = params[WORKOUT_QUERY_PARAM];
  const requestedLabel = typeof requested === "string" ? requested : undefined;
  const userId = await getAuthenticatedUserId();
  const [planService, generationService] = await Promise.all([createServerPlanService(), createServerPlanGenerationService()]);
  const [overview, status] = await Promise.all([planService.getActivePlanOverview(userId), generationService.getGenerationStatus(userId)]);
  if (!overview) {
    return <EmptyState title={translate("pages.workout.emptyTitle")} description={translate("pages.workout.emptyDescription")} />;
  }
  if (mode === "simple") return <SimpleWorkoutView overview={overview} requestedLabel={requestedLabel} hasLimitations={status.hasLimitations} />;
  return (
    <WorkoutPlanView
      overview={overview}
      requestedLabel={requestedLabel}
      showReviewNotice={params[REVIEW_QUERY_PARAM] === REVIEW_QUERY_VALUE}
      hasLimitations={status.hasLimitations}
      sessionMinutes={status.sessionMinutes}
    />
  );
}

export default function WorkoutPage({ searchParams }: PageProps<"/workout">) {
  return (
    <>
      <PageHeader title={translate("pages.workout.title")} />
      <main className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-6">
        <Suspense fallback={<WorkoutSkeleton />}>
          <WorkoutContent searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
