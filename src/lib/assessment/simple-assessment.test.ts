import { describe, expect, it } from "vitest";
import type { SavedAssessment } from "./assessment-schema";
import { assessmentInputSchema } from "./assessment-schema";
import { buildMinuteChoices, buildSimpleAssessmentPayload, CURRENT_EQUIPMENT_CHOICE, defaultPlaceChoice, matchEquipmentPreset } from "./simple-assessment";

const VOCABULARY = ["barbell", "dumbbell", "bench", "band", "bodyweight", "pull-up-bar", "tire"];

const LATEST: SavedAssessment = {
  id: "assessment-1",
  createdAt: "2026-11-20T10:00:00.000Z",
  goal: "strength",
  experienceLevel: "intermediate",
  daysPerWeek: 4,
  sessionMinutes: 50,
  splitPreference: "split",
  equipmentSlugs: ["barbell", "band"],
  limitations: null,
};

const ANSWERS = { goal: "hypertrophy", place: "home_dumbbells", daysPerWeek: 3, sessionMinutes: 45, limitations: "" };

describe("buildSimpleAssessmentPayload (spec 016, D2)", () => {
  it("uses beginner and AI-decided split without a previous assessment", () => {
    const payload = buildSimpleAssessmentPayload(ANSWERS, null, VOCABULARY);
    expect(payload).toEqual({
      goal: "hypertrophy",
      experienceLevel: "beginner",
      daysPerWeek: 3,
      sessionMinutes: 45,
      splitPreference: "ai_decides",
      equipmentSlugs: ["dumbbell", "bench", "band", "bodyweight"],
      limitations: "",
    });
    expect(assessmentInputSchema.safeParse(payload).success).toBe(true);
  });

  it("keeps level and split of the latest assessment and can keep its equipment list", () => {
    const payload = buildSimpleAssessmentPayload({ ...ANSWERS, place: CURRENT_EQUIPMENT_CHOICE }, LATEST, VOCABULARY);
    expect(payload).toMatchObject({ experienceLevel: "intermediate", splitPreference: "split", equipmentSlugs: ["barbell", "band"] });
  });

  it("leaves the equipment empty when the place is unanswered, so the schema flags it", () => {
    const payload = buildSimpleAssessmentPayload({ ...ANSWERS, place: null }, null, VOCABULARY);
    expect(payload.equipmentSlugs).toEqual([]);
    expect(assessmentInputSchema.safeParse(payload).success).toBe(false);
  });
});

describe("matchEquipmentPreset", () => {
  it("finds the ready-made profile with exactly the same equipment, in any order", () => {
    expect(matchEquipmentPreset(["pull-up-bar", "bodyweight"], VOCABULARY)).toBe("bodyweight_only");
  });

  it("is null for a custom list", () => {
    expect(matchEquipmentPreset(["barbell", "band"], VOCABULARY)).toBeNull();
  });
});

describe("defaultPlaceChoice", () => {
  it("is unanswered without an assessment", () => {
    expect(defaultPlaceChoice(null, VOCABULARY)).toBeNull();
  });

  it("is the matching profile or the current list", () => {
    expect(defaultPlaceChoice({ ...LATEST, equipmentSlugs: ["bodyweight", "pull-up-bar"] }, VOCABULARY)).toBe("bodyweight_only");
    expect(defaultPlaceChoice(LATEST, VOCABULARY)).toBe(CURRENT_EQUIPMENT_CHOICE);
  });
});

describe("buildMinuteChoices", () => {
  it("offers 30, 45, 60 and 90 minutes", () => {
    expect(buildMinuteChoices(60)).toEqual([30, 45, 60, 90]);
  });

  it("adds a saved value outside the list, in order", () => {
    expect(buildMinuteChoices(50)).toEqual([30, 45, 50, 60, 90]);
  });
});
