import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildPlanOverview, buildWorkout, buildWorkoutExercise } from "@/test/training-fixtures";
import { SimpleWorkoutView } from "./simple-workout-view";

const WORKOUT_A = buildWorkout("A", 1, [
  buildWorkoutExercise(1, { category: "Neuromuscular", sets: 3, repsMin: 10, repsMax: 10, restSeconds: 90, notes: "Cadência lenta" }),
  buildWorkoutExercise(2, { category: "Força", sets: 3, restSeconds: null }),
]);
const WORKOUT_B = buildWorkout("B", 2, [buildWorkoutExercise(3, { sets: 4 }), buildWorkoutExercise(4, { sets: 2 })]);
const SESSION_ID = "33333333-3333-4333-8333-333333333333";

type FetchCall = [string, RequestInit];

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function lastCall(fetchMock: ReturnType<typeof mockFetch>): { url: string; method: string | undefined; body: unknown } {
  const [url, init] = fetchMock.mock.calls.at(-1) as unknown as FetchCall;
  return { url, method: init.method, body: JSON.parse(String(init.body)) };
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.localStorage.clear();
});

describe("SimpleWorkoutView (spec 016)", () => {
  it("shows each exercise with photo, name, one-line prescription, the AI note and the demonstration", () => {
    render(<SimpleWorkoutView overview={buildPlanOverview([WORKOUT_A])} />);
    const card = screen.getByRole("article", { name: "Exercício falso 1" });
    expect(within(card).getByRole("link", { name: "Exercício falso 1" })).toHaveAttribute("href", "/exercises/fake-exercise-1");
    expect(within(card).getByText("3 séries · 10 repetições · Descanso: 1 min 30 s")).toBeInTheDocument();
    expect(within(card).getByText("Cadência lenta")).toBeInTheDocument();
    expect(within(card).queryByText("Ver demonstração")).not.toBeInTheDocument();
    expect(within(card).getByRole("button", { name: "Trocar exercício" })).toBeInTheDocument();
  });

  it("plays the video from the small square of the card", () => {
    const video = { mediaType: "video" as const, url: "https://cdn.example.test/a.mp4", thumbnailUrl: null, source: "workout-free-videos", license: "CC0-1.0" };
    const withVideo = buildWorkoutExercise(5);
    withVideo.exercise = { ...withVideo.exercise, coverMedia: video, media: [video] };
    render(<SimpleWorkoutView overview={buildPlanOverview([buildWorkout("A", 1, [withVideo])])} />);
    fireEvent.click(screen.getByRole("button", { name: "Ver demonstração de Exercício falso 5" }));
    expect(screen.getByRole("dialog", { name: "Demonstração de Exercício falso 5" })).toBeInTheDocument();
  });

  it("hides the trainer-level controls", () => {
    render(<SimpleWorkoutView overview={buildPlanOverview([WORKOUT_A])} />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.queryByText(/Como você está hoje/)).not.toBeInTheDocument();
    expect(screen.queryByText("Mais opções")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Editar treino/ })).not.toBeInTheDocument();
    expect(screen.queryByText("Neuromuscular")).not.toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("keeps the tabs of a split plan", () => {
    render(<SimpleWorkoutView overview={buildPlanOverview([WORKOUT_A, WORKOUT_B])} requestedLabel="B" />);
    expect(screen.getByRole("link", { name: "Treino B" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("article", { name: "Exercício falso 3" })).toBeInTheDocument();
  });

  it("changes the sets of every exercise at once", async () => {
    const fetchMock = mockFetch(200, { success: true, data: {} });
    render(<SimpleWorkoutView overview={buildPlanOverview([WORKOUT_A])} />);
    const group = screen.getByRole("group", { name: "Séries em todos os exercícios" });
    expect(within(group).getByRole("radio", { name: "3" })).toBeChecked();
    fireEvent.click(within(group).getByRole("radio", { name: "4" }));
    expect(await screen.findByText("Séries atualizadas.")).toBeInTheDocument();
    const call = lastCall(fetchMock);
    expect(call).toMatchObject({ url: `/api/workouts/${WORKOUT_A.id}/exercises`, method: "PUT" });
    expect(call.body).toEqual({ exercises: expect.arrayContaining([expect.objectContaining({ id: "workout-exercise-1", sets: 4 }), expect.objectContaining({ id: "workout-exercise-2", sets: 4 })]) });
  });

  it("marks no choice when the exercises have different sets and explains a failure", async () => {
    mockFetch(500, { success: false, error: "Erro interno." });
    render(<SimpleWorkoutView overview={buildPlanOverview([WORKOUT_A, WORKOUT_B])} requestedLabel="B" />);
    const group = screen.getByRole("group", { name: "Séries em todos os exercícios" });
    expect(within(group).queryByRole("radio", { checked: true })).not.toBeInTheDocument();
    fireEvent.click(within(group).getByRole("radio", { name: "2" }));
    expect(await screen.findByText("Erro interno.")).toBeInTheDocument();
    expect(within(group).queryByRole("radio", { checked: true })).not.toBeInTheDocument();
  });

  it("finishes the whole workout with one tap, without sets", async () => {
    const fetchMock = mockFetch(201, { success: true, data: { sessionId: SESSION_ID } });
    render(<SimpleWorkoutView overview={buildPlanOverview([WORKOUT_A])} />);
    const buttons = screen.getAllByRole("button", { name: "Finalizar treino" });
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]);
    expect(await screen.findByText("Treino salvo. Bom trabalho!")).toBeInTheDocument();
    const call = lastCall(fetchMock);
    expect(call).toMatchObject({ url: "/api/workout-sessions", method: "POST" });
    expect(call.body).toMatchObject({ workoutId: WORKOUT_A.id, sets: [], readinessCheckinId: null, substitutions: [] });
  });

  it("keeps the workout and explains when saving fails", async () => {
    mockFetch(500, { success: false });
    render(<SimpleWorkoutView overview={buildPlanOverview([WORKOUT_A])} />);
    fireEvent.click(screen.getByRole("button", { name: "Finalizar treino" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível salvar o treino. Tente de novo."));
    expect(screen.getByRole("button", { name: "Finalizar treino" })).toBeEnabled();
  });

  it("offers to change the whole workout with the AI, asking before replacing the plan", () => {
    render(<SimpleWorkoutView overview={buildPlanOverview([WORKOUT_A])} />);
    fireEvent.click(screen.getByRole("button", { name: "Trocar treino" }));
    expect(screen.getByRole("button", { name: "Substituir plano" })).toBeInTheDocument();
  });

  it("keeps the health notice", () => {
    render(<SimpleWorkoutView overview={buildPlanOverview([WORKOUT_A])} hasLimitations />);
    expect(screen.getByRole("note", { name: "Aviso de saúde" })).toHaveTextContent("Você informou uma lesão ou limitação");
  });
});
