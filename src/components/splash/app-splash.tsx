import type { CSSProperties } from "react";
import { MASKABLE_ICON_SCALE } from "@/lib/constants/app";
import { BRAND_ARTBOARD_SIZE, BRAND_MARK_BOUNDS, BRAND_MARK_GEOMETRY, type BrandPlate } from "@/lib/constants/brand";
import { SPLASH_DUMBBELL_GROWTH, SPLASH_LETTER_PATHS, SPLASH_PIXELS_PER_UNIT, SYSTEM_SPLASH_ICON_SIZE_PX } from "@/lib/constants/splash";

/** The bar of the approved mark (y 41, stroke 5) in pieces: a stub on the left plate, the grip under the "m" and the end that stretches. */
const BAR = { y: 38.5, height: 5 } as const;
const LEFT_STUB = { x: 14, width: 5 } as const;
const GRIP = { x: 19, width: 26 } as const;
const STRETCHING_BAR = { x: 40, width: 10 } as const;

const { minX, minY, maxX, maxY } = BRAND_MARK_BOUNDS;
const HEIGHT = maxY - minY;
const FULL_WIDTH = maxX - minX + SPLASH_DUMBBELL_GROWTH;
const CENTER_X = (minX + maxX) / 2;
const CENTER_Y = (minY + maxY) / 2;
const SYSTEM_PIXELS_PER_UNIT = (SYSTEM_SPLASH_ICON_SIZE_PX * MASKABLE_ICON_SCALE) / BRAND_ARTBOARD_SIZE;

/** Scale that draws the logo as big as the phone does, around the center of the drawing. */
function buildStartTransform(): string {
  const scale = SYSTEM_PIXELS_PER_UNIT / SPLASH_PIXELS_PER_UNIT;
  return `translate(${(CENTER_X * (1 - scale)).toFixed(2)}px, ${(CENTER_Y * (1 - scale)).toFixed(2)}px) scale(${scale.toFixed(3)})`;
}

const SPLASH_STYLE = {
  "--splash-shift-x": `${((SPLASH_DUMBBELL_GROWTH / 2) * SPLASH_PIXELS_PER_UNIT).toFixed(2)}px`,
  // The drawing sits a little below the center of the icon.
  "--splash-shift-y": `${((CENTER_Y - BRAND_ARTBOARD_SIZE / 2) * SYSTEM_PIXELS_PER_UNIT).toFixed(2)}px`,
  "--splash-growth": `${SPLASH_DUMBBELL_GROWTH}px`,
  "--splash-logo-start": buildStartTransform(),
} as CSSProperties;

function SplashPlate({ plate, className = "" }: { plate: BrandPlate; className?: string }) {
  return <rect className={`fill-accent-strong ${className}`} x={plate.x} y={plate.y} width={plate.width} height={plate.height} rx={plate.radius} />;
}

function SplashDumbbell() {
  const [leftPlate, rightPlate] = BRAND_MARK_GEOMETRY.plates;
  return (
    <>
      <rect className="fill-foreground" {...BAR} {...LEFT_STUB} />
      <rect className="splash-grip fill-foreground" {...BAR} {...GRIP} />
      <g className="splash-right">
        <rect className="splash-bar fill-foreground" {...BAR} {...STRETCHING_BAR} />
      </g>
      <SplashPlate plate={leftPlate} />
      <SplashPlate plate={rightPlate} className="splash-right" />
    </>
  );
}

function SplashName() {
  const { paths, strokeWidth } = BRAND_MARK_GEOMETRY.letter;
  return (
    <>
      <g className="splash-first-letter fill-none stroke-foreground" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {paths.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
      {SPLASH_LETTER_PATHS.map((path, index) => (
        <path key={path} className="splash-letter fill-foreground" d={path} style={{ "--letter-index": index } as CSSProperties} />
      ))}
    </>
  );
}

/**
 * Opening animation of the installed app (spec 018): the dumbbell of the logo opens and the name becomes its grip.
 * Always in the HTML and hidden by CSS; the inline script of the <head> turns it on before the first paint.
 */
export function AppSplash() {
  return (
    <div aria-hidden="true" className="app-splash" style={SPLASH_STYLE}>
      <svg viewBox={`${minX} ${minY} ${FULL_WIDTH} ${HEIGHT}`} width={FULL_WIDTH * SPLASH_PIXELS_PER_UNIT} height={HEIGHT * SPLASH_PIXELS_PER_UNIT} focusable="false">
        <g className="splash-logo">
          <g className="splash-lift">
            <SplashDumbbell />
            <SplashName />
          </g>
        </g>
      </svg>
    </div>
  );
}
