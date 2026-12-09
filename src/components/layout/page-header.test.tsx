import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageHeader } from "./page-header";

describe("PageHeader", () => {
  it("shows only the title by default", () => {
    render(<PageHeader title="Agenda" />);
    expect(screen.getByRole("heading", { level: 1, name: "Agenda" })).toBeInTheDocument();
    expect(screen.queryByText("Marombu")).not.toBeInTheDocument();
  });

  it("shows the brand above the title when asked", () => {
    render(<PageHeader title="Início" showBrand />);
    expect(screen.getByText("Marombu")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Início" })).toBeInTheDocument();
  });
});
