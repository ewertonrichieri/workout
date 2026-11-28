import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SavedAssessment } from "@/lib/assessment/assessment-schema";
import { SimpleAssessmentForm } from "./simple-assessment-form";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));

const EQUIPMENT = [
  { slug: "bench", name: "Banco" },
  { slug: "bodyweight", name: "Peso corporal" },
  { slug: "dumbbell", name: "Halteres" },
  { slug: "pull-up-bar", name: "Barra fixa" },
];

const LATEST: SavedAssessment = {
  id: "11111111-1111-4111-8111-111111111111",
  createdAt: "2026-11-26T10:00:00.000Z",
  goal: "strength",
  experienceLevel: "advanced",
  daysPerWeek: 5,
  sessionMinutes: 75,
  splitPreference: "split",
  equipmentSlugs: ["dumbbell"],
  limitations: null,
};

type FetchCall = [string, RequestInit?];

function mockResponses(...responses: { status: number; body: unknown }[]) {
  const queue = [...responses];
  const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () => {
    const next = queue.shift() ?? { status: 500, body: { success: false } };
    return new Response(JSON.stringify(next.body), { status: next.status, headers: { "Content-Type": "application/json" } });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function bodyOf(call: FetchCall | undefined): unknown {
  return JSON.parse(String(call?.[1]?.body));
}

const OK = { status: 201, body: { success: true, data: {} } };

afterEach(() => {
  vi.unstubAllGlobals();
  push.mockReset();
});

describe("SimpleAssessmentForm (spec 016)", () => {
  it("asks only the short questions", () => {
    render(<SimpleAssessmentForm equipment={EQUIPMENT} latest={null} hasActivePlan={false} />);
    expect(screen.getByRole("group", { name: "Qual é o seu objetivo?" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Onde você vai treinar?" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Quantos dias por semana?" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Quanto tempo por treino?" })).toBeInTheDocument();
    expect(screen.getByLabelText("Tem alguma dor ou lesão? (opcional)")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: /nível/i })).not.toBeInTheDocument();
  });

  it("saves the answers, builds the workout with the AI and opens it", async () => {
    const fetchMock = mockResponses(OK, OK);
    render(<SimpleAssessmentForm equipment={EQUIPMENT} latest={null} hasActivePlan={false} />);
    fireEvent.click(screen.getByRole("radio", { name: "Hipertrofia (ganhar massa)" }));
    fireEvent.click(screen.getByRole("radio", { name: "Só peso corporal" }));
    fireEvent.click(screen.getByRole("button", { name: "Montar meu treino" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/workout"));
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/assessments");
    expect(bodyOf(fetchMock.mock.calls[0])).toMatchObject({ goal: "hypertrophy", experienceLevel: "beginner", splitPreference: "ai_decides", daysPerWeek: 3, sessionMinutes: 60, equipmentSlugs: ["bodyweight", "pull-up-bar"] });
    expect(fetchMock.mock.calls[1]?.[0]).toBe("/api/plans");
    expect(bodyOf(fetchMock.mock.calls[1])).toEqual({ replaceActivePlan: false });
  });

  it("points to the unanswered questions without calling the API", () => {
    const fetchMock = mockResponses();
    render(<SimpleAssessmentForm equipment={EQUIPMENT} latest={null} hasActivePlan={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Montar meu treino" }));
    expect(screen.getByText("Escolha onde você vai treinar.")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Confira os campos destacados.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps the saved answers and asks before replacing the active plan", async () => {
    const fetchMock = mockResponses(OK, OK);
    render(<SimpleAssessmentForm equipment={EQUIPMENT} latest={LATEST} hasActivePlan />);
    expect(screen.getByRole("radio", { name: "Minha lista atual de equipamentos" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "75 min" })).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Montar meu treino" }));
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Substituir plano" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/workout"));
    expect(bodyOf(fetchMock.mock.calls[0])).toMatchObject({ goal: "strength", experienceLevel: "advanced", splitPreference: "split", equipmentSlugs: ["dumbbell"] });
    expect(bodyOf(fetchMock.mock.calls[1])).toEqual({ replaceActivePlan: true });
  });

  it("keeps the answers when the AI fails and retries only the generation", async () => {
    const fetchMock = mockResponses(OK, { status: 429, body: { success: false, error: "Limite atingido." } }, OK);
    render(<SimpleAssessmentForm equipment={EQUIPMENT} latest={LATEST} hasActivePlan={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Montar meu treino" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Limite atingido.");
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/workout"));
    expect(fetchMock.mock.calls.map((call) => call[0])).toEqual(["/api/assessments", "/api/plans", "/api/plans"]);
  });
});
