/** Opening animation of the installed app (spec 018); the motion lives in src/app/globals.css. */
export const SPLASH_ATTRIBUTE = "data-splash";
/** Name of the last keyframes to run (globals.css): when it ends, the splash is over. */
export const SPLASH_EXIT_ANIMATION = "splash-exit";
/** Distance from the center of the page to the center of the screen, set by the inline script. */
export const SPLASH_OFFSET_PROPERTY = "--splash-offset";
/** The session storage dies with the app window, so the animation plays once per launch. */
export const SPLASH_SEEN_SESSION_KEY = "marombu:splash-seen";

/** Final size of the logo, in CSS pixels per unit of the 64x64 artboard: the open dumbbell fits a 320 px screen. */
export const SPLASH_PIXELS_PER_UNIT = 1.45;
/**
 * Size of the whole icon image on Android's own opening screen, in CSS pixels. Measured on a Galaxy A53
 * (recording of 2026-12-26, in Fisgu); the iPhone startup images use the same size.
 */
export const SYSTEM_SPLASH_ICON_SIZE_PX = 273.6;

/** How far the right plate moves to fit the whole name, in artboard units. */
export const SPLASH_DUMBBELL_GROWTH = 163.46;

/** "arombu" after the "m" of the logo: Geist 700 as paths, so it never waits for the web font. */
export const SPLASH_LETTER_PATHS: readonly string[] = [
  "M59.76 44.55Q55.98 44.55 53.59 42.79Q51.20 41.04 51.20 37.90Q51.20 34.67 53.23 32.92Q55.25 31.16 59.21 30.34L67.09 28.80Q67.09 26.43 66.02 25.22Q64.95 24.02 62.94 24.02Q60.99 24.02 59.89 24.90Q58.80 25.79 58.48 27.52L51.61 27.20Q52.29 23.20 55.23 21.13Q58.16 19.05 62.94 19.05Q68.41 19.05 71.16 21.65Q73.92 24.24 73.92 29.25V37.58Q73.92 38.63 74.26 38.97Q74.60 39.31 75.28 39.31H75.96V44.00Q75.65 44.09 74.94 44.18Q74.23 44.27 73.55 44.27Q72.09 44.27 70.84 43.77Q69.59 43.27 68.82 42.07Q68.04 40.86 68.04 38.63L68.64 39.08Q68.18 40.72 67.02 41.95Q65.86 43.18 64.01 43.86Q62.17 44.55 59.76 44.55ZM61.40 39.86Q63.08 39.86 64.36 39.20Q65.63 38.54 66.36 37.26Q67.09 35.99 67.09 34.26V33.07L61.53 34.26Q59.89 34.58 59.05 35.33Q58.21 36.08 58.21 37.26Q58.21 38.49 59.03 39.17Q59.85 39.86 61.40 39.86Z",
  "M78.19 44.00V19.60H84.66L84.89 26.70L84.39 26.56Q84.98 22.88 86.48 21.24Q87.98 19.60 90.62 19.60H92.85V25.24H90.62Q88.71 25.24 87.48 25.75Q86.25 26.25 85.64 27.34Q85.02 28.43 85.02 30.30V44.00Z",
  "M107.24 44.55Q103.51 44.55 100.73 42.98Q97.95 41.41 96.40 38.54Q94.86 35.67 94.86 31.80Q94.86 27.93 96.40 25.09Q97.95 22.24 100.73 20.65Q103.51 19.05 107.24 19.05Q110.97 19.05 113.75 20.65Q116.52 22.24 118.07 25.09Q119.62 27.93 119.62 31.80Q119.62 35.67 118.07 38.54Q116.52 41.41 113.75 42.98Q110.97 44.55 107.24 44.55ZM107.24 39.31Q109.79 39.31 111.20 37.33Q112.61 35.35 112.61 31.80Q112.61 28.25 111.20 26.27Q109.79 24.29 107.24 24.29Q104.69 24.29 103.28 26.27Q101.87 28.25 101.87 31.80Q101.87 35.35 103.28 37.33Q104.69 39.31 107.24 39.31Z",
  "M122.94 44.00V19.60H129.09L129.32 25.47L128.68 25.20Q129.18 23.24 130.20 21.88Q131.23 20.51 132.69 19.78Q134.14 19.05 135.87 19.05Q138.92 19.05 140.81 20.83Q142.70 22.60 143.25 25.61L142.38 25.65Q142.79 23.51 143.82 22.04Q144.84 20.56 146.34 19.80Q147.84 19.05 149.71 19.05Q152.26 19.05 154.08 20.10Q155.90 21.15 156.90 23.22Q157.90 25.29 157.90 28.29V44.00H151.08V30.21Q151.08 27.34 150.21 25.90Q149.35 24.47 147.39 24.47Q146.16 24.47 145.29 25.15Q144.43 25.84 143.95 27.13Q143.47 28.43 143.47 30.30V44.00H137.33V30.30Q137.33 27.48 136.51 25.97Q135.69 24.47 133.69 24.47Q132.46 24.47 131.57 25.15Q130.68 25.84 130.23 27.16Q129.77 28.48 129.77 30.30V44.00Z",
  "M176.57 44.55Q174.02 44.55 172.13 43.45Q170.24 42.36 169.19 40.40L169.06 44.00H162.55V11.68H169.38V23.06Q170.33 21.38 172.20 20.21Q174.06 19.05 176.57 19.05Q179.66 19.05 181.94 20.62Q184.22 22.19 185.47 25.06Q186.72 27.93 186.72 31.80Q186.72 35.67 185.47 38.54Q184.22 41.41 181.94 42.98Q179.66 44.55 176.57 44.55ZM174.66 39.31Q176.93 39.31 178.32 37.33Q179.71 35.35 179.71 31.80Q179.71 28.25 178.34 26.27Q176.98 24.29 174.70 24.29Q173.02 24.29 171.81 25.18Q170.61 26.06 169.99 27.75Q169.38 29.43 169.38 31.80Q169.38 34.12 169.99 35.81Q170.61 37.49 171.81 38.40Q173.02 39.31 174.66 39.31Z",
  "M198.06 44.55Q194.28 44.55 192.16 42.11Q190.04 39.68 190.04 35.31V19.60H196.87V33.71Q196.87 36.53 197.74 37.83Q198.60 39.13 200.47 39.13Q202.56 39.13 203.72 37.70Q204.88 36.26 204.88 33.39V19.60H211.71V44.00H205.48L205.29 36.99L206.16 37.17Q205.61 40.81 203.56 42.68Q201.51 44.55 198.06 44.55Z",
];

/** Static .png files, so the access proxy never redirects them to the login. */
export const APPLE_STARTUP_IMAGES_PATH = "/startup";

export interface AppleStartupScreen {
  width: number;
  height: number;
  pixelRatio: number;
}

/** iPhone screens in CSS pixels, portrait. A new size only needs a line here and `npm run icons:startup`. */
export const APPLE_STARTUP_SCREENS: readonly AppleStartupScreen[] = [
  { width: 320, height: 568, pixelRatio: 2 },
  { width: 375, height: 667, pixelRatio: 2 },
  { width: 414, height: 736, pixelRatio: 3 },
  { width: 375, height: 812, pixelRatio: 3 },
  { width: 414, height: 896, pixelRatio: 2 },
  { width: 414, height: 896, pixelRatio: 3 },
  { width: 390, height: 844, pixelRatio: 3 },
  { width: 428, height: 926, pixelRatio: 3 },
  { width: 393, height: 852, pixelRatio: 3 },
  { width: 430, height: 932, pixelRatio: 3 },
  { width: 402, height: 874, pixelRatio: 3 },
  { width: 420, height: 912, pixelRatio: 3 },
  { width: 440, height: 956, pixelRatio: 3 },
];
