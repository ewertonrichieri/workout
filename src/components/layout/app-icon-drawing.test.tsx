import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { APPLE_ICON_VARIANT, resolveIconVariant } from "@/lib/brand/icon-variants";
import { AppIconDrawing } from "./app-icon-drawing";

function renderIcon(variant = resolveIconVariant("192")) {
  const { container } = render(<AppIconDrawing variant={variant} />);
  const frame = container.firstElementChild as HTMLElement;
  return { frame, symbol: frame.querySelector("svg") };
}

describe("AppIconDrawing", () => {
  it("draws the symbol on the dark background with lime plates and light strokes", () => {
    const { frame, symbol } = renderIcon();
    expect(frame.style.background).toBe("rgb(18, 18, 14)");
    expect(symbol?.querySelector("rect")).toHaveAttribute("fill", "#d8d54e");
    expect(symbol?.querySelector("path")).toHaveAttribute("stroke", "#f3f3ea");
    expect(symbol).toHaveAttribute("viewBox", "0 0 64 64");
  });

  it("rounds the corners like the approved icon (rx 15 of 64)", () => {
    expect(renderIcon().frame.style.borderRadius).toBe("45px");
  });

  it("fills the maskable icon edge to edge and draws inside the safe zone", () => {
    const { frame, symbol } = renderIcon(resolveIconVariant("maskable"));
    expect(frame.style.borderRadius).toBe("0");
    expect(symbol).toHaveAttribute("width", String(512 * 0.8));
  });

  it("draws the favicon without the bar", () => {
    const { symbol } = renderIcon(resolveIconVariant("16"));
    expect(symbol?.querySelectorAll("path")).toHaveLength(2);
    expect(symbol).toHaveAttribute("width", "16");
  });

  it("fills the apple icon edge to edge with the full drawing", () => {
    const { frame, symbol } = renderIcon(APPLE_ICON_VARIANT);
    expect(frame.style.borderRadius).toBe("0");
    expect(symbol?.querySelectorAll("path")).toHaveLength(3);
  });
});
