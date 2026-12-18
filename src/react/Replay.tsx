export type ReplayEventTick = { at: number; label: string };
export type ChainZone = { id: string; label: string; width: number };
export type ChainNode = { id: string; zoneId: string; x: number; y: number; label: string; sub?: string; igniteAt: number | null; tier0?: boolean };
export type ChainEdge = { from: string; to: string; at: number | null; tag?: string };
export type PhaseRow = { label: string; from: number; to: number };
export type ActionStreamLine = { t: number; cmd: string; count?: number };
export type VolumeBar = { label: string; value: number; at: number };

function fmtUtc(ms: number): string {
  return new Date(ms).toISOString().slice(5, 16).replace("T", " ") + "Z";
}

export function ReplayTransport({
  start,
  end,
  t,
  playing,
  onToggle,
  onSeek,
  phase,
  counter,
}: {
  start: number;
  end: number;
  t: number;
  playing: boolean;
  onToggle: () => void;
  onSeek: (next: number) => void;
  phase?: string;
  counter?: { value: number; total: number; note?: string };
}) {
  return (
    <div data-viz="replay-transport" className="exo-transport">
      <div className="exo-transport-top">
        <button type="button" data-kit="button" data-variant={playing ? "accent" : "primary"} data-size="sm" onClick={onToggle}>
          {playing ? "Pause" : "Play"}
        </button>
        {phase && <span className="exo-transport-phase">{phase}</span>}
        <span className="exo-transport-time">{fmtUtc(t)}</span>
        {counter && (
          <span className="exo-transport-counter">
            {counter.value.toLocaleString()} / {counter.total.toLocaleString()} {counter.note ?? ""}
          </span>
        )}
      </div>
      <div className="exo-transport-scrubber">
        <input
          type="range"
          className="exo-transport-range"
          aria-label="Replay scrubber"
          min={start}
          max={end}
          value={t}
          onChange={(e) => onSeek(Number(e.target.value))}
        />
      </div>
    </div>
  );
}

