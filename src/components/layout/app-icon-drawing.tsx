import { renderBrandSymbolShapes } from "@/components/brand/brand-symbol-shapes";
import type { IconVariant } from "@/lib/brand/icon-variants";
import { APP_BACKGROUND_COLOR, APP_ICON_ACCENT_COLOR, APP_ICON_FOREGROUND_COLOR } from "@/lib/constants/app";
import { APP_ICON_CORNER_RADIUS, BRAND_ARTBOARD_SIZE } from "@/lib/constants/brand";

const ICON_COLORS = { plate: APP_ICON_ACCENT_COLOR, stroke: APP_ICON_FOREGROUND_COLOR };
const ARTBOARD_VIEWBOX = `0 0 ${BRAND_ARTBOARD_SIZE} ${BRAND_ARTBOARD_SIZE}`;

/** App icon for ImageResponse (spec 017, D5): the Marombu mark on the dark background. */
export function AppIconDrawing({ variant }: { variant: IconVariant }) {
  const { size, scale, geometry, background } = variant;
  const cornerRadius = background === "rounded" ? (size * APP_ICON_CORNER_RADIUS) / BRAND_ARTBOARD_SIZE : 0;
  const drawingSize = size * scale;
  return (
    <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: APP_BACKGROUND_COLOR, borderRadius: cornerRadius }}>
      <svg width={drawingSize} height={drawingSize} viewBox={ARTBOARD_VIEWBOX}>
        {renderBrandSymbolShapes(geometry, ICON_COLORS)}
      </svg>
    </div>
  );
}
