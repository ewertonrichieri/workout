import { ImageResponse } from "next/og";
import { AppIconDrawing } from "@/components/layout/app-icon-drawing";
import { APPLE_ICON_VARIANT } from "@/lib/brand/icon-variants";

export const size = { width: APPLE_ICON_VARIANT.size, height: APPLE_ICON_VARIANT.size };
export const contentType = "image/png";

/** iOS home screen icon: edge to edge, since iOS rounds the corners and does not accept transparency. */
export default function AppleIcon() {
  return new ImageResponse(<AppIconDrawing variant={APPLE_ICON_VARIANT} />, size);
}
