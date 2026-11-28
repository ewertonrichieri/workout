"use server";

import { revalidatePath } from "next/cache";
import { parseAppMode, APP_MODE_FIELD } from "@/lib/app-mode/app-mode";
import { saveAppMode } from "@/lib/app-mode/server-app-mode";
import { getAuthenticatedUserId } from "@/lib/auth/server-auth";

/** "Ligar/Desligar Modo avançado" (spec 016, D1); an unknown value falls back to the simple mode. */
export async function setAppModeAction(formData: FormData): Promise<void> {
  await getAuthenticatedUserId();
  const value = formData.get(APP_MODE_FIELD);
  await saveAppMode(parseAppMode(typeof value === "string" ? value : undefined));
  revalidatePath("/", "layout");
}
