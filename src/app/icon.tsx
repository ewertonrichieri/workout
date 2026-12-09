import { ImageResponse } from "next/og";
import { AppIconDrawing } from "@/components/layout/app-icon-drawing";
import { GENERATED_ICONS, resolveIconVariant } from "@/lib/brand/icon-variants";

export const contentType = "image/png";

/** One generated PNG per icon: /icon/16 and /icon/32 (tab), /icon/192, /icon/512 and /icon/maskable (manifest). */
export function generateImageMetadata() {
  return GENERATED_ICONS.map((icon) => ({ id: icon.id, size: { width: icon.size, height: icon.size }, contentType }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const variant = resolveIconVariant(String(await id));
  return new ImageResponse(<AppIconDrawing variant={variant} />, { width: variant.size, height: variant.size });
}
