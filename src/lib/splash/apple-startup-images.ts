import { APPLE_STARTUP_IMAGES_PATH, APPLE_STARTUP_SCREENS, type AppleStartupScreen } from "@/lib/constants/splash";

export interface AppleStartupImage {
  url: string;
  media: string;
}

export function buildAppleStartupFileName({ width, height, pixelRatio }: AppleStartupScreen): string {
  return `${width * pixelRatio}x${height * pixelRatio}.png`;
}

function buildMediaQuery({ width, height, pixelRatio }: AppleStartupScreen): string {
  return [
    `(device-width: ${width}px)`,
    `(device-height: ${height}px)`,
    `(-webkit-device-pixel-ratio: ${pixelRatio})`,
    "(orientation: portrait)",
  ].join(" and ");
}

/** iOS ignores the manifest color while the app opens: it only shows an image with the exact screen size. */
export function buildAppleStartupImages(): AppleStartupImage[] {
  return APPLE_STARTUP_SCREENS.map((screen) => ({
    url: `${APPLE_STARTUP_IMAGES_PATH}/${buildAppleStartupFileName(screen)}`,
    media: buildMediaQuery(screen),
  }));
}
