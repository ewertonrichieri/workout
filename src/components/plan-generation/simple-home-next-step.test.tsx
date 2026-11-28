import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { GenerationStatus } from "@/lib/plan-generation/plan-generation-service";
import { SimpleHomeNextStep } from "./simple-home-next-step";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

const BASE: GenerationStatus = { hasAssessment: false, hasActivePlan: false, hasLimitations: false, sessionMinutes: 60, renewal: null };

describe("SimpleHomeNextStep (spec 016)", () => {
  it("starts a new user with the short questions", () => {
    render(<SimpleHomeNextStep status={BASE} />);
    expect(screen.getByRole("heading", { name: "Vamos montar seu treino" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Começar" })).toHaveAttribute("href", "/assessment");
  });

  it("offers one button to build the workout once the answers are saved", () => {
    render(<SimpleHomeNextStep status={{ ...BASE, hasAssessment: true }} />);
    expect(screen.getByRole("button", { name: "Montar meu treino" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mudar minhas respostas" })).toHaveAttribute("href", "/assessment");
  });

  it("goes straight to the workout with an active plan", () => {
    render(<SimpleHomeNextStep status={{ ...BASE, hasAssessment: true, hasActivePlan: true }} />);
    expect(screen.getByRole("link", { name: "Treinar agora" })).toHaveAttribute("href", "/workout");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("keeps the renewal notice next to the button", () => {
    render(<SimpleHomeNextStep status={{ ...BASE, hasAssessment: true, hasActivePlan: true, renewal: { validUntil: "2026-12-13", remainingDays: 2, isExpired: false } }} />);
    expect(screen.getByText("Seu plano vence em 2 dias.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Treinar agora" })).toBeInTheDocument();
  });
});
