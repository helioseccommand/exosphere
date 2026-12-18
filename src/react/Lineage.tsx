import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { cx } from "./utils";

export type LineageLane = { id: string; label: string; color: string };
export type LineageCommit = {
  id: string;
  lane: string;
  sha: string;
  message: string;
  kind: "commit" | "branch" | "merge" | "rejected";
  chip: string;
  badge?: string;
  from?: string;
  at: string;
};

export function CaseGraph({ lanes, commits }: { lanes: readonly LineageLane[]; commits: readonly LineageCommit[] }) {
  const laneIdx = new Map(lanes.map((l, i) => [l.id, i]));
  const laneColor = new Map(lanes.map((l) => [l.id, l.color]));
  const rowH = 38;
  const totalH = commits.length * rowH;

  return (
    <div data-viz="case-graph" className="exo-case-graph">
      <svg style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }} width={80} height={totalH} viewBox={`0 0 80 ${totalH}`}>
        {lanes.map((l, i) => (
          <line key={l.id} x1={18 + i * 22} y1={19} x2={18 + i * 22} y2={totalH - 19} stroke={l.color} strokeWidth={1.5} strokeDasharray={i === 2 ? "3 3" : undefined} opacity={0.45} />
        ))}
        {commits.map((c, i) => {
          const x = 18 + (laneIdx.get(c.lane) ?? 0) * 22;
          const y = i * rowH + rowH / 2;
          const col = laneColor.get(c.lane) ?? "var(--ink-primary)";
          const running = c.at === "running";
          return (
            <g key={c.id}>
              {c.from && (() => {
                const fi = commits.findIndex((p) => p.id === c.from);
                if (fi < 0) return null;
                const fx = 18 + (laneIdx.get(commits[fi]!.lane) ?? 0) * 22;
                const fy = fi * rowH + rowH / 2;
                return <path data-viz-role="edge" d={`M ${fx} ${fy} C ${fx} ${y}, ${x} ${fy}, ${x} ${y}`} fill="none" stroke={col} strokeWidth={2} />;
              })()}
              <rect
                x={x - 5}
                y={y - 5}
                width={10}
                height={10}
                fill={running ? "var(--surface-panel)" : c.kind === "rejected" ? "var(--signal-red-ink)" : col}
                stroke={col}
                strokeWidth={2}
              />
            </g>
          );
        })}
      </svg>
      <div>
        {commits.map((c) => (
          <div key={c.id} className="exo-case-row">
            <span className="exo-case-sha">{c.sha}</span>
            <span className="exo-case-msg">{c.message}</span>
            {c.badge && <span data-kit="chip" data-size="sm" data-plain="">{c.badge}</span>}
            <span className="exo-case-author">{c.chip}</span>
            <span className="exo-case-at">{c.at}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export type WorktreeRow = {
  id: string;
  branch: string;
  description: string;
  ahead: number;
  behind: number;
  status: "live" | "abandoned" | "stale" | "merged";
  when: string;
  color: string;
};

export function WorktreeBoard({ rows }: { rows: readonly WorktreeRow[] }) {
  return (
    <div data-viz="worktree-board">
      {rows.map((r) => (
        <div key={r.id} className="exo-worktree-row">
          <span data-viz-role="swatch" style={{ background: r.color, flex: "none" }} aria-hidden />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ font: "600 13px/1.3 var(--font-mono)", color: "var(--ink-primary)", overflowWrap: "anywhere" }}>{r.branch}</div>
            <div className="exo-worktree-meta">+{r.ahead} / -{r.behind} · {r.description}</div>
          </div>
          <span className="exo-tag" data-tone={r.status === "live" ? "live" : r.status === "merged" ? "ok" : r.status === "abandoned" ? "bad" : "warn"}>
            {r.status}
          </span>
        </div>
      ))}
    </div>
  );
}

const CONSTELLATION_W = 72;
const CONSTELLATION_H = 44;

export interface ConstellationProps {
  /** Rendered width in px; height follows the 72x44 ratio. */
  size?: number;
  className?: string;
}

export function Constellation({ size = CONSTELLATION_W, className }: ConstellationProps) {
  return (
    <svg
      data-viz="constellation"
      width={size}
      height={(size * CONSTELLATION_H) / CONSTELLATION_W}
      viewBox={`0 0 ${CONSTELLATION_W} ${CONSTELLATION_H}`}
      fill="none"
      className={className}
      aria-hidden
      focusable="false"
    >
      <circle
        cx={36}
        cy={22}
        r={18}
        stroke="rgb(var(--hair-rgb) / 0.24)"
        strokeWidth={1}
        strokeDasharray="2.5 4"
      />
      <rect
        x={29}
        y={15}
        width={14}
        height={14}
        fill="var(--surface-panel)"
        stroke="var(--ink-quiet)"
        strokeOpacity={0.6}
        strokeWidth={1.5}
      />
      <rect x={31.5} y={18.5} width={9} height={2.5} fill="rgb(var(--accent) / 0.65)" />
      <rect x={31.5} y={23} width={9} height={2.5} fill="var(--ink-quiet)" fillOpacity={0.55} />
      <circle cx={50.7} cy={11.7} r={3} fill="var(--surface-panel)" stroke="rgb(var(--hair-rgb) / 0.38)" strokeWidth={1.4} />
      <circle cx={19.7} cy={29.6} r={3} fill="var(--surface-panel)" stroke="rgb(var(--hair-rgb) / 0.38)" strokeWidth={1.4} />
    </svg>
  );
}

export interface ConstellationEmptyProps {
  caption?: string;
  size?: number;
  className?: string;
}

export function ConstellationEmpty({ caption = "Nothing here yet", size, className }: ConstellationEmptyProps) {
  return (
    <div className={cx("exo-constellation-empty", className)}>
      <Constellation size={size} />
      <div className="exo-constellation-caption">{caption}</div>
    </div>
  );
}

export interface TelemetryNode {
  id: string;
  /** Fractional position in the plate, 0-1, top-left origin. */
  x: number;
  y: number;
  label?: string;
}

export interface TelemetryHop {
  from: string;
  to: string;
  via?: readonly [number, number];
}

export interface AmbientTelemetryProps {
  nodes: readonly TelemetryNode[];
  path: readonly TelemetryHop[];
  caption?: string;
  footnote?: string;
  active?: boolean;
  height?: number;
  className?: string;
}

const TELEMETRY_FALLBACK_W = 640;
const TELEMETRY_INSET = 26;
const clamp01 = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
const round2 = (v: number) => Number(v.toFixed(2));

export function AmbientTelemetry({
  nodes,
  path,
  caption,
  footnote,
  active = true,
  height = 170,
  className,
}: AmbientTelemetryProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [measuredW, setMeasuredW] = useState(0);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => setMeasuredW(Math.round(el.clientWidth));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const viewW = Math.max(240, measuredW || TELEMETRY_FALLBACK_W);
  const viewH = height;

  const routeLabels = useMemo(
    () => nodes.map((n) => n.label).filter((label): label is string => Boolean(label)),
    [nodes],
  );

  const { d, dots, destination } = useMemo(() => {
    const byId = new Map<string, { x: number; y: number; label?: string }>();
    for (const node of nodes) {
      byId.set(node.id, {
        x: TELEMETRY_INSET + clamp01(node.x) * (viewW - TELEMETRY_INSET * 2),
        y: TELEMETRY_INSET + clamp01(node.y) * (viewH - TELEMETRY_INSET * 2),
        label: node.label,
      });
    }

    const segments: string[] = [];
    for (const hop of path) {
      const from = byId.get(hop.from);
      const to = byId.get(hop.to);
      if (!from || !to) continue;
      if (hop.via) {
        const cxPt = TELEMETRY_INSET + clamp01(hop.via[0]) * (viewW - TELEMETRY_INSET * 2);
        const cyPt = TELEMETRY_INSET + clamp01(hop.via[1]) * (viewH - TELEMETRY_INSET * 2);
        segments.push(`M ${round2(from.x)} ${round2(from.y)} Q ${round2(cxPt)} ${round2(cyPt)} ${round2(to.x)} ${round2(to.y)}`);
      } else {
        segments.push(`M ${round2(from.x)} ${round2(from.y)} L ${round2(to.x)} ${round2(to.y)}`);
      }
    }

    const lastHop = [...path].reverse().find((hop) => byId.has(hop.from) && byId.has(hop.to));
    const destId = lastHop ? lastHop.to : nodes.length > 0 ? nodes[nodes.length - 1]!.id : null;
    const dest = destId ? byId.get(destId) ?? null : null;

    return {
      d: segments.join(" "),
      dots: nodes.filter((n) => n.id !== destId).map((n) => ({ id: n.id, ...byId.get(n.id)! })),
      destination: dest,
    };
  }, [nodes, path, viewW, viewH]);

  const live = active && Boolean(d);

  return (
    <div ref={frameRef} className={cx("exo-telemetry-plate", className)} style={{ height }}>
      <svg
        data-viz="ambient-telemetry"
        className="exo-telemetry-svg"
        viewBox={`0 0 ${viewW} ${viewH}`}
        preserveAspectRatio="none"
        aria-hidden
        focusable="false"
      >
        {d && (
          <>
            <path d={d} fill="none" stroke="var(--hairline)" strokeWidth={1.5} />
            <path
              d={d}
              fill="none"
              stroke="var(--signal-nominal)"
              strokeWidth={1.5}
              strokeLinecap="butt"
              strokeDasharray="3 11"
              opacity={live ? 0.85 : 0.4}
            />
          </>
        )}

        {dots.map((dot) => (
          <g key={dot.id}>
            <circle cx={round2(dot.x)} cy={round2(dot.y)} r={2.5} fill="var(--ink-quiet)" />
            {dot.label && (
              <text
                x={round2(dot.x)}
                y={round2(dot.y) + 13}
                textAnchor="middle"
                fill="var(--ink-quiet)"
                fontSize={9}
                fontFamily="var(--font-mono)"
                letterSpacing="0.06em"
              >
                {dot.label}
              </text>
            )}
          </g>
        ))}

        {destination && (
          <g>
            <circle cx={round2(destination.x)} cy={round2(destination.y)} r={10} fill="none" stroke="var(--hairline-strong)" strokeWidth={1.5} />
            <circle cx={round2(destination.x)} cy={round2(destination.y)} r={5} fill={live ? "var(--signal-nominal)" : "var(--ink-secondary)"} />
            {destination.label && (
              <text
                x={round2(destination.x)}
                y={round2(destination.y) + 20}
                textAnchor="middle"
                fill="var(--ink-secondary)"
                fontSize={9}
                fontFamily="var(--font-mono)"
                letterSpacing="0.06em"
              >
                {destination.label}
              </text>
            )}
          </g>
        )}
      </svg>

      {!d && !destination && <div className="exo-telemetry-empty">Awaiting telemetry</div>}
      {caption && <div className="exo-telemetry-caption">{caption}</div>}
      {footnote && <div className="exo-telemetry-footnote">{footnote}</div>}

      <span className="exo-sr-only">
        {[
          caption || "Telemetry",
          routeLabels.length > 0 ? `Route: ${routeLabels.join(" to ")}.` : "No route.",
          active ? "Events flowing." : "Idle.",
        ].join(" ")}
      </span>
    </div>
  );
}

export function WallConsole({ children }: { children: ReactNode }) {
  return <div data-viz="wall-console" className="exo-wall-console-grid">{children}</div>;
}

export function Wire({ rows }: { rows: ReadonlyArray<{ id: string; time: string; text: string }> }) {
  return (
    <div data-viz="wire" style={{ display: "flex", flexDirection: "column" }}>
      {rows.map((r) => (
        <div key={r.id} data-viz-role="row" style={{ display: "flex", gap: 10, padding: "6px 4px", font: "400 11.5px/1.35 var(--font-mono)" }}>
          <span style={{ color: "var(--ink-quiet)" }}>{r.time}</span>
          <span style={{ color: "var(--ink-primary)" }}>{r.text}</span>
        </div>
      ))}
    </div>
  );
}

export function NeedsPerson({ items }: { items: ReadonlyArray<{ id: string; title: string; meta: string }> }) {
  return (
    <div data-viz="needs-person">
      {items.map((item) => (
        <div key={item.id} data-viz-role="row" style={{ padding: "8px 10px" }}>
          <div style={{ font: "600 13px/1.3 var(--font-grotesk)" }}>{item.title}</div>
          <div style={{ font: "400 11px/1.3 var(--font-mono)", color: "var(--ink-quiet)", marginTop: 2 }}>{item.meta}</div>
        </div>
      ))}
    </div>
  );
}
