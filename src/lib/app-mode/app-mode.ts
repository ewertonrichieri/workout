/** Screen mode (spec 016): "simple" hides the trainer-level controls; "advanced" shows everything. */
export const APP_MODES = ["simple", "advanced"] as const;
export type AppMode = (typeof APP_MODES)[number];

export const DEFAULT_APP_MODE: AppMode = "simple";
/** Stored per device (decision D1), read on the server to render the right screen. */
export const APP_MODE_COOKIE = "app_mode";
export const APP_MODE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

function isAppMode(value: string): value is AppMode {
  return APP_MODES.some((mode) => mode === value);
}

/** Unknown or missing value → simple mode. */
export function parseAppMode(value: string | undefined): AppMode {
  return value !== undefined && isAppMode(value) ? value : DEFAULT_APP_MODE;
}

/** Form field of the profile switch. */
export const APP_MODE_FIELD = "mode";
