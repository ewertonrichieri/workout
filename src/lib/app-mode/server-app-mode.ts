import "server-only";
import { cookies } from "next/headers";
import { getConfig } from "@/lib/config/config";
import { APP_MODE_COOKIE, APP_MODE_COOKIE_MAX_AGE_SECONDS, parseAppMode, type AppMode } from "./app-mode";

/** Mode of this device, read from the request cookie (spec 016, D1). */
export async function getAppMode(): Promise<AppMode> {
  const cookieStore = await cookies();
  return parseAppMode(cookieStore.get(APP_MODE_COOKIE)?.value);
}

/** Saves the mode on this device; only a Server Function may write cookies. */
export async function saveAppMode(mode: AppMode): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(APP_MODE_COOKIE, mode, {
    maxAge: APP_MODE_COOKIE_MAX_AGE_SECONDS,
    httpOnly: true,
    sameSite: "lax",
    secure: getConfig().nodeEnvironment === "production",
    path: "/",
  });
}
