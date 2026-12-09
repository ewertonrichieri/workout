import type { BrandMarkGeometry, BrandStroke, BrandSymbolColors } from "@/lib/constants/brand";

/**
 * Shapes of the symbol, shared by the interface (theme tokens) and the generated icons (hex, since ImageResponse
 * cannot read CSS). A plain function, not a component: ImageResponse only accepts intrinsic elements inside <svg>.
 */
export function renderBrandSymbolShapes(geometry: BrandMarkGeometry, colors: BrandSymbolColors) {
  const strokes: BrandStroke[] = [
    ...(geometry.bar ? [geometry.bar] : []),
    ...geometry.letter.paths.map((path) => ({ path, strokeWidth: geometry.letter.strokeWidth })),
  ];
  return (
    <g>
      {geometry.plates.map((plate) => (
        <rect key={plate.x} x={plate.x} y={plate.y} width={plate.width} height={plate.height} rx={plate.radius} fill={colors.plate} />
      ))}
      {strokes.map((stroke) => (
        <path key={stroke.path} d={stroke.path} fill="none" stroke={colors.stroke} strokeWidth={stroke.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </g>
  );
}
