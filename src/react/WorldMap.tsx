import { useId, type CSSProperties } from "react";

import { seqColor } from "../core/charts";
import { LAND_PATH, MAP_VIEWBOX, project } from "../core/naturalEarth";

export type MapSite = { id: string; lon: number; lat: number; label?: boolean };
export type MapFlow = { from: string; to: string; volume: number };
export type MapThreat = { from: readonly [number, number]; to: string; severity: "critical" | "high" | "medium" | "low"; confirmed: boolean; label?: string };
export type MapSiteValue = { site: string; value: number | null };
export type WorldMapMode = "flow" | "missile" | "choropleth" | "bubble";

function arcPath(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const my = (y1 + y2) / 2 - Math.min(120, dist * 0.28);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export function WorldMap({
  mode,
  sites,
  flows = [],
  threats = [],
  values = [],
  className,
}: {
  mode: WorldMapMode;
  sites: readonly MapSite[];
  flows?: readonly MapFlow[];
  threats?: readonly MapThreat[];
  values?: readonly MapSiteValue[];
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const patId = `exo-dots-${uid}`;
  const sitePos = new Map(sites.map((s) => [s.id, project(s.lon, s.lat)]));
  const valMap = new Map(values.map((v) => [v.site, v.value]));
  const maxVal = Math.max(...values.map((v) => v.value ?? 0), 1);

  return (
    <div data-viz="world-map" className={className ? `exo-map-wrap ${className}` : "exo-map-wrap"} style={{ "--exo-land-dots": `url(#${patId})` } as CSSProperties}>
      <svg viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`} role="img" aria-label={`World map (${mode})`}>
        <defs>
          <pattern id={patId} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect x="2" y="2" width="2" height="2" fill="var(--exo-land-dot)" />
          </pattern>
        </defs>
        <path data-viz-role="land" d={LAND_PATH} fillRule="nonzero" />

        {mode === "flow" &&
          flows.map((f, i) => {
            const a = sitePos.get(f.from);
            const b = sitePos.get(f.to);
            if (!a || !b) return null;
            return (
              <path
                key={`${f.from}-${f.to}`}
                data-flow=""
                data-viz-role="arc"
                data-live={i === 0 ? "true" : undefined}
                d={arcPath(a[0], a[1], b[0], b[1])}
                fill="none"
                stroke="var(--signal-nominal)"
                strokeWidth={Math.max(1.2, Math.min(4, f.volume / 2.5))}
              />
            );
          })}

        {mode === "missile" &&
          threats.map((t, i) => {
            const a = project(t.from[0], t.from[1]);
            const b = sitePos.get(t.to);
            if (!b) return null;
            const stroke = t.severity === "critical" ? "var(--signal-red-ink)" : "var(--signal-amber-ink)";
            return (
              <g key={`${t.to}-${i}`}>
                <path
                  data-viz-role="arc"
                  d={arcPath(a[0], a[1], b[0], b[1])}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={t.confirmed ? 2.2 : 1.4}
                  strokeDasharray={t.confirmed ? undefined : "4 4"}
                />
                <rect x={a[0] - 3} y={a[1] - 3} width={6} height={6} fill={stroke} />
              </g>
            );
          })}

        {sites.map((s) => {
          const p = sitePos.get(s.id);
          if (!p) return null;
          const v = valMap.get(s.id);
          if (mode === "choropleth") {
            return (
              <g key={s.id}>
                <rect
                  x={p[0] - 7}
                  y={p[1] - 7}
                  width={14}
                  height={14}
                  fill={v === null || v === undefined ? "transparent" : seqColor(v / maxVal)}
                  stroke="var(--ink-primary)"
                  strokeDasharray={v === null || v === undefined ? "2 2" : undefined}
                />
                <text data-viz-role="tick" x={p[0] + 10} y={p[1] + 4} fontSize={10}>
                  {s.id} {v === null || v === undefined ? "\u2014" : v}
                </text>
              </g>
            );
          }
          if (mode === "bubble") {
            const side = v === null || v === undefined ? 0 : Math.max(8, Math.sqrt(v / maxVal) * 30);
            return (
              <g key={s.id}>
                {side > 0 && <rect x={p[0] - side / 2} y={p[1] - side / 2} width={side} height={side} fill="color-mix(in srgb, var(--signal-nominal) 32%, transparent)" stroke="var(--signal-nominal)" />}
                <rect x={p[0] - 3} y={p[1] - 3} width={6} height={6} fill="transparent" stroke="var(--ink-primary)" />
                <text data-viz-role="tick" x={p[0] + side / 2 + 5} y={p[1] + 4} fontSize={10}>{s.id}</text>
              </g>
            );
          }
          return (
            <g key={s.id}>
              <rect x={p[0] - 4} y={p[1] - 4} width={8} height={8} fill="var(--ink-primary)" />
              {s.label && (
                <text data-viz-role="tick" x={p[0] + 7} y={p[1] + 4} fontSize={10}>
                  {s.id}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
