"use client";

import type { FormEvent } from "react";
import type { SavedAssessment } from "@/lib/assessment/assessment-schema";
import {
  buildMinuteChoices,
  buildSimpleAssessmentPayload,
  CURRENT_EQUIPMENT_CHOICE,
  defaultPlaceChoice,
  type SimpleAssessmentAnswers,
} from "@/lib/assessment/simple-assessment";
import type { CatalogTerm } from "@/lib/catalog/exercises/exercise-types";
import { DEFAULT_DAYS_PER_WEEK, DEFAULT_SESSION_MINUTES, MAX_DAYS_PER_WEEK, MAX_LIMITATIONS_LENGTH, MIN_DAYS_PER_WEEK } from "@/lib/constants/assessment";
import { EQUIPMENT_PRESETS } from "@/lib/constants/equipment-detection";
import { PLAN_GOALS } from "@/lib/constants/training";
import { translate } from "@/lib/i18n/translate";
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from "@/components/readiness/readiness-styles";
import { ChoiceFieldset, describedBy, FieldText, INPUT_CLASS, type ChoiceOption } from "./assessment-fields";
import { readAssessmentForm } from "./assessment-form-values";
import { useSimpleAssessmentSubmit, type SimpleFieldErrors, type SimpleSubmitStep } from "./use-simple-assessment-submit";

interface SimpleAssessmentFormProps {
  equipment: readonly CatalogTerm[];
  latest: SavedAssessment | null;
  hasActivePlan: boolean;
}

const PLACE_FIELD = "place";
const GOAL_OPTIONS: ChoiceOption[] = PLAN_GOALS.map((goal) => ({ value: goal, label: translate(`assessment.goals.${goal}`) }));
const DAY_OPTIONS: ChoiceOption[] = Array.from({ length: MAX_DAYS_PER_WEEK - MIN_DAYS_PER_WEEK + 1 }, (_, index) => {
  const days = String(MIN_DAYS_PER_WEEK + index);
  return { value: days, label: days };
});
const LIMITATIONS_HINT = translate("simple.assessment.limitationsHint");

function buildPlaceOptions(latest: SavedAssessment | null, current: string | null): ChoiceOption[] {
  const presets: ChoiceOption[] = EQUIPMENT_PRESETS.map((preset) => ({ value: preset, label: translate(`equipmentDetection.presets.${preset}`) }));
  if (latest && current === CURRENT_EQUIPMENT_CHOICE) presets.push({ value: CURRENT_EQUIPMENT_CHOICE, label: translate("simple.assessment.currentEquipment") });
  return presets;
}

function buildMinuteOptions(savedMinutes: number): ChoiceOption[] {
  return buildMinuteChoices(savedMinutes).map((minutes) => ({ value: String(minutes), label: translate("simple.assessment.minutesOption", { count: minutes }) }));
}

function readAnswers(data: FormData): SimpleAssessmentAnswers {
  const { goal, daysPerWeek, sessionMinutes, limitations } = readAssessmentForm(data);
  const place = data.get(PLACE_FIELD);
  return { goal, place: typeof place === "string" ? place : null, daysPerWeek, sessionMinutes, limitations };
}

function LimitationsField({ defaultValue, error }: { defaultValue: string; error?: string }) {
  const id = "simple-assessment-limitations";
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold">{translate("simple.assessment.limitationsLabel")}</label>
      <textarea id={id} name="limitations" rows={2} maxLength={MAX_LIMITATIONS_LENGTH} defaultValue={defaultValue} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, LIMITATIONS_HINT, error)} className={`${INPUT_CLASS} py-2`} />
      <FieldText id={id} hint={LIMITATIONS_HINT} error={error} />
    </div>
  );
}

interface SubmitAreaProps {
  step: SimpleSubmitStep;
  onConfirm: () => void;
  onCancel: () => void;
  onRetry: () => void;
}

