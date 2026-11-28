import { describe, expect, it } from "vitest";
import { buildWorkout, buildWorkoutExercise } from "@/test/training-fixtures";
import { applySetsToAll, sharedSetCount, SIMPLE_SET_CHOICES } from "./sets-for-all";

const WORKOUT = buildWorkout("A", 1, [
  buildWorkoutExercise(1, { sets: 3, category: "Força", notes: "Desça devagar" }),
  buildWorkoutExercise(2, { sets: 4, repsMin: 10, repsMax: 10, restSeconds: null }),
]);

describe("applySetsToAll (spec 016, D4)", () => {
  it("changes only the sets of every exercise, in order, keeping the rest of the prescription", () => {
    expect(applySetsToAll(WORKOUT, 2)).toEqual([
      { id: "workout-exercise-1", exerciseSlug: "fake-exercise-1", category: "Força", sets: 2, repsMin: 8, repsMax: 12, restSeconds: 60, notes: "Desça devagar" },
      { id: "workout-exercise-2", exerciseSlug: "fake-exercise-2", category: null, sets: 2, repsMin: 10, repsMax: 10, restSeconds: null, notes: null },
    ]);
  });
});

describe("sharedSetCount", () => {
  it("is the common number of sets", () => {
    expect(sharedSetCount(buildWorkout("B", 2, [buildWorkoutExercise(1), buildWorkoutExercise(2)]))).toBe(3);
  });

  it("is null when the exercises differ or the workout is empty", () => {
    expect(sharedSetCount(WORKOUT)).toBeNull();
    expect(sharedSetCount(buildWorkout("C", 3))).toBeNull();
  });
});

describe("SIMPLE_SET_CHOICES", () => {
  it("offers 2 to 5 sets", () => {
    expect(SIMPLE_SET_CHOICES).toEqual([2, 3, 4, 5]);
  });
});
