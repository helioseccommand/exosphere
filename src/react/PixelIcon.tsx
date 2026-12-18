import type { CSSProperties } from "react";

import { PIXEL_GLYPHS, SHELL_GLYPHS, pixelBox, pixelScale, type ShellGlyphName } from "../icons";

export function PixelIcon({
  name,
  scale = 2,
  label,
  className,
}: {
  name: ShellGlyphName;
  scale?: number;
  label?: string;
  className?: string;
}) {
  const rows = SHELL_GLYPHS[name];
  const width = rows[0].length;
  return (
    <svg
      data-pixel-icon={name}
      width={width * scale}
      height={rows.length * scale}
      viewBox={`0 0 ${width} ${rows.length}`}
      fill="currentColor"
      shapeRendering="crispEdges"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle" }}
    >
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) => (cell === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} /> : null)),
      )}
    </svg>
  );
}

export function PixelGlyph({
  name,
  size = 16,
  label,
  className,
  style,
}: {
  name: string;
  size?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const rows = PIXEL_GLYPHS[name];
  if (!rows || rows.length === 0) return null;
  const box = pixelBox(size);
  const scale = pixelScale(size);
  const width = (rows[0]?.length ?? 0) * scale;
  const height = rows.length * scale;
  const left = Math.round((box - width) / 2);
  const top = Math.round((box - height) / 2);
  return (
    <svg
      data-pixel-icon={name}
      width={box}
      height={box}
      viewBox={`0 0 ${box} ${box}`}
      fill="currentColor"
      overflow="visible"
      shapeRendering="crispEdges"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle", ...style }}
    >
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "1" ? <rect key={`${x}-${y}`} x={left + x * scale} y={top + y * scale} width={scale} height={scale} /> : null,
        ),
      )}
    </svg>
  );
}
