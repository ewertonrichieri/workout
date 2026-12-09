import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { APP_BACKGROUND_COLOR, APP_ICON_ACCENT_COLOR, APP_ICON_FOREGROUND_COLOR, APP_THEME_COLOR } from "@/lib/constants/app";

const GLOBALS_CSS = readFileSync(join(process.cwd(), "src", "app", "globals.css"), "utf8");

function readToken(name: string): string | undefined {
  return new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i").exec(GLOBALS_CSS)?.[1];
}

describe("brand colors", () => {
  it("mirror the theme tokens in globals.css (spec 017, D2)", () => {
    expect(APP_BACKGROUND_COLOR).toBe(readToken("background"));
    expect(APP_ICON_FOREGROUND_COLOR).toBe(readToken("foreground"));
    expect(APP_ICON_ACCENT_COLOR).toBe(readToken("accent-strong"));
  });

  it("uses the dark background as theme color, so the system bar matches the icon", () => {
    expect(APP_THEME_COLOR).toBe("#12120e");
  });
});
