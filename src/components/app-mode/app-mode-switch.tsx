import { SECONDARY_BUTTON_CLASS } from "@/components/readiness/readiness-styles";
import { APP_MODE_FIELD, type AppMode } from "@/lib/app-mode/app-mode";
import { translate } from "@/lib/i18n/translate";

interface AppModeSwitchProps {
  mode: AppMode;
  /** Server Function that saves the mode sent in the form. */
  action: (formData: FormData) => void | Promise<void>;
}

/** "Modo avançado" in the profile (spec 016): off by default, the button says exactly what it does. */
export function AppModeSwitch({ mode, action }: AppModeSwitchProps) {
  const isAdvanced = mode === "advanced";
  return (
    <section aria-labelledby="app-mode-title" className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-4">
      <h2 id="app-mode-title" className="text-lg font-semibold">{translate("simple.mode.title")}</h2>
      <p className="text-sm text-muted">{translate("simple.mode.description")}</p>
      <p className="font-medium">{translate(isAdvanced ? "simple.mode.isOn" : "simple.mode.isOff")}</p>
      <form action={action}>
        <input type="hidden" name={APP_MODE_FIELD} value={isAdvanced ? "simple" : "advanced"} />
        <button type="submit" className={`${SECONDARY_BUTTON_CLASS} w-full`}>
          {translate(isAdvanced ? "simple.mode.turnOff" : "simple.mode.turnOn")}
        </button>
      </form>
    </section>
  );
}
