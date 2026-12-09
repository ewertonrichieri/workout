/** Marombu mark (spec 017, D3/D4): a dumbbell whose grip is a lowercase "m", in a 64x64 artboard. */
export const BRAND_ARTBOARD_SIZE = 64;
/** Corner radius of the app icon background, in artboard units. */
export const APP_ICON_CORNER_RADIUS = 15;

export interface BrandPlate {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

export interface BrandStroke {
  path: string;
  strokeWidth: number;
}

export interface BrandMarkGeometry {
  plates: readonly BrandPlate[];
  /** Horizontal bar under the "m"; null in the compact drawing. */
  bar: BrandStroke | null;
  letter: { paths: readonly string[]; strokeWidth: number };
}

/** Approved drawing, used from 180 px up and in the interface. */
export const BRAND_MARK_GEOMETRY: BrandMarkGeometry = {
  plates: [
    { x: 5, y: 20, width: 9, height: 28, radius: 3.5 },
    { x: 50, y: 20, width: 9, height: 28, radius: 3.5 },
  ],
  bar: { path: "M14 41 H50", strokeWidth: 5 },
  letter: { paths: ["M19 41 V29 A6.5 6.5 0 0 1 32 29 V41", "M32 29 A6.5 6.5 0 0 1 45 29 V41"], strokeWidth: 6.5 },
};

/** Favicon drawing (16 and 32 px): no bar, thicker "m" and larger plates so it stays readable. */
export const BRAND_MARK_COMPACT_GEOMETRY: BrandMarkGeometry = {
  plates: [
    { x: 2, y: 16, width: 13, height: 34, radius: 4 },
    { x: 49, y: 16, width: 13, height: 34, radius: 4 },
  ],
  bar: null,
  letter: { paths: ["M20 43 V29 A6 6 0 0 1 32 29 V43", "M32 29 A6 6 0 0 1 44 29 V43"], strokeWidth: 9 },
};

/** Box around the full drawing (plates and the top of the "m" stroke), in artboard units. */
export const BRAND_MARK_BOUNDS = { minX: 5, minY: 19, maxX: 59, maxY: 48 } as const;

/** viewBox of the symbol without background, cropped to the drawing. */
export const BRAND_SYMBOL_VIEWBOX = [
  BRAND_MARK_BOUNDS.minX,
  BRAND_MARK_BOUNDS.minY,
  BRAND_MARK_BOUNDS.maxX - BRAND_MARK_BOUNDS.minX,
  BRAND_MARK_BOUNDS.maxY - BRAND_MARK_BOUNDS.minY,
].join(" ");

export interface BrandSymbolColors {
  plate: string;
  stroke: string;
}

/** Symbol colors in the interface: theme tokens from globals.css (dark surfaces). */
export const BRAND_COLOR_TOKENS: BrandSymbolColors = { plate: "var(--accent-strong)", stroke: "var(--foreground)" };
