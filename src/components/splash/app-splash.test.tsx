import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SPLASH_ATTRIBUTE, SPLASH_EXIT_ANIMATION } from "@/lib/constants/splash";
import { AppSplash } from "./app-splash";

describe("AppSplash", () => {
  const styles = readFileSync(join(process.cwd(), "src", "app", "globals.css"), "utf8");

  it("is decorative: hidden from screen readers and without text", () => {
    const { container } = render(<AppSplash />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container).toHaveTextContent("");
  });

  it("keeps a single m (the one of the logo) and writes the 6 letters that follow it", () => {
    const { container } = render(<AppSplash />);
    expect(container.querySelectorAll(".splash-first-letter")).toHaveLength(1);
    expect(container.querySelectorAll(".splash-letter")).toHaveLength(6);
  });

  it("paints only with theme tokens (no hex in the component)", () => {
    const { container } = render(<AppSplash />);
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });

  it("shares the attribute and the exit animation name with the stylesheet", () => {
    expect(styles).toContain(`html[${SPLASH_ATTRIBUTE}] .app-splash`);
    expect(styles).toContain(`@keyframes ${SPLASH_EXIT_ANIMATION}`);
  });
});
