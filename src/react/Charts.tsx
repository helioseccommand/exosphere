import { useEffect, useRef, useState, type ReactNode } from "react";

import { niceMax, seriesColor } from "../core/charts";
import { cx } from "./utils";

export function ChartFrame({
  minHeight = 120,
  className,
  children,
}: {
  minHeight?: number;
  className?: string;
  children: (size: { width: number; height: number }) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 320, height: minHeight });

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0) setSize({ width: Math.round(rect.width), height: Math.max(minHeight, Math.round(rect.height)) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [minHeight]);

  return (
    <div ref={ref} data-viz-frame="" className={cx("exo-chart-frame", className)} style={{ minHeight }}>
      {children(size)}
    </div>
  );
}

export function ChartEmpty({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="exo-card-empty">
      <b>{title}</b>
      {detail && <span>{detail}</span>}
    </div>
  );
}

export function ChartLegend({
  items,
  className,
}: {
  items: ReadonlyArray<{ label: string; color: string; shape?: "square" | "line" }>;
  className?: string;
}) {
  return (
    <div data-kit="chart-legend" className={className}>
      {items.map((item) => (
        <span key={item.label} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span data-viz-swatch="" style={{ background: item.color }} aria-hidden />
          <span>{item.label}</span>
        </span>
      ))}
    </div>
  );
}

export function HeroStat({
  label,
  value,
  delta,
  sub,
  series,
}: {
  label: string;
  value: string;
  delta?: { value: string; good: boolean };
  sub?: string;
  series?: readonly number[];
}) {
  return (
    <div data-viz="hero-stat" className="exo-hero-stat">
      <span data-kit="metric-label">{label}</span>
      <div className="exo-hero-stat-row">
        <span data-kit="metric-figure" data-size="hero">{value}</span>
        {delta && (
          <span className="exo-hero-delta" data-good={delta.good ? "true" : "false"}>
            {delta.good ? "+" : "-"}{delta.value}
          </span>
        )}
      </div>
      {sub && <span data-kit="metric-sub">{sub}</span>}
      {series && series.length > 1 && <Sparkline points={series.map((v) => ({ value: v }))} height={48} />}
    </div>
  );
}