export function AttackChain({
  zones,
  nodes,
  edges,
  t,
}: {
  zones: readonly ChainZone[];
  nodes: readonly ChainNode[];
  edges: readonly ChainEdge[];
  t: number;
}) {
  const totalW = zones.reduce((s, z) => s + z.width, 0);
  const height = 320;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  let cursor = 0;
  const latestIgnite = Math.max(...nodes.filter((n) => n.igniteAt !== null && n.igniteAt <= t).map((n) => n.igniteAt!), -Infinity);

  return (
    <div data-viz="attack-chain" className="exo-chain-wrap">
      <svg viewBox={`0 0 ${totalW} ${height}`} width="100%" height={height} style={{ display: "block", minWidth: 820 }}>
        {zones.map((z, i) => {
          const x = cursor;
          cursor += z.width;
          return (
            <g key={z.id}>
              {i > 0 && <line x1={x} y1={0} x2={x} y2={height} stroke="var(--exo-rule)" strokeDasharray="3 3" />}
              <text data-viz-role="tick" x={x + 12} y={20} fontSize={10}>
                {z.label.toUpperCase()}
              </text>
            </g>
          );
        })}
        {edges.map((e) => {
          const a = byId.get(e.from);
          const b = byId.get(e.to);
          if (!a || !b) return null;
          const lit = e.at !== null && e.at <= t;
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          return (
            <g key={`${e.from}-${e.to}`}>
              <path
                d={`M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`}
                fill="none"
                stroke={lit ? "var(--sev-critical-ink)" : "var(--hairline-strong)"}
                strokeWidth={lit ? 2 : 1.2}
                strokeDasharray={lit ? undefined : "4 4"}
              />
              {e.tag && (
                <>
                  <rect x={mx - 36} y={my - 8} width={72} height={16} fill="var(--surface-panel)" stroke="var(--hairline)" />
                  <text data-viz-role="tick" x={mx} y={my + 3} textAnchor="middle" fontSize={9}>
                    {e.tag}
                  </text>
                </>
              )}
            </g>
          );
        })}
        {nodes.map((n) => {
          const state = n.igniteAt === null || n.igniteAt > t ? "candidate" : n.igniteAt === latestIgnite ? "current" : "ignited";
          const fill = state === "candidate" ? "var(--surface-panel)" : "var(--sev-critical-ink)";
          const stroke = state === "candidate" ? "var(--hairline-strong)" : "var(--sev-critical-ink)";
          return (
            <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
              {state === "current" && <rect x={-22} y={-22} width={44} height={44} fill="none" stroke="var(--sev-critical-ink)" strokeWidth={1.5} />}
              <rect x={-16} y={-16} width={32} height={32} fill={fill} stroke={stroke} strokeWidth={1.5} />
              <text data-viz-role="tick" x={0} y={30} textAnchor="middle" fontSize={10}>
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ActionStream({ lines, t }: { lines: readonly ActionStreamLine[]; t: number }) {
  const visible = lines.filter((l) => l.t <= t);
  const currentIdx = visible.length - 1;
  return (
    <div data-viz="action-stream" className="exo-stream">
      {visible.map((l, i) => (
        <div key={`${l.t}-${i}`} data-viz-role="row" data-state={i === currentIdx ? "current" : undefined} className="exo-stream-row">
          <span className="exo-stream-t">{new Date(l.t).toISOString().slice(11, 19)}</span>
          <span className="exo-stream-cmd">{l.cmd}</span>
          {l.count && l.count > 1 && <span className="exo-stream-count">x{l.count}</span>}
        </div>
      ))}
    </div>
  );
}

export function BlastRadius({ zones, reached }: { zones: readonly string[]; reached: number }) {
  return (
    <div data-viz="blast-radius" className="exo-blast">
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
        <span className="exo-label">Blast radius</span>
        <span className="exo-mono">{reached} of {zones.length}</span>
      </div>
      <div className="exo-blast-rings">
        {zones.map((z, i) => (
          <div key={z} data-viz-role="ring" data-state={i < reached ? "reached" : "rest"} />
        ))}
      </div>
      <div className="exo-blast-labels">
        {zones.map((z) => (
          <span key={z}>{z}</span>
        ))}
      </div>
    </div>
  );
}

export function PhaseGantt({ rows, start, end, t }: { rows: readonly PhaseRow[]; start: number; end: number; t: number }) {
  const span = Math.max(1, end - start);
  const headPct = Math.max(0, Math.min(100, ((t - start) / span) * 100));
  return (
    <div data-viz="phase-gantt" className="exo-gantt">
      {rows.map((r) => {
        const left = ((r.from - start) / span) * 100;
        const width = Math.max(1.5, ((r.to - r.from) / span) * 100);
        const state = t < r.from ? "future" : t <= r.to ? "active" : "past";
        return (
          <div key={r.label} className="exo-gantt-row">
            <span className="exo-gantt-label">{r.label}</span>
            <div data-viz-role="track" className="exo-gantt-track">
              {state !== "future" && <div data-viz-role="span" data-state={state} className="exo-gantt-span" style={{ left: `${left}%`, width: `${width}%` }} />}
              <div data-viz-role="playhead" className="exo-gantt-playhead" style={{ left: `${headPct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function VolumeBars({ bars, t, onSelect }: { bars: readonly VolumeBar[]; t: number; onSelect?: (index: number) => void }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <div data-viz="volume-bars" className="exo-vol-grid">
      {bars.map((b, i) => (
        <button key={b.label} type="button" className="exo-vol-col exo-focus" onClick={() => onSelect?.(i)}>
          <div
            data-viz-role="bar"
            data-state={b.at <= t ? "past" : "future"}
            className="exo-vol-bar"
            style={{ height: `${Math.max(4, (b.value / max) * 100)}%` }}
            title={`${b.label}: ${b.value}`}
          />
          <span className="exo-vol-label">{b.label.slice(-2)}</span>
        </button>
      ))}
    </div>
  );
}
