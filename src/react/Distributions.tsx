import { seqColor, seriesColor } from "../core/charts";

export function MatrixHeatmap({
  rows,
  cols,
  cells,
  voidDiagonal = false,
  width = 320,
  height = 200,
}: {
  rows: readonly string[];
  cols: readonly string[];
  cells: ReadonlyArray<ReadonlyArray<number>>;
  voidDiagonal?: boolean;
  width?: number;
  height?: number;
}) {
  const pl = 56;
  const pt = 20;
  const cw = (width - pl - 8) / Math.max(1, cols.length);
  const ch = (height - pt - 8) / Math.max(1, rows.length);
  const max = Math.max(...cells.flat(), 1);
  return (
    <svg data-viz="matrix-heatmap" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {cols.map((c, j) => (
        <text key={c} data-viz-role="tick" x={pl + j * cw + cw / 2} y={13} textAnchor="middle" fontSize={9}>
          {c.slice(0, 3)}
        </text>
      ))}
      {rows.map((r, i) => (
        <g key={r}>
          <text data-viz-role="tick" x={pl - 6} y={pt + i * ch + ch / 2 + 3} textAnchor="end" fontSize={9}>
            {r}
          </text>
          {cols.map((_, j) => {
            if (voidDiagonal && i === j) {
              return <rect key={j} x={pl + j * cw} y={pt + i * ch} width={cw} height={ch} fill="transparent" stroke="var(--hairline)" strokeDasharray="2 2" />;
            }
            const v = cells[i]?.[j] ?? 0;
            return <rect key={j} x={pl + j * cw} y={pt + i * ch} width={cw} height={ch} fill={seqColor(v / max)} />;
          })}
        </g>
      ))}
    </svg>
  );
}

export function CalendarHeatmap({
  weeks,
  width = 320,
  height = 140,
}: {
  weeks: ReadonlyArray<ReadonlyArray<number | null>>;
  width?: number;
  height?: number;
}) {
  const flat = weeks.flat().filter((v): v is number => v !== null);
  const max = Math.max(...flat, 1);
  const cw = (width - 16) / Math.max(1, weeks.length);
  const ch = (height - 16) / 7;
  return (
    <svg data-viz="calendar-heatmap" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {weeks.map((week, w) =>
        week.map((val, d) =>
          val === null ? (
            <rect key={`${w}-${d}`} x={8 + w * cw} y={8 + d * ch} width={cw} height={ch} fill="transparent" stroke="var(--hairline)" strokeDasharray="2 2" />
          ) : (
            <rect key={`${w}-${d}`} x={8 + w * cw} y={8 + d * ch} width={cw} height={ch} fill={seqColor(val / max)} />
          ),
        ),
      )}
    </svg>
  );
}

