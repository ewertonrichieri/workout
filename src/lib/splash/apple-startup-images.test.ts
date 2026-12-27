// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { APPLE_STARTUP_SCREENS } from "@/lib/constants/splash";
import { buildAppleStartupImages } from "@/lib/splash/apple-startup-images";

/** Width and height sit at fixed positions of the PNG header. */
const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;

describe("buildAppleStartupImages", () => {
  const images = buildAppleStartupImages();

  it("matches each iPhone screen exactly, as iOS requires", () => {
    expect(images).toHaveLength(APPLE_STARTUP_SCREENS.length);
    expect(images).toContainEqual({
      url: "/startup/1179x2556.png",
      media: "(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
    });
  });

  it("has every file generated with the pixels in its name", () => {
    for (const { url } of images) {
      const file = readFileSync(join(process.cwd(), "public", url));
      expect(url).toContain(`/${file.readUInt32BE(PNG_WIDTH_OFFSET)}x${file.readUInt32BE(PNG_HEIGHT_OFFSET)}.png`);
    }
  });
});
