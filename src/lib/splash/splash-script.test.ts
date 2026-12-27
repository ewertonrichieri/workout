import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SPLASH_ATTRIBUTE, SPLASH_EXIT_ANIMATION, SPLASH_OFFSET_PROPERTY } from "@/lib/constants/splash";
import { buildSplashScript } from "@/lib/splash/splash-script";

interface Device {
  standaloneMode?: boolean;
  iosStandalone?: boolean;
  reducedMotion?: boolean;
  desktop?: boolean;
}

function openApp({ standaloneMode = false, iosStandalone = false, reducedMotion = false, desktop = false }: Device): void {
  const answers: Record<string, boolean> = {
    "(display-mode: standalone)": standaloneMode,
    "(prefers-reduced-motion: reduce)": reducedMotion,
    "(pointer: coarse)": !desktop,
  };
  window.matchMedia = ((query: string) => ({ matches: answers[query] })) as typeof window.matchMedia;
  Object.defineProperty(window.navigator, "standalone", { value: iosStandalone, configurable: true });
  new Function(buildSplashScript())();
}

function setScreen(screenHeight: number, pageHeight: number): void {
  Object.defineProperty(window.screen, "height", { value: screenHeight, configurable: true });
  Object.defineProperty(window, "innerHeight", { value: pageHeight, configurable: true });
}

function endAnimation(animationName: string): void {
  const event = new Event("animationend", { bubbles: true });
  Object.defineProperty(event, "animationName", { value: animationName });
  document.body.dispatchEvent(event);
}

const isPlaying = () => document.documentElement.hasAttribute(SPLASH_ATTRIBUTE);
const startOffset = () => document.documentElement.style.getPropertyValue(SPLASH_OFFSET_PROPERTY);

describe("buildSplashScript", () => {
  beforeEach(() => {
    endAnimation(SPLASH_EXIT_ANIMATION);
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([{ standaloneMode: true }, { iosStandalone: true }])("plays in the app installed on a phone (%o)", (device) => {
    openApp(device);
    expect(isPlaying()).toBe(true);
  });

  it.each([
    ["a browser tab", {}],
    ["the app installed on a computer", { standaloneMode: true, desktop: true }],
    ["a phone set to less motion", { standaloneMode: true, reducedMotion: true }],
  ])("does not play in %s", (_place, device) => {
    openApp(device);
    expect(isPlaying()).toBe(false);
  });

  it("plays once per launch, not on a reload inside the app", () => {
    openApp({ standaloneMode: true });
    endAnimation("another-animation");
    expect(isPlaying()).toBe(true);
    endAnimation(SPLASH_EXIT_ANIMATION);
    expect(isPlaying()).toBe(false);

    openApp({ standaloneMode: true });
    expect(isPlaying()).toBe(false);
  });

  it("opens the app without the animation when the storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => openApp({ standaloneMode: true })).not.toThrow();
    expect(isPlaying()).toBe(false);
  });

  it.each([
    ["Android, between the status and navigation bars", 853, 773, { standaloneMode: true }, "8px"],
    ["the iPhone, under the status bar", 852, 852, { standaloneMode: true, iosStandalone: true }, "0px"],
    ["an iPhone that leaves a gap at the bottom", 852, 793, { standaloneMode: true, iosStandalone: true }, "29.5px"],
    ["a split screen, where the sizes say nothing", 853, 400, { standaloneMode: true }, "0px"],
  ])("starts where the phone leaves its own logo: %s", (_place, screenHeight, pageHeight, device, offset) => {
    setScreen(screenHeight, pageHeight);
    openApp(device);
    expect(startOffset()).toBe(offset);
    endAnimation(SPLASH_EXIT_ANIMATION);
    expect(startOffset()).toBe("");
  });
});