export function IncidentTimeline({
  phases,
  events,
  width = 480,
  height = 120,
}: {
  phases: ReadonlyArray<{ label: string; weight: number }>;
  events: ReadonlyArray<{ at: number; label: string; kind: "observed" | "warning" | "detonation" | "resolved" }>;
  width?: number;
  height?: number;
}) {
  const total = phases.reduce((s, p) => s + p.weight, 0) || 1;
  const pad = 12;
  const cw = width - pad * 2;
  let cursor = pad;
  return (
    <svg data-viz="incident-timeline" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {phases.map((p, i) => {
        const w = (p.weight / total) * cw;
        const x = cursor;
        cursor += w;
        return (
          <g key={p.label}>
            <rect x={x} y={64} width={Math.max(1, w - 2)} height={20} fill="var(--surface-raised)" stroke="var(--hairline)" />
            <text data-viz-role="tick" x={x + 6} y={78} fontSize={9}>
              {p.label}
            </text>
            {i > 0 && <line x1={x} y1={20} x2={x} y2={84} stroke="var(--exo-rule)" strokeDasharray="2 4" />}
          </g>
        );
      })}
      {events.map((ev, i) => {
        const x = pad + ev.at * cw;
        const fill = ev.kind === "detonation" ? "var(--signal-red-ink)" : "var(--surface-panel)";
        const stroke =
          ev.kind === "detonation" ? "var(--signal-red-ink)" : ev.kind === "warning" ? "var(--signal-amber-ink)" : seriesColor(i, 6);
        const yText = i % 2 === 0 ? 30 : 48;
        return (
          <g key={ev.label}>
            <line x1={x} y1={yText + 4} x2={x} y2={64} stroke={stroke} strokeDasharray="2 2" />
            <rect x={x - 5} y={59} width={10} height={10} fill={fill} stroke={stroke} strokeWidth={2} />
            <text data-viz-role="tick" x={x} y={yText} textAnchor="middle" fontSize={9}>
              {ev.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function StackedAreaChart({
  points,
  bands,
  width = 360,
  height = 170,
}: {
  points: ReadonlyArray<{ label: string; values: Record<string, number> }>;
  bands: ReadonlyArray<{ key: string; label: string; color: string }>;
  width?: number;
  height?: number;
}) {
  const totals = points.map((p) => bands.reduce((s, b) => s + (p.values[b.key] ?? 0), 0));
  const max = Math.max(...totals, 1);
  const pl = 28;
  const pb = 18;
  const pt = 8;
  const cw = width - pl - 8;
  const ch = height - pt - pb;
  const prev = points.map(() => 0);
  return (
    <svg data-viz="stacked-area-chart" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {bands.map((b) => {
        const lower = points.map((_, i) => `${(pl + (i / Math.max(1, points.length - 1)) * cw).toFixed(1)},${(pt + ch - (prev[i]! / max) * ch).toFixed(1)}`);
        const upper = points.map((p, i) => {
          prev[i] = (prev[i] ?? 0) + (p.values[b.key] ?? 0);
          return `${(pl + (i / Math.max(1, points.length - 1)) * cw).toFixed(1)},${(pt + ch - (prev[i]! / max) * ch).toFixed(1)}`;
        });
        return <polygon key={b.key} data-viz-role="area" points={`${upper.join(" ")} ${[...lower].reverse().join(" ")}`} fill={b.color} fillOpacity={0.78} />;
      })}
      <line data-viz-role="axis" x1={pl} y1={pt + ch} x2={width - 8} y2={pt + ch} />
    </svg>
  );
}

export function RadarChart({
  axes,
  series,
  baseline,
  width = 240,
  height = 200,
}: {
  axes: readonly string[];
  series: { label: string; values: readonly number[] };
  baseline?: { label: string; values: readonly number[] };
  width?: number;
  height?: number;
}) {
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(cx, cy) - 32;
  const pt = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i / Math.max(1, axes.length)) * Math.PI * 2;
    return `${(cx + Math.cos(a) * r * (v / 100)).toFixed(1)},${(cy + Math.sin(a) * r * (v / 100)).toFixed(1)}`;
  };
  const avg = Math.round(series.values.reduce((s, v) => s + v, 0) / Math.max(1, series.values.length));
  return (
    <svg data-viz="radar-chart" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {[25, 50, 75, 100].map((ring) => (
        <polygon key={ring} points={axes.map((_, i) => pt(i, ring)).join(" ")} fill="none" stroke="var(--exo-rule)" strokeDasharray="2 3" />
      ))}
      {baseline && <polygon points={baseline.values.map((v, i) => pt(i, v)).join(" ")} fill="none" stroke="var(--ink-quiet)" strokeDasharray="3 3" />}
      <polygon points={series.values.map((v, i) => pt(i, v)).join(" ")} fill="color-mix(in srgb, var(--signal-nominal) 24%, transparent)" stroke="var(--signal-nominal)" strokeWidth={2} />
      {axes.map((ax, i) => {
        const a = -Math.PI / 2 + (i / Math.max(1, axes.length)) * Math.PI * 2;
        return (
          <text key={ax} data-viz-role="tick" x={cx + Math.cos(a) * (r + 16)} y={cy + Math.sin(a) * (r + 16) + 3} textAnchor="middle" fontSize={8.5}>
            {ax.slice(0, 6)}
          </text>
        );
      })}
      <text data-viz-role="value" x={cx} y={cy + 5} textAnchor="middle" fill="var(--ink-primary)" fontSize={18}>{avg}</text>
    </svg>
  );
}

export function BubbleChart({
  points,
  width = 280,
  height = 180,
}: {
  points: ReadonlyArray<{ label: string; x: number; y: number; size?: number }>;
  width?: number;
  height?: number;
}) {
  const pl = 24;
  const pb = 18;
  const cw = width - pl - 14;
  const ch = height - pb - 14;
  const maxS = Math.max(...points.map((p) => p.size ?? 1), 1);
  return (
    <svg data-viz="bubble-chart" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      <line data-viz-role="axis" x1={pl} y1={14 + ch} x2={width - 14} y2={14 + ch} />
      <line data-viz-role="axis" x1={pl} y1={14} x2={pl} y2={14 + ch} />
      {points.map((p, i) => {
        const cx = pl + (p.x / 100) * cw;
        const cy = 14 + ch - (p.y / 100) * ch;
        const side = p.size ? Math.max(8, Math.sqrt(p.size / maxS) * 32) : 8;
        const col = seriesColor(i, points.length);
        return (
          <g key={p.label}>
            <rect x={cx - side / 2} y={cy - side / 2} width={side} height={side} fill={`color-mix(in srgb, ${col} 35%, transparent)`} stroke={col} strokeWidth={1.5} />
            <text data-viz-role="tick" x={cx} y={cy + side / 2 + 10} textAnchor="middle" fontSize={8.5}>{p.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Ridgeline({ rows, width = 280, height = 180 }: { rows: ReadonlyArray<{ label: string; values: readonly number[] }>; width?: number; height?: number }) {
  const max = Math.max(...rows.flatMap((r) => r.values), 1);
  const pl = 68;
  const cw = width - pl - 10;
  const stepY = (height - 40) / Math.max(1, rows.length);
  return (
    <svg data-viz="ridgeline" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {rows.map((r, ri) => {
        const base = 36 + ri * stepY;
        const pts = r.values.map((v, i) => `${(pl + (i / Math.max(1, r.values.length - 1)) * cw).toFixed(1)},${(base - (v / max) * 34).toFixed(1)}`);
        return (
          <g key={r.label}>
            <text data-viz-role="tick" x={pl - 6} y={base} textAnchor="end" fontSize={9}>{r.label}</text>
            <polygon points={`${pl},${base} ${pts.join(" ")} ${pl + cw},${base}`} fill="var(--signal-nominal)" fillOpacity={0.16} stroke="var(--signal-nominal)" />
          </g>
        );
      })}
    </svg>
  );
}

export function Candlestick({
  candles,
  width = 300,
  height = 170,
}: {
  candles: ReadonlyArray<{ label: string; open: number; close: number; low: number; high: number }>;
  width?: number;
  height?: number;
}) {
  const lo = Math.min(...candles.map((c) => c.low));
  const hi = Math.max(...candles.map((c) => c.high));
  const span = Math.max(1e-6, hi - lo);
  const pl = 28;
  const cw = width - pl - 10;
  const ch = height - 28;
  const yOf = (v: number) => 12 + ch - ((v - lo) / span) * ch;
  const step = cw / Math.max(1, candles.length);
  return (
    <svg data-viz="candlestick" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      <line data-viz-role="axis" x1={pl} y1={12 + ch} x2={width - 10} y2={12 + ch} />
      {candles.map((c, i) => {
        const x = pl + i * step + step / 2;
        const up = c.close >= c.open;
        const col = up ? "var(--signal-nominal)" : "var(--signal-red-ink)";
        const top = yOf(Math.max(c.open, c.close));
        const bot = yOf(Math.min(c.open, c.close));
        return (
          <g key={c.label}>
            <line x1={x} y1={yOf(c.high)} x2={x} y2={yOf(c.low)} stroke={col} />
            <rect x={x - 5} y={top} width={10} height={Math.max(2, bot - top)} fill={col} />
          </g>
        );
      })}
    </svg>
  );
}

export function Mosaic({
  columns,
  width = 300,
  height = 170,
}: {
  columns: ReadonlyArray<{ label: string; weight: number; segments: ReadonlyArray<{ label: string; value: number; color: string }> }>;
  width?: number;
  height?: number;
}) {
  const totalW = columns.reduce((s, c) => s + c.weight, 0) || 1;
  const gap = 3;
  const avail = width - gap * (columns.length - 1);
  const ch = height - 22;
  let x = 0;
  return (
    <svg data-viz="mosaic" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {columns.map((col) => {
        const w = (col.weight / totalW) * avail;
        const sum = col.segments.reduce((s, sg) => s + sg.value, 0) || 1;
        let y = 0;
        const node = (
          <g key={col.label}>
            {col.segments.map((sg) => {
              const h = (sg.value / sum) * ch;
              const r = <rect key={sg.label} x={x} y={y} width={Math.max(1, w)} height={Math.max(1, h)} fill={sg.color} />;
              y += h;
              return r;
            })}
            <text data-viz-role="tick" x={x + w / 2} y={height - 6} textAnchor="middle" fontSize={8.5}>
              {col.label.slice(0, 6)}
            </text>
          </g>
        );
        x += w + gap;
        return node;
      })}
    </svg>
  );
}

export function MembershipMatrix({
  sets,
  rows,
  total,
}: {
  sets: readonly string[];
  rows: ReadonlyArray<{ members: readonly boolean[]; count: number }>;
  total: number;
}) {
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <div data-viz="membership-matrix" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${sets.length}, 28px) minmax(0, 1fr) 44px`, gap: 6, alignItems: "center" }}>
        {sets.map((s) => (
          <span key={s} className="exo-label" style={{ textAlign: "center", fontSize: 10 }}>{s}</span>
        ))}
        <span className="exo-label" style={{ fontSize: 10 }}>Intersection</span>
        <span className="exo-label" style={{ textAlign: "right", fontSize: 10 }}>{total}</span>
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: `repeat(${sets.length}, 28px) minmax(0, 1fr) 44px`, gap: 6, alignItems: "center" }}>
          {r.members.map((on, j) => (
            <span
              key={j}
              style={{
                display: "block",
                width: 10,
                height: 10,
                margin: "0 auto",
                border: "1px solid var(--hairline-strong)",
                background: on ? "var(--ink-primary)" : "transparent",
              }}
            />
          ))}
          <div style={{ height: 10, background: "var(--surface-raised)" }}>
            <div style={{ height: "100%", width: `${(r.count / max) * 100}%`, background: "var(--signal-nominal)" }} />
          </div>
          <span className="exo-mono" style={{ textAlign: "right", fontSize: 11 }}>{r.count}</span>
        </div>
      ))}
    </div>
  );
}

export function SankeyChart({
  nodes,
  links,
  width = 340,
  height = 190,
}: {
  nodes: ReadonlyArray<{ id: string; label: string; color: string; stage?: number }>;
  links: ReadonlyArray<{ source: string; target: string; value: number }>;
  width?: number;
  height?: number;
}) {
  const stageOf = (_id: string, i: number) => nodes[i]?.stage ?? (i < 3 ? 0 : i < 6 ? 1 : 2);
  const cols: Array<Array<{ id: string; label: string; color: string; val: number }>> = [[], [], []];
  const nodeVal = new Map<string, number>();
  for (const l of links) {
    nodeVal.set(l.source, (nodeVal.get(l.source) ?? 0) + l.value);
    nodeVal.set(l.target, (nodeVal.get(l.target) ?? 0) + l.value);
  }
  nodes.forEach((n, i) => cols[Math.min(2, stageOf(n.id, i))]!.push({ ...n, val: Math.max(1, nodeVal.get(n.id) ?? 1) }));
  const box = new Map<string, { x: number; y: number; h: number; color: string; outY: number; inY: number }>();
  const colX = [10, width / 2 - 5, width - 20];
  cols.forEach((list, ci) => {
    const sum = list.reduce((s, n) => s + n.val, 0) || 1;
    const avail = height - 20 - Math.max(0, list.length - 1) * 8;
    let y = 10;
    for (const n of list) {
      const h = Math.max(10, (n.val / sum) * avail);
      box.set(n.id, { x: colX[ci]!, y, h, color: n.color, outY: y, inY: y });
      y += h + 8;
    }
  });
  return (
    <svg data-viz="sankey" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {links.map((l, i) => {
        const s = box.get(l.source);
        const t = box.get(l.target);
        if (!s || !t) return null;
        const sh = Math.max(2, (l.value / (nodeVal.get(l.source) ?? 1)) * s.h);
        const th = Math.max(2, (l.value / (nodeVal.get(l.target) ?? 1)) * t.h);
        const y1 = s.outY + sh / 2;
        const y2 = t.inY + th / 2;
        s.outY += sh;
        t.inY += th;
        const mx = (s.x + 10 + t.x) / 2;
        return <path key={i} data-viz-role="link" d={`M ${s.x + 10} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${t.x} ${y2}`} fill="none" stroke={s.color} strokeOpacity={0.38} strokeWidth={Math.max(2, (sh + th) / 2)} />;
      })}
      {nodes.map((n, i) => {
        const b = box.get(n.id)!;
        const ci = Math.min(2, stageOf(n.id, i));
        return (
          <g key={n.id}>
            <rect data-viz-role="node" x={b.x} y={b.y} width={10} height={b.h} fill={b.color} />
            <text data-viz-role="tick" x={ci === 2 ? b.x - 4 : b.x + 14} y={b.y + b.h / 2 + 3} textAnchor={ci === 2 ? "end" : "start"} fontSize={9}>
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function ChordChart({
  segments,
  links,
  width = 240,
  height = 200,
}: {
  segments: ReadonlyArray<{ id: string; label: string }>;
  links: ReadonlyArray<{ from: string; to: string; value: number }>;
  width?: number;
  height?: number;
}) {
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(cx, cy) - 24;
  const pos = new Map<string, { x: number; y: number; a: number; color: string }>();
  segments.slice(0, 6).forEach((s, i) => {
    const a = -Math.PI / 2 + (i / Math.max(1, Math.min(6, segments.length))) * Math.PI * 2;
    pos.set(s.id, { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, a, color: seriesColor(i, 6) });
  });
  return (
    <svg data-viz="chord-chart" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {links.map((l, i) => {
        const s = pos.get(l.from);
        const t = pos.get(l.to);
        if (!s || !t) return null;
        return <path key={i} d={`M ${s.x} ${s.y} Q ${cx} ${cy} ${t.x} ${t.y}`} fill="none" stroke={s.color} strokeOpacity={0.42} strokeWidth={Math.max(1.5, Math.min(8, l.value / 6))} />;
      })}
      {segments.slice(0, 6).map((s) => {
        const p = pos.get(s.id)!;
        return (
          <g key={s.id}>
            <rect x={p.x - 5} y={p.y - 5} width={10} height={10} fill={p.color} />
            <text data-viz-role="tick" x={cx + Math.cos(p.a) * (r + 14)} y={cy + Math.sin(p.a) * (r + 14) + 3} textAnchor="middle" fontSize={9}>
              {s.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Sunburst({
  root,
  width = 240,
  height = 200,
}: {
  root: { label: string; children: ReadonlyArray<{ label: string; color: string; children: ReadonlyArray<{ label: string; value: number }> }> };
  width?: number;
  height?: number;
}) {
  const cx = width / 2;
  const cy = height / 2;
  const total = root.children.reduce((s, g) => s + g.children.reduce((a, c) => a + c.value, 0), 0) || 1;
  const seg = (a0: number, a1: number, rIn: number, rOut: number) => {
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const p = (a: number, r: number) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
    return `M ${p(a0, rOut)} A ${rOut} ${rOut} 0 ${large} 1 ${p(a1, rOut)} L ${p(a1, rIn)} A ${rIn} ${rIn} 0 ${large} 0 ${p(a0, rIn)} Z`;
  };
  let cur = -Math.PI / 2;
  return (
    <svg data-viz="sunburst" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {root.children.map((g) => {
        const gVal = g.children.reduce((s, c) => s + c.value, 0);
        const gStart = cur;
        const gEnd = cur + (gVal / total) * Math.PI * 2;
        let cCur = gStart;
        const el = (
          <g key={g.label}>
            <path d={seg(gStart + 0.02, gEnd - 0.02, 34, 58)} fill={g.color} />
            {g.children.map((c, ci) => {
              const cStart = cCur;
              const cEnd = cCur + (c.value / total) * Math.PI * 2;
              cCur = cEnd;
              return <path key={c.label} d={seg(cStart + 0.015, cEnd - 0.015, 62, 82)} fill={g.color} fillOpacity={ci % 2 === 0 ? 0.62 : 0.38} />;
            })}
          </g>
        );
        cur = gEnd;
        return el;
      })}
      <text data-viz-role="value" x={cx} y={cy + 4} textAnchor="middle" fill="var(--ink-primary)" fontSize={16}>{total}</text>
      <text data-viz-role="tick" x={cx} y={cy + 16} textAnchor="middle" fontSize={8.5}>{root.label}</text>
    </svg>
  );
}
