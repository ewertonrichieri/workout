// Builds public/startup/*.png, the iPhone opening screens (spec 018): the first frame of the opening animation.
// Run after changing the mark or the list of screens: npm run icons:startup
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { AppIconDrawing } from "../src/components/layout/app-icon-drawing";
import { resolveIconVariant } from "../src/lib/brand/icon-variants";
import { APP_BACKGROUND_COLOR } from "../src/lib/constants/app";
import { APPLE_STARTUP_IMAGES_PATH, APPLE_STARTUP_SCREENS, SYSTEM_SPLASH_ICON_SIZE_PX, type AppleStartupScreen } from "../src/lib/constants/splash";
import { createLogger } from "../src/lib/logger/logger";
import { buildAppleStartupFileName } from "../src/lib/splash/apple-startup-images";

const OUTPUT_DIRECTORY = join(process.cwd(), "public", APPLE_STARTUP_IMAGES_PATH);
const MASKABLE_VARIANT = resolveIconVariant("maskable");

const logger = createLogger({ minimumLevel: "info" });

async function renderStartupImage(screen: AppleStartupScreen): Promise<Uint8Array> {
  const size = { width: screen.width * screen.pixelRatio, height: screen.height * screen.pixelRatio };
  const variant = { ...MASKABLE_VARIANT, size: Math.round(SYSTEM_SPLASH_ICON_SIZE_PX * screen.pixelRatio) };
  const response = new ImageResponse(
    (
      <div style={{ ...size, display: "flex", alignItems: "center", justifyContent: "center", background: APP_BACKGROUND_COLOR }}>
        <AppIconDrawing variant={variant} />
      </div>
    ),
    size,
  );
  return new Uint8Array(await response.arrayBuffer());
}

async function main(): Promise<void> {
  await mkdir(OUTPUT_DIRECTORY, { recursive: true });
  for (const screen of APPLE_STARTUP_SCREENS) {
    await writeFile(join(OUTPUT_DIRECTORY, buildAppleStartupFileName(screen)), await renderStartupImage(screen));
  }
  logger.info("startup images generated", { count: APPLE_STARTUP_SCREENS.length });
}

main().catch((error: unknown) => {
  logger.error("startup image generation failed", { error: error instanceof Error ? error.message : "unknown" });
  process.exitCode = 1;
});
