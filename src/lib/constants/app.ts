/** Installable app (step 3.8, spec 017 D2): hex mirrors of the globals.css tokens, for places that cannot read CSS (manifest, generated icons). */
export const APP_BACKGROUND_COLOR = "#12120e"; // --background
export const APP_ICON_FOREGROUND_COLOR = "#f3f3ea"; // --foreground
export const APP_ICON_ACCENT_COLOR = "#d8d54e"; // --accent-strong
/** System bar color: same as the icon and the screens' background (spec 017, D2). */
export const APP_THEME_COLOR = APP_BACKGROUND_COLOR;
export const APP_LANGUAGE = "pt-BR";

/** Manifest icons (src/app/icon.tsx); ids become /icon/<id>. */
export const APP_ICONS = [
  { id: "192", size: 192, purpose: "any" },
  { id: "512", size: 512, purpose: "any" },
  { id: "maskable", size: 512, purpose: "maskable" },
] as const;
/** Browser tab icons (<link rel="icon"> and favicon.ico), drawn with the compact geometry (spec 017, D4). */
export const FAVICON_ICONS = [
  { id: "16", size: 16 },
  { id: "32", size: 32 },
] as const;
export const APPLE_ICON_SIZE = 180;
/** Maskable icons: the OS may crop everything outside a central circle with 80% of the side (radius 0.4). */
export const MASKABLE_SAFE_ZONE_RADIUS = 0.4;
/** Share of the icon side taken by the 64x64 artboard in the maskable icon, to fit the safe zone. */
export const MASKABLE_ICON_SCALE = 0.8;
/** The approved artboard already has its own margins, so other icons draw it at full size. */
export const ICON_DRAWING_SCALE = 1;
