import type { HTMLAttributes, ReactNode } from "react";

import { SEVERITY_LETTER, type Outcome, type Severity } from "../core/map";

export type ChipTone = "default" | "success" | "warning" | "danger" | "info";
export type ChipSize = "sm" | "md";

export function Chip({
  tone = "default",
  severity,
  outcome,
  size = "md",
  children,
  className,
  ...rest
}: {
  tone?: ChipTone;
  severity?: Severity;
  outcome?: Outcome;
  size?: ChipSize;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLSpanElement>, "children">) {
  const plain = !severity && !outcome && (tone === "default" || tone === "info");
  return (
    <span
      data-kit="chip"
      data-size={size}
      data-tone={severity || outcome ? undefined : tone}
      data-severity={severity}
      data-outcome={severity ? undefined : outcome}
      data-plain={plain ? "" : undefined}
      className={className}
      {...rest}
    >
      {children}
    </span>
  );
}

export function SeverityGlyph({ severity, label, className }: { severity: Severity; label?: string; className?: string }) {
  return (
    <span
      data-kit="severity-glyph"
      data-severity={severity}
      aria-label={label ?? severity}
      title={label ?? severity}
      className={className}
    >
      {SEVERITY_LETTER[severity]}
    </span>
  );
}

export function MetricTile({
  label,
  value,
  sub,
  tone,
  hero = false,
  trend,
  className,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "live" | "warn" | "bad";
  hero?: boolean;
  trend?: ReadonlyArray<number | null>;
  className?: string;
}) {
  const maxTrend = trend ? Math.max(...trend.filter((v): v is number => v !== null), 1) : 1;
  return (
    <div data-kit="metric-tile" data-tone={tone} className={className}>
      <span data-kit="metric-label">{label}</span>
      <span data-kit="metric-figure" data-size={hero ? "hero" : undefined}>
        {value}
      </span>
      {sub && <span data-kit="metric-sub">{sub}</span>}
      {trend && trend.length > 0 && (
        <div data-viz="trend-bars" className="exo-trend-bars" aria-hidden>
          {trend.map((v, i) =>
            v === null ? (
              <span key={i} className="exo-trend-bar" data-missing="true" />
            ) : (
              <span key={i} className="exo-trend-bar" style={{ height: `${Math.max(10, (v / maxTrend) * 100)}%` }} />
            ),
          )}
        </div>
      )}
    </div>
  );
}
