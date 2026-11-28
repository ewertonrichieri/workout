import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppModeSwitch } from "./app-mode-switch";

function readHiddenMode(): string | null {
  const form = screen.getByRole("button").closest("form");
  return form ? new FormData(form).get("mode")?.toString() ?? null : null;
}

describe("AppModeSwitch (spec 016)", () => {
  it("offers to turn the advanced mode on while in the simple mode", () => {
    render(<AppModeSwitch mode="simple" action={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Modo avançado" })).toBeInTheDocument();
    expect(screen.getByText("O Modo avançado está desligado. O app mostra só o essencial.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ligar Modo avançado" })).toBeInTheDocument();
    expect(readHiddenMode()).toBe("advanced");
  });

  it("offers to turn it off while in the advanced mode", () => {
    render(<AppModeSwitch mode="advanced" action={vi.fn()} />);
    expect(screen.getByText("O Modo avançado está ligado.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Desligar Modo avançado" })).toBeInTheDocument();
    expect(readHiddenMode()).toBe("simple");
  });
});