export function Sparkline({
  points,
  width = 280,
  height = 80,
  color = "var(--viz-1)",
}: {
  points: ReadonlyArray<{ value: number; label?: string }>;
  width?: number;
  height?: number;
  color?: string;
}) {
  if (points.length === 0) return null;
  const max = Math.max(...points.map((p) => p.value), 1);
  const min = Math.min(...points.map((p) => p.value), 0);
  const span = Math.max(1e-6, max - min);
  const pad = 4;
  const coords = points.map((p, i) => {
    const x = pad + (i / Math.max(1, points.length - 1)) * (width - pad * 2);
    const y = height - pad - ((p.value - min) / span) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const area = `${pad},${height - pad} ${coords.join(" ")} ${width - pad},${height - pad}`;
  return (
    <svg data-viz="sparkline" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      <polygon data-viz-role="area" points={area} fill={color} />
      <polyline data-viz-role="line" points={coords.join(" ")} fill="none" stroke={color} strokeWidth={2} />
    </svg>
  );
}

export function BarMeter({ data }: { data: ReadonlyArray<{ label: string; value: number; color?: string }> }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div data-viz="bar-meter" data-orientation="horizontal" className="exo-bar-meter-list">
      {data.map((row) => (
        <div key={row.label} className="exo-bar-meter-row">
          <div className="exo-bar-meter-head">
            <span data-viz-role="label">{row.label}</span>
            <span data-viz-role="value">{row.value.toLocaleString()}</span>
          </div>
          <div data-viz-role="track" className="exo-bar-meter-track">
            <div data-viz-role="bar" className="exo-bar-meter-fill" style={{ width: `${(row.value / max) * 100}%`, background: row.color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RankedShareBar({ rows, total }: { rows: ReadonlyArray<{ label: string; value: number }>; total: number }) {
  const denom = Math.max(1, total);
  return (
    <div data-viz="ranked-share-bar" data-orientation="horizontal" className="exo-bar-meter-list">
      {rows.map((row, i) => {
        const pct = Math.round((row.value / denom) * 100);
        return (
          <div key={row.label} className="exo-bar-meter-row">
            <div className="exo-bar-meter-head">
              <span data-viz-role="label">{row.label}</span>
              <span data-viz-role="value">{row.value} ({pct}%)</span>
            </div>
            <div data-viz-role="track" className="exo-bar-meter-track">
              <div data-viz-role="bar" className="exo-bar-meter-fill" style={{ width: `${(row.value / denom) * 100}%`, background: seriesColor(i, rows.length) }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Histogram({
  bins,
  threshold,
  unit = "",
  width = 280,
  height = 140,
}: {
  bins: ReadonlyArray<{ count: number; lower: number; upper: number | null }>;
  threshold?: { at: number; label: string };
  unit?: string;
  width?: number;
  height?: number;
}) {
  const max = niceMax(Math.max(...bins.map((b) => b.count), 1));
  const pl = 28;
  const pb = 22;
  const pt = 14;
  const cw = width - pl - 8;
  const ch = height - pb - pt;
  const bw = cw / Math.max(1, bins.length);
  const maxLower = bins[bins.length - 1]?.lower ?? 1;
  return (
    <svg data-viz="histogram" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      <line data-viz-role="axis" x1={pl} y1={pt + ch} x2={width - 8} y2={pt + ch} />
      {bins.map((b, i) => {
        const h = (b.count / max) * ch;
        return <rect key={i} data-bin="" x={pl + i * bw + 1} y={pt + ch - h} width={Math.max(1, bw - 2)} height={h} fill="var(--seq-4)" />;
      })}
      {threshold && (
        <>
          <line
            x1={pl + (threshold.at / Math.max(1, maxLower)) * cw}
            y1={pt}
            x2={pl + (threshold.at / Math.max(1, maxLower)) * cw}
            y2={pt + ch}
            stroke="var(--signal-red-ink)"
            strokeDasharray="3 3"
          />
          <text data-viz-role="tick" x={pl + (threshold.at / Math.max(1, maxLower)) * cw + 4} y={pt + 10} fill="var(--signal-red-ink)">
            {threshold.label}
          </text>
        </>
      )}
      <text data-viz-role="tick" x={4} y={pt + 6}>{max}</text>
      <text data-viz-role="tick" x={4} y={pt + ch}>0</text>
      <text data-viz-role="tick" x={pl} y={height - 6}>0{unit}</text>
    </svg>
  );
}

export function Gauge({
  value,
  max,
  hardStop,
  unit = "",
  label,
  width = 220,
  height = 130,
}: {
  value: number;
  max: number;
  hardStop?: number;
  unit?: string;
  label?: string;
  width?: number;
  height?: number;
}) {
  const cx = width / 2;
  const cy = height - 28;
  const r = Math.min(cx - 18, cy - 12);
  const ratio = Math.max(0, Math.min(1, value / Math.max(1e-6, max)));
  const arc = (t: number) => {
    const a = Math.PI + t * Math.PI;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
  };
  const [sx, sy] = arc(0);
  const [ex, ey] = arc(1);
  const [vx, vy] = arc(ratio);
  const color = hardStop !== undefined && value >= hardStop ? "var(--signal-red-ink)" : "var(--signal-nominal)";
  return (
    <svg data-viz="gauge" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      <path data-viz-role="track" d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" strokeWidth={10} />
      <path data-viz-role="arc" d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${vx} ${vy}`} fill="none" stroke={color} strokeWidth={10} />
      <text data-viz-role="value" x={cx} y={cy - 12} textAnchor="middle" fill="var(--ink-primary)" fontSize={22}>
        {unit}{value}
      </text>
      {label && (
        <text data-viz-role="tick" x={cx} y={cy + 14} textAnchor="middle">
          {label}
        </text>
      )}
    </svg>
  );
}

export function IndicatorList({ items }: { items: ReadonlyArray<{ type: string; value: string; count: number }> }) {
  return (
    <div data-viz="indicator-list" className="exo-indicator-list">
      {items.map((item) => (
        <div key={`${item.type}:${item.value}`} data-viz-role="row" className="exo-indicator-row">
          <div>
            <div className="exo-indicator-type">{item.type}</div>
            <div className="exo-indicator-val">{item.value}</div>
          </div>
          <span className="exo-indicator-count">{item.count}</span>
        </div>
      ))}
    </div>
  );
}

export function BarChart({
  data,
  series,
  width = 400,
  height = 180,
}: {
  data: ReadonlyArray<Record<string, string | number>>;
  series: ReadonlyArray<{ key: string; label: string; color?: string }>;
  width?: number;
  height?: number;
}) {
  const totals = data.map((row) => series.reduce((s, sr) => s + Number(row[sr.key] ?? 0), 0));
  const max = niceMax(Math.max(...totals, 1));
  const pl = 32;
  const pb = 22;
  const pt = 12;
  const cw = width - pl - 8;
  const ch = height - pt - pb;
  const step = cw / Math.max(1, data.length);
  const bw = Math.max(8, step * 0.62);
  return (
    <svg data-viz="bar-chart" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {[0, 0.5, 1].map((r) => (
        <line key={r} data-viz-role="grid" x1={pl} y1={pt + ch * (1 - r)} x2={width - 8} y2={pt + ch * (1 - r)} />
      ))}
      <line data-viz-role="axis" x1={pl} y1={pt + ch} x2={width - 8} y2={pt + ch} />
      {data.map((row, i) => {
        let acc = 0;
        const x = pl + i * step + (step - bw) / 2;
        return (
          <g key={i}>
            {series.map((sr, si) => {
              const v = Number(row[sr.key] ?? 0);
              const h = (v / max) * ch;
              acc += h;
              return <rect key={sr.key} data-viz-role="bar" x={x} y={pt + ch - acc} width={bw} height={h} fill={sr.color ?? seriesColor(si, series.length)} />;
            })}
            <text data-viz-role="tick" x={x + bw / 2} y={height - 6} textAnchor="middle" fontSize={9}>
              {String(row.category ?? "")}
            </text>
          </g>
        );
      })}
      <text data-viz-role="tick" x={4} y={pt + 6}>{max}</text>
      <text data-viz-role="tick" x={4} y={pt + ch}>0</text>
    </svg>
  );
}

export function DotPlot({ rows, unit = "", width = 280, height = 160 }: { rows: ReadonlyArray<{ label: string; before: number; after: number }>; unit?: string; width?: number; height?: number }) {
  const max = niceMax(Math.max(...rows.flatMap((r) => [r.before, r.after]), 1));
  const pl = 74;
  const pr = 16;
  const cw = width - pl - pr;
  const rh = (height - 16) / Math.max(1, rows.length);
  return (
    <svg data-viz="dot-plot" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {rows.map((r, i) => {
        const y = 10 + i * rh + rh / 2;
        const xb = pl + (r.before / max) * cw;
        const xa = pl + (r.after / max) * cw;
        return (
          <g key={r.label}>
            <text data-viz-role="tick" x={pl - 6} y={y + 3} textAnchor="end" fontSize={9}>{r.label}</text>
            <line x1={xb} y1={y} x2={xa} y2={y} stroke="var(--hairline-strong)" strokeWidth={2} />
            <rect x={xb - 4} y={y - 4} width={8} height={8} fill="var(--surface-panel)" stroke="var(--ink-quiet)" strokeWidth={1.5} />
            <rect x={xa - 4} y={y - 4} width={8} height={8} fill="var(--signal-nominal)" />
          </g>
        );
      })}
      <text data-viz-role="tick" x={pl} y={height - 2} fontSize={9}>0{unit}</text>
      <text data-viz-role="tick" x={width - pr} y={height - 2} textAnchor="end" fontSize={9}>{max}{unit}</text>
    </svg>
  );
}

export function DotStrip({ rows, width = 280, height = 140 }: { rows: ReadonlyArray<{ label: string; values: readonly number[]; median: number }>; width?: number; height?: number }) {
  const pl = 82;
  const cw = width - pl - 12;
  const rh = (height - 12) / Math.max(1, rows.length);
  return (
    <svg data-viz="dot-strip" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {rows.map((r, i) => {
        const y = 6 + i * rh + rh / 2;
        return (
          <g key={r.label}>
            <text data-viz-role="tick" x={pl - 6} y={y + 3} textAnchor="end" fontSize={9}>{r.label}</text>
            <line x1={pl} y1={y} x2={width - 12} y2={y} stroke="var(--hairline)" />
            {r.values.map((v, j) => (
              <rect key={j} x={pl + (v / 100) * cw - 2} y={y - 2} width={4} height={4} fill="var(--ink-secondary)" opacity={0.75} />
            ))}
            <line x1={pl + (r.median / 100) * cw} y1={y - 7} x2={pl + (r.median / 100) * cw} y2={y + 7} stroke="var(--ink-primary)" strokeWidth={2.5} />
          </g>
        );
      })}
    </svg>
  );
}

export function TimeSeriesChart({
  data,
  series,
  width = 360,
  height = 170,
}: {
  data: ReadonlyArray<Record<string, string | number>>;
  series: ReadonlyArray<{ key: string; label: string; type?: "line" | "area"; color?: string }>;
  width?: number;
  height?: number;
}) {
  const vals = data.flatMap((d) => series.map((s) => Number(d[s.key] ?? 0)));
  const max = niceMax(Math.max(...vals, 1));
  const pl = 32;
  const pb = 20;
  const pt = 10;
  const cw = width - pl - 8;
  const ch = height - pt - pb;
  return (
    <svg data-viz="time-series" viewBox={`0 0 ${width} ${height}`} width="100%" height={height}>
      {[0, 0.5, 1].map((r) => (
        <line key={r} data-viz-role="grid" x1={pl} y1={pt + ch * (1 - r)} x2={width - 8} y2={pt + ch * (1 - r)} />
      ))}
      {series.map((sr, si) => {
        const col = sr.color ?? seriesColor(si, series.length);
        const pts = data.map((d, i) => {
          const x = pl + (i / Math.max(1, data.length - 1)) * cw;
          const y = pt + ch - (Number(d[sr.key] ?? 0) / max) * ch;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        });
        return (
          <g key={sr.key}>
            {sr.type === "area" && <polygon data-viz-role="area" points={`${pl},${pt + ch} ${pts.join(" ")} ${pl + cw},${pt + ch}`} fill={col} fillOpacity={0.14} />}
            <polyline data-viz-role="line" points={pts.join(" ")} fill="none" stroke={col} strokeWidth={2} />
          </g>
        );
      })}
      <text data-viz-role="tick" x={4} y={pt + 6}>{max}</text>
      <text data-viz-role="tick" x={4} y={pt + ch}>0</text>
    </svg>
  );
}