function ConfirmReplace({ onConfirm, onCancel }: Pick<SubmitAreaProps, "onConfirm" | "onCancel">) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4">
      <p>{translate("planGeneration.confirmReplace")}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onConfirm} className={PRIMARY_BUTTON_CLASS}>{translate("planGeneration.confirmButton")}</button>
        <button type="button" onClick={onCancel} className={SECONDARY_BUTTON_CLASS}>{translate("planGeneration.cancelButton")}</button>
      </div>
    </div>
  );
}

function SubmitArea({ step, onConfirm, onCancel, onRetry }: SubmitAreaProps) {
  if (step.name === "confirming") return <ConfirmReplace onConfirm={onConfirm} onCancel={onCancel} />;
  const isBusy = step.name === "saving" || step.name === "generating";
  const label = step.name === "saving" ? "simple.assessment.saving" : step.name === "generating" ? "planGeneration.generating" : "simple.assessment.submit";
  return (
    <div className="flex flex-col gap-2">
      {step.name === "generating" && <p role="status" className="text-muted">{translate("planGeneration.generatingHint")}</p>}
      {step.name === "error" && <p role="alert" className="font-medium text-accent-strong">{step.message}</p>}
      {step.name === "error" && step.canRetryGeneration
        ? <button type="button" onClick={onRetry} className={PRIMARY_BUTTON_CLASS}>{translate("simple.assessment.retry")}</button>
        : <button type="submit" disabled={isBusy} aria-busy={isBusy} className={PRIMARY_BUTTON_CLASS}>{translate(label)}</button>}
    </div>
  );
}

function SimpleQuestions({ latest, place, errors }: { latest: SavedAssessment | null; place: string | null; errors: SimpleFieldErrors }) {
  const days = String(latest?.daysPerWeek ?? DEFAULT_DAYS_PER_WEEK);
  const minutes = latest?.sessionMinutes ?? DEFAULT_SESSION_MINUTES;
  return (
    <>
      <ChoiceFieldset id="simple-goal" type="radio" name="goal" legend={translate("simple.assessment.goalLegend")} options={GOAL_OPTIONS} isChecked={(value) => value === latest?.goal} error={errors.goal} />
      <ChoiceFieldset id="simple-place" type="radio" name={PLACE_FIELD} legend={translate("simple.assessment.placeLegend")} options={buildPlaceOptions(latest, place)} isChecked={(value) => value === place} error={errors.equipmentSlugs} />
      <ChoiceFieldset id="simple-days" type="radio" name="daysPerWeek" layout="grid" legend={translate("simple.assessment.daysLegend")} options={DAY_OPTIONS} isChecked={(value) => value === days} error={errors.daysPerWeek} />
      <ChoiceFieldset id="simple-minutes" type="radio" name="sessionMinutes" layout="grid" legend={translate("simple.assessment.minutesLegend")} options={buildMinuteOptions(minutes)} isChecked={(value) => value === String(minutes)} error={errors.sessionMinutes} />
      <LimitationsField defaultValue={latest?.limitations ?? ""} error={errors.limitations} />
    </>
  );
}

/** Simple mode assessment (spec 016, D2/D3): a few taps, then "Montar meu treino" saves and asks the AI. */
export function SimpleAssessmentForm({ equipment, latest, hasActivePlan }: SimpleAssessmentFormProps) {
  const vocabularySlugs = equipment.map((term) => term.slug);
  const place = defaultPlaceChoice(latest, vocabularySlugs);
  const { step, fieldErrors, submit, saveAndGenerate, generate, cancel } = useSimpleAssessmentSubmit(hasActivePlan);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit(buildSimpleAssessmentPayload(readAnswers(new FormData(event.currentTarget)), latest, vocabularySlugs));
  };
  const confirm = () => step.name === "confirming" && void saveAndGenerate(step.payload);
  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <p className="text-muted">{translate("simple.assessment.intro")}</p>
      <SimpleQuestions latest={latest} place={place} errors={fieldErrors} />
      <SubmitArea step={step} onConfirm={confirm} onCancel={cancel} onRetry={() => void generate()} />
    </form>
  );
}
