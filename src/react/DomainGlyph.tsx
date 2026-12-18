import { DOMAIN_GLYPHS, STATE_BADGES, pixelScale, type DomainGlyphName, type DomainGlyphState } from "../icons";

export function DomainGlyph({
  name,
  state,
  size = 24,
  label,
  className,
}: {
  name: DomainGlyphName;
  state?: DomainGlyphState;
  size?: number;
  label?: string;
  className?: string;
}) {
  const rows = DOMAIN_GLYPHS[name];
  const scale = pixelScale(size);
  const side = 8 * scale;
  const badge = state ? STATE_BADGES[state] : undefined;
  return (
    <svg
      data-domain-glyph={name}
      data-glyph-state={state}
      width={side}
      height={side}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle" }}
    >
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) => {
          if (cell === "0") return null;
          if (badge && x >= 4 && y >= 4) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={cell === "2" ? "var(--ink-quiet)" : "currentColor"} />;
        }),
      )}
      {badge && (
        <>
          <rect x={4} y={4} width={4} height={4} fill="var(--surface-panel)" />
          {badge.rows.flatMap((row, y) =>
            [...row].map((cell, x) =>
              cell === "1" ? <rect key={`b-${x}-${y}`} x={5 + x} y={5 + y} width={1} height={1} fill={badge.ink} /> : null,
            ),
          )}
        </>
      )}
    </svg>
  );
}
