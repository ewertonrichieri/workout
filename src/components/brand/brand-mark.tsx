import { BRAND_COLOR_TOKENS, BRAND_MARK_GEOMETRY, BRAND_SYMBOL_VIEWBOX } from "@/lib/constants/brand";
import { translate } from "@/lib/i18n/translate";
import { renderBrandSymbolShapes } from "./brand-symbol-shapes";

type BrandMarkSize = "sm" | "lg";

const SIZE_CLASSES: Record<BrandMarkSize, { gap: string; symbol: string; wordmark: string }> = {
  sm: { gap: "gap-2", symbol: "h-6", wordmark: "text-xl" },
  lg: { gap: "gap-3", symbol: "h-12", wordmark: "text-4xl" },
};

/** Marombu symbol + "marombu" wordmark (spec 017, D6); read by screen readers as "Marombu". */
export function BrandMark({ size = "sm" }: { size?: BrandMarkSize }) {
  const classes = SIZE_CLASSES[size];
  return (
    <span className={`inline-flex items-center ${classes.gap}`}>
      <svg viewBox={BRAND_SYMBOL_VIEWBOX} className={`${classes.symbol} w-auto shrink-0`} aria-hidden="true" focusable="false">
        {renderBrandSymbolShapes(BRAND_MARK_GEOMETRY, BRAND_COLOR_TOKENS)}
      </svg>
      <span aria-hidden="true" className={`${classes.wordmark} font-extrabold leading-none tracking-[-0.045em]`}>
        {translate("app.wordmark")}
      </span>
      <span className="sr-only">{translate("app.name")}</span>
    </span>
  );
}
