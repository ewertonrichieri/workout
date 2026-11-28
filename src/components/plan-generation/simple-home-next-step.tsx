import Link from "next/link";
import { EmptyState } from "@/components/layout/empty-state";
import { APP_ROUTES } from "@/lib/constants/routes";
import { translate } from "@/lib/i18n/translate";
import type { GenerationStatus } from "@/lib/plan-generation/plan-generation-service";
import { GeneratePlanButton } from "./generate-plan-button";
import { RenewalNotice } from "./renewal-notice";

const LINK_CLASS =
  "flex min-h-11 items-center justify-center rounded-lg px-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong";
const PRIMARY_LINK_CLASS = `${LINK_CLASS} mt-2 bg-accent text-accent-foreground`;
const SECONDARY_LINK_CLASS = `${LINK_CLASS} border border-border font-medium`;

function ReadyToTrain({ status }: { status: GenerationStatus }) {
  return (
    <>
      {status.renewal && <RenewalNotice renewal={status.renewal} />}
      <EmptyState title={translate("simple.home.readyTitle")} description={translate("simple.home.readyDescription")}>
        <Link href={APP_ROUTES.workout} className={PRIMARY_LINK_CLASS}>{translate("simple.home.trainNow")}</Link>
      </EmptyState>
    </>
  );
}

/** Simple mode home (spec 016): one main action — answer, build the workout, or train now. */
export function SimpleHomeNextStep({ status }: { status: GenerationStatus }) {
  if (status.hasActivePlan) return <ReadyToTrain status={status} />;
  if (!status.hasAssessment) {
    return (
      <EmptyState title={translate("simple.home.startTitle")} description={translate("simple.home.startDescription")}>
        <Link href={APP_ROUTES.assessment} className={PRIMARY_LINK_CLASS}>{translate("simple.home.startLink")}</Link>
      </EmptyState>
    );
  }
  return (
    <>
      <EmptyState title={translate("simple.home.buildTitle")} description={translate("simple.home.buildDescription")} />
      <GeneratePlanButton hasActivePlan={false} labelKey="simple.assessment.submit" />
      <Link href={APP_ROUTES.assessment} className={SECONDARY_LINK_CLASS}>{translate("simple.home.changeAnswers")}</Link>
    </>
  );
}
