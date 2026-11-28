"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { assessmentInputSchema, findAssessmentFieldErrors, type AssessmentField } from "@/lib/assessment/assessment-schema";
import type { SimpleAssessmentPayload } from "@/lib/assessment/simple-assessment";
import { APP_ROUTES } from "@/lib/constants/routes";
import { sendJsonRequest } from "@/lib/http/send-json-request";
import { translate } from "@/lib/i18n/translate";
import { PLANS_ENDPOINT } from "@/components/plan-generation/generate-plan-button";
import { ASSESSMENTS_ENDPOINT } from "./assessment-form";
import { describeFieldError } from "./assessment-form-values";

export type SimpleSubmitStep =
  | { name: "idle" }
  | { name: "confirming"; payload: SimpleAssessmentPayload }
  | { name: "saving" }
  | { name: "generating" }
  | { name: "error"; message: string; canRetryGeneration: boolean };

export type SimpleFieldErrors = Partial<Record<AssessmentField, string>>;

function toFieldErrors(fields: AssessmentField[]): SimpleFieldErrors {
  const message = (field: AssessmentField) => (field === "equipmentSlugs" ? translate("simple.assessment.placeError") : describeFieldError(field));
  return Object.fromEntries(fields.map((field) => [field, message(field)]));
}

/** Saves the answers, then asks the AI for the plan and opens it (spec 016, D3). */
export function useSimpleAssessmentSubmit(hasActivePlan: boolean) {
  const router = useRouter();
  const [step, setStep] = useState<SimpleSubmitStep>({ name: "idle" });
  const [fieldErrors, setFieldErrors] = useState<SimpleFieldErrors>({});

  const generate = async () => {
    setStep({ name: "generating" });
    const result = await sendJsonRequest(PLANS_ENDPOINT, "POST", { replaceActivePlan: hasActivePlan }, translate("planGeneration.failed"));
    if (result.ok) router.push(APP_ROUTES.workout);
    else setStep({ name: "error", message: result.message, canRetryGeneration: true });
  };

  const saveAndGenerate = async (payload: SimpleAssessmentPayload) => {
    setStep({ name: "saving" });
    const result = await sendJsonRequest(ASSESSMENTS_ENDPOINT, "POST", payload, translate("assessment.failed"));
    if (result.ok) await generate();
    else setStep({ name: "error", message: result.message, canRetryGeneration: false });
  };

  const submit = (payload: SimpleAssessmentPayload) => {
    const parsed = assessmentInputSchema.safeParse(payload);
    setFieldErrors(parsed.success ? {} : toFieldErrors(findAssessmentFieldErrors(parsed.error)));
    if (!parsed.success) return setStep({ name: "error", message: translate("assessment.fixErrors"), canRetryGeneration: false });
    if (hasActivePlan) return setStep({ name: "confirming", payload });
    void saveAndGenerate(payload);
  };

  return { step, fieldErrors, submit, saveAndGenerate, generate, cancel: () => setStep({ name: "idle" }) };
}
