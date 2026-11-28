import { describe, expect, it } from "vitest";
import { APP_MODE_COOKIE, DEFAULT_APP_MODE, parseAppMode } from "./app-mode";

describe("parseAppMode", () => {
  it("defaults to the simple mode", () => {
    expect(DEFAULT_APP_MODE).toBe("simple");
    expect(parseAppMode(undefined)).toBe("simple");
  });

  it("keeps a known mode", () => {
    expect(parseAppMode("advanced")).toBe("advanced");
    expect(parseAppMode("simple")).toBe("simple");
  });

  it("falls back to simple for an unknown value", () => {
    expect(parseAppMode("expert")).toBe("simple");
  });

  it("uses a named cookie", () => {
    expect(APP_MODE_COOKIE).toBe("app_mode");
  });
});
