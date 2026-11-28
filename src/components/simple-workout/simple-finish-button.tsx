"use client";

import { useState } from "react";
import { PRIMARY_BUTTON_CLASS } from "@/components/readiness/readiness-styles";
import { sendJsonRequest } from "@/lib/http/send-json-request";
import { translate } from "@/lib/i18n/translate";
import { buildFinishPayload, type WorkoutDraft } from "@/lib/training/set-log-draft";
import { FINISH_WORKOUT_ENDPOINT } from "@/components/workout/finish-workout-request";

type FinishStep = { name: "idle" } | { name: "submitting" } | { name: "done" } | { name: "error"; message: string };

interface SimpleFinishButtonProps {
  draft: WorkoutDraft;
  onFinished: () => void;
}

/** One "Finalizar treino" after all exercises (spec 016, D5): saves "workout done" with today's swaps, no sets. */
export function SimpleFinishButton({ draft, onFinished }: SimpleFinishButtonProps) {
  const [step, setStep] = useState<FinishStep>({ name: "idle" });
  const finish = async () => {
    setStep({ name: "submitting" });
    const payload = { ...buildFinishPayload(draft, new Date().toISOString()), sets: [] };
    const result = await sendJsonRequest(FINISH_WORKOUT_ENDPOINT, "POST", payload, translate("simple.workout.finishFailed"));
    setStep(result.ok ? { name: "done" } : { name: "error", message: translate("simple.workout.finishFailed") });
    if (result.ok) onFinished();
  };
  const isSubmitting = step.name === "submitting";
  return (
    <div className="flex flex-col gap-2">
      {step.name === "done" && <p role="status" className="font-semibold text-accent-strong">{translate("simple.workout.finished")}</p>}
      {step.name === "error" && <p role="alert" className="font-medium text-accent-strong">{step.message}</p>}
      <button type="button" onClick={() => void finish()} disabled={isSubmitting} aria-busy={isSubmitting} className={PRIMARY_BUTTON_CLASS}>
        {translate(isSubmitting ? "simple.workout.finishing" : "simple.workout.finish")}
      </button>
    </div>
  );
}
