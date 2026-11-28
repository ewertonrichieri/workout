import {
  DEFAULT_SPLIT_PREFERENCE,
  SIMPLE_DEFAULT_EXPERIENCE_LEVEL,
  SIMPLE_SESSION_MINUTES,
} from "@/lib/constants/assessment";
import { EQUIPMENT_PRESETS, type EquipmentPreset } from "@/lib/constants/equipment-detection";
import { resolvePresetSlugs } from "@/lib/equipment-detection/equipment-review";
import type { SavedAssessment } from "./assessment-schema";

/** "Minha lista atual": keeps the equipment of the latest assessment when it matches no profile. */
export const CURRENT_EQUIPMENT_CHOICE = "current";
export type PlaceChoice = EquipmentPreset | typeof CURRENT_EQUIPMENT_CHOICE;

/** Answers of the simple assessment as read from the form; the schema decides what is valid. */
export interface SimpleAssessmentAnswers {
  goal: string | null;
  place: string | null;
  daysPerWeek: number;
  sessionMinutes: number;
  limitations: string;
}

/** Raw body for POST /api/assessments (same shape as the full form). */
export interface SimpleAssessmentPayload {
  goal: string | null;
  experienceLevel: string;
  daysPerWeek: number;
  sessionMinutes: number;
  splitPreference: string;
  equipmentSlugs: string[];
  limitations: string;
}

function isEquipmentPreset(value: string): value is EquipmentPreset {
  return EQUIPMENT_PRESETS.some((preset) => preset === value);
}

function resolvePlaceSlugs(place: string | null, latest: SavedAssessment | null, vocabularySlugs: readonly string[]): string[] {
  if (place === CURRENT_EQUIPMENT_CHOICE) return latest ? [...latest.equipmentSlugs] : [];
  return place !== null && isEquipmentPreset(place) ? resolvePresetSlugs(place, vocabularySlugs) : [];
}

/** Level and split come from the latest assessment, else beginner and AI-decided (spec 016, D2). */
export function buildSimpleAssessmentPayload(
  answers: SimpleAssessmentAnswers,
  latest: SavedAssessment | null,
  vocabularySlugs: readonly string[],
): SimpleAssessmentPayload {
  return {
    goal: answers.goal,
    experienceLevel: latest?.experienceLevel ?? SIMPLE_DEFAULT_EXPERIENCE_LEVEL,
    daysPerWeek: answers.daysPerWeek,
    sessionMinutes: answers.sessionMinutes,
    splitPreference: latest?.splitPreference ?? DEFAULT_SPLIT_PREFERENCE,
    equipmentSlugs: resolvePlaceSlugs(answers.place, latest, vocabularySlugs),
    limitations: answers.limitations,
  };
}

function hasSameItems(first: readonly string[], second: readonly string[]): boolean {
  const items = new Set(first);
  return items.size === second.length && second.every((item) => items.has(item));
}

/** Ready-made profile whose equipment is exactly this list; null for a custom list. */
export function matchEquipmentPreset(slugs: readonly string[], vocabularySlugs: readonly string[]): EquipmentPreset | null {
  return EQUIPMENT_PRESETS.find((preset) => hasSameItems(resolvePresetSlugs(preset, vocabularySlugs), slugs)) ?? null;
}

/** Place marked when the form opens: unanswered for a new user. */
export function defaultPlaceChoice(latest: SavedAssessment | null, vocabularySlugs: readonly string[]): PlaceChoice | null {
  if (!latest) return null;
  return matchEquipmentPreset(latest.equipmentSlugs, vocabularySlugs) ?? CURRENT_EQUIPMENT_CHOICE;
}

/** 30, 45, 60 and 90 minutes, plus a saved value outside the list so it is never lost. */
export function buildMinuteChoices(savedMinutes: number): number[] {
  const choices: number[] = [...SIMPLE_SESSION_MINUTES];
  if (!choices.includes(savedMinutes)) choices.push(savedMinutes);
  return choices.sort((first, second) => first - second);
}
