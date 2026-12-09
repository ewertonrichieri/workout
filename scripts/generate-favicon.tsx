// Builds src/app/favicon.ico from the same drawing as /icon/16 and /icon/32 (spec 017, D9).
// Run after changing the mark: npm run icons:favicon
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { AppIconDrawing } from "../src/components/layout/app-icon-drawing";
import { buildIcoFile, type IcoImage } from "../src/lib/brand/ico-file";
import { resolveIconVariant } from "../src/lib/brand/icon-variants";
import { FAVICON_ICONS } from "../src/lib/constants/app";
import { createLogger } from "../src/lib/logger/logger";

const FAVICON_PATH = join(process.cwd(), "src", "app", "favicon.ico");

const logger = createLogger({ minimumLevel: "info" });

async function renderFavicon(iconId: string): Promise<IcoImage> {
  const variant = resolveIconVariant(iconId);
  const response = new ImageResponse(<AppIconDrawing variant={variant} />, { width: variant.size, height: variant.size });
  return { size: variant.size, png: new Uint8Array(await response.arrayBuffer()) };
}

async function main(): Promise<void> {
  const images = await Promise.all(FAVICON_ICONS.map((icon) => renderFavicon(icon.id)));
  await writeFile(FAVICON_PATH, buildIcoFile(images));
  logger.info("favicon generated", { sizes: images.map((image) => image.size).join(",") });
}

main().catch((error: unknown) => {
  logger.error("favicon generation failed", { error: error instanceof Error ? error.message : "unknown" });
  process.exitCode = 1;
});
