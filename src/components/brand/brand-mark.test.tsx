import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandMark } from "./brand-mark";

const HEX_COLOR = /#[0-9a-f]{3,8}\b/i;

describe("BrandMark", () => {
  it("is read as Marombu while showing the lowercase wordmark", () => {
    render(<BrandMark />);
    expect(screen.getByText("Marombu")).toHaveClass("sr-only");
    expect(screen.getByText("marombu")).toHaveAttribute("aria-hidden", "true");
  });

  it("hides the symbol from screen readers", () => {
    const { container } = render(<BrandMark />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("draws the full symbol cropped to its bounds", () => {
    const { container } = render(<BrandMark />);
    const symbol = container.querySelector("svg");
    expect(symbol).toHaveAttribute("viewBox", "5 19 54 29");
    expect(symbol?.querySelectorAll("rect")).toHaveLength(2);
    expect(symbol?.querySelectorAll("path")).toHaveLength(3);
  });

  it("paints only with theme tokens (no hex in the component)", () => {
    const { container } = render(<BrandMark />);
    const markup = container.innerHTML;
    expect(markup).not.toMatch(HEX_COLOR);
    expect(container.querySelector("rect")).toHaveAttribute("fill", "var(--accent-strong)");
    expect(container.querySelector("path")).toHaveAttribute("stroke", "var(--foreground)");
  });

  it("scales the symbol and the wordmark with the size", () => {
    const { container } = render(<BrandMark size="lg" />);
    expect(container.querySelector("svg")).toHaveClass("h-12");
    expect(screen.getByText("marombu")).toHaveClass("text-4xl");
  });
});
