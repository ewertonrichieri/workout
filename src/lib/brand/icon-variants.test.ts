import { describe, expect, it } from "vitest";
import { MASKABLE_ICON_SCALE, MASKABLE_SAFE_ZONE_RADIUS } from "@/lib/constants/app";
import { BRAND_ARTBOARD_SIZE, BRAND_MARK_BOUNDS, BRAND_MARK_COMPACT_GEOMETRY, BRAND_MARK_GEOMETRY, BRAND_SYMBOL_VIEWBOX } from "@/lib/constants/brand";
import { APPLE_ICON_VARIANT, GENERATED_ICONS, measureFarthestDistance, resolveIconVariant } from "./icon-variants";

describe("brand mark geometry", () => {
  it("keeps the approved 64x64 drawing", () => {
    expect(BRAND_MARK_GEOMETRY).toEqual({
      plates: [
        { x: 5, y: 20, width: 9, height: 28, radius: 3.5 },
        { x: 50, y: 20, width: 9, height: 28, radius: 3.5 },
      ],
      bar: { path: "M14 41 H50", strokeWidth: 5 },
      letter: { paths: ["M19 41 V29 A6.5 6.5 0 0 1 32 29 V41", "M32 29 A6.5 6.5 0 0 1 45 29 V41"], strokeWidth: 6.5 },
    });
  });

  it("drops the bar and thickens the strokes in the compact (favicon) drawing", () => {
    expect(BRAND_MARK_COMPACT_GEOMETRY.bar).toBeNull();
    expect(BRAND_MARK_COMPACT_GEOMETRY.letter.strokeWidth).toBeGreaterThan(BRAND_MARK_GEOMETRY.letter.strokeWidth);
    expect(BRAND_MARK_COMPACT_GEOMETRY.plates[0].width).toBeGreaterThan(BRAND_MARK_GEOMETRY.plates[0].width);
  });

  it("crops the symbol viewBox to the drawing bounds, with every plate inside", () => {
    expect(BRAND_SYMBOL_VIEWBOX).toBe("5 19 54 29");
    for (const plate of BRAND_MARK_GEOMETRY.plates) {
      expect(plate.x).toBeGreaterThanOrEqual(BRAND_MARK_BOUNDS.minX);
      expect(plate.y).toBeGreaterThanOrEqual(BRAND_MARK_BOUNDS.minY);
      expect(plate.x + plate.width).toBeLessThanOrEqual(BRAND_MARK_BOUNDS.maxX);
      expect(plate.y + plate.height).toBeLessThanOrEqual(BRAND_MARK_BOUNDS.maxY);
    }
  });
});

describe("resolveIconVariant", () => {
  it("lists the favicons before the manifest icons", () => {
    expect(GENERATED_ICONS.map((icon) => [icon.id, icon.size])).toEqual([["16", 16], ["32", 32], ["192", 192], ["512", 512], ["maskable", 512]]);
  });

  it.each(["16", "32"])("draws the %s px favicon with the compact geometry on a rounded square", (id) => {
    expect(resolveIconVariant(id)).toEqual({ size: Number(id), geometry: BRAND_MARK_COMPACT_GEOMETRY, background: "rounded", scale: 1 });
  });

  it.each(["192", "512"])("draws the %s px manifest icon with the full geometry on a rounded square", (id) => {
    expect(resolveIconVariant(id)).toEqual({ size: Number(id), geometry: BRAND_MARK_GEOMETRY, background: "rounded", scale: 1 });
  });

  it("fills the maskable icon edge to edge and shrinks the drawing", () => {
    expect(resolveIconVariant("maskable")).toEqual({ size: 512, geometry: BRAND_MARK_GEOMETRY, background: "square", scale: MASKABLE_ICON_SCALE });
  });

  it("falls back to the first manifest icon for an unknown id", () => {
    expect(resolveIconVariant("unknown")).toEqual(resolveIconVariant("192"));
  });

  it("fills the apple icon edge to edge (iOS rounds it and rejects transparency)", () => {
    expect(APPLE_ICON_VARIANT).toEqual({ size: 180, geometry: BRAND_MARK_GEOMETRY, background: "square", scale: 1 });
  });
});

describe("maskable safe zone", () => {
  it("measures the farthest bounds corner from the artboard center", () => {
    expect(measureFarthestDistance({ minX: 0, minY: 0, maxX: 64, maxY: 64 })).toBeCloseTo(Math.hypot(32, 32));
  });

  it("keeps the whole drawing inside the central 80% circle", () => {
    const farthest = (measureFarthestDistance(BRAND_MARK_BOUNDS) * MASKABLE_ICON_SCALE) / BRAND_ARTBOARD_SIZE;
    expect(farthest).toBeLessThanOrEqual(MASKABLE_SAFE_ZONE_RADIUS);
  });

  it("would leave the safe zone without the maskable scale", () => {
    expect(measureFarthestDistance(BRAND_MARK_BOUNDS) / BRAND_ARTBOARD_SIZE).toBeGreaterThan(MASKABLE_SAFE_ZONE_RADIUS);
  });
});
