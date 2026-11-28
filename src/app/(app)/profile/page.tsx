import Link from "next/link";
import { Suspense } from "react";
import { signOutAction } from "@/app/login/actions";
import { AppModeSwitch } from "@/components/app-mode/app-mode-switch";
import { ListSkeleton } from "@/components/layout/list-skeleton";
import { SectionPage } from "@/components/layout/section-page";
import { getAppMode } from "@/lib/app-mode/server-app-mode";
import { APP_ROUTES } from "@/lib/constants/routes";
import { translate } from "@/lib/i18n/translate";
import { setAppModeAction } from "./actions";

const SECONDARY_ACTION_CLASS =
  "flex min-h-11 w-full items-center justify-center rounded-lg border border-border px-4 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong";

/** The mode lives in a cookie (spec 016, D1), read at request time inside the Suspense boundary. */
async function ModeSettings() {
  const mode = await getAppMode();
  return (
    <>
      <Link href={APP_ROUTES.assessment} className={SECONDARY_ACTION_CLASS}>
        {translate(mode === "simple" ? "simple.home.changeAnswers" : "assessment.editLink")}
      </Link>
      <AppModeSwitch mode={mode} action={setAppModeAction} />
    </>
  );
}

export default function ProfilePage() {
  return (
    <SectionPage section="profile">
      <Suspense fallback={<ListSkeleton label={translate("planGeneration.loading")} rows={2} />}>
        <ModeSettings />
      </Suspense>
      <form action={signOutAction}>
        <button type="submit" className={SECONDARY_ACTION_CLASS}>
          {translate("auth.signOutButton")}
        </button>
      </form>
    </SectionPage>
  );
}
