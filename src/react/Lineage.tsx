import type { ReactNode } from "react";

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

export function Constellation({ size = 96 }: { size?: number }) {
  const pts: ReadonlyArray<readonly [number, number]> = [
    [16, 22], [44, 14], [78, 28], [32, 54], [62, 60], [22, 82], [74, 80],
  ];
  return (
    <svg data-viz="constellation" width={size} height={size} viewBox="0 0 96 96" aria-hidden style={{ opacity: 0.4 }}>
      <line x1={16} y1={22} x2={44} y2={14} stroke="var(--ink-primary)" strokeDasharray="2 3" />
      <line x1={44} y1={14} x2={78} y2={28} stroke="var(--ink-primary)" strokeDasharray="2 3" />
      <line x1={44} y1={14} x2={32} y2={54} stroke="var(--ink-primary)" strokeDasharray="2 3" />
      <line x1={32} y1={54} x2={62} y2={60} stroke="var(--ink-primary)" strokeDasharray="2 3" />
      <line x1={62} y1={60} x2={78} y2={28} stroke="var(--ink-primary)" strokeDasharray="2 3" />
      {pts.map(([x, y], i) => (
        <rect key={i} x={x - 2} y={y - 2} width={4} height={4} fill="var(--ink-primary)" />
      ))}
    </svg>
  );
}

export function AmbientTelemetry({ caption, footnote }: { caption?: string; footnote?: string }) {
  return (
    <div data-viz="ambient-telemetry" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {caption && <span className="exo-label">{caption}</span>}
      <svg viewBox="0 0 420 96" width="100%" height={96} style={{ border: "1px solid var(--hairline)", background: "var(--surface-input)" }}>
        <polyline points="32,72 210,22 388,56" fill="none" stroke="var(--hairline-strong)" strokeDasharray="3 4" />
        <rect x={26} y={66} width={12} height={12} fill="var(--signal-nominal)" />
        <rect x={204} y={16} width={12} height={12} fill="var(--ink-primary)" />
        <rect x={382} y={50} width={12} height={12} fill="var(--exo-lime)" />
        <text data-viz-role="tick" x={32} y={89} textAnchor="middle" fontSize={9}>EDGE</text>
        <text data-viz-role="tick" x={210} y={12} textAnchor="middle" fontSize={9}>COLLECTOR</text>
        <text data-viz-role="tick" x={388} y={76} textAnchor="middle" fontSize={9}>COMMAND</text>
      </svg>
      {footnote && <span style={{ font: "400 11.5px/1.3 var(--font-mono)", color: "var(--ink-quiet)" }}>{footnote}</span>}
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
