"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChoiceFieldset } from "@/components/assessment/assessment-fields";
import { sendJsonRequest } from "@/lib/http/send-json-request";
import { translate } from "@/lib/i18n/translate";
import type { Workout } from "@/lib/training/plan-types";
import { applySetsToAll, sharedSetCount, SIMPLE_SET_CHOICES } from "@/lib/training/sets-for-all";

type SaveStep = { name: "idle" } | { name: "saving" } | { name: "saved" } | { name: "error"; message: string };

const SET_OPTIONS = SIMPLE_SET_CHOICES.map((sets) => ({ value: String(sets), label: String(sets) }));

function SaveFeedback({ step }: { step: SaveStep }) {
  if (step.name === "saving") return <p role="status" aria-busy="true" className="text-sm text-muted">{translate("simple.workout.setsSaving")}</p>;
  if (step.name === "saved") return <p role="status" className="text-sm text-accent-strong">{translate("simple.workout.setsSaved")}</p>;
  if (step.name === "error") return <p role="alert" className="text-sm font-medium text-accent-strong">{step.message}</p>;
  return null;
}

/** "Séries em todos os exercícios" (spec 016, D4): one choice saved to every exercise of the workout. */
export function SetsForAllPicker({ workout }: { workout: Workout }) {
  const router = useRouter();
  const [step, setStep] = useState<SaveStep>({ name: "idle" });
  // The choice shows at once; it goes back to the plan's value if saving fails.
  const [chosen, setChosen] = useState<number | null>(null);
  const current = step.name === "error" ? sharedSetCount(workout) : chosen ?? sharedSetCount(workout);
  const choose = async (sets: number) => {
    setChosen(sets);
    setStep({ name: "saving" });
    const url = `/api/workouts/${workout.id}/exercises`;
    const result = await sendJsonRequest(url, "PUT", { exercises: applySetsToAll(workout, sets) }, translate("simple.workout.setsFailed"));
    setStep(result.ok ? { name: "saved" } : { name: "error", message: result.message });
    if (result.ok) router.refresh();
  };
  return (
    <div className="flex flex-col gap-2">
      <ChoiceFieldset
        id="simple-sets"
        type="radio"
        name="setsForAll"
        layout="grid"
        legend={translate("simple.workout.setsLegend")}
        hint={translate("simple.workout.setsHint")}
        options={SET_OPTIONS}
        isChecked={(value) => value === String(current)}
        onToggle={(value) => void choose(Number(value))}
      />
      <SaveFeedback step={step} />
    </div>
  );
}
