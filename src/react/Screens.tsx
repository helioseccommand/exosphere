import type { ReactNode } from "react";

import { ExoWordmark } from "./ExoWordmark";
import { LoadingState } from "./Feedback";
import { cx } from "./utils";

export interface ExoLimeHeroMeta {
  label: string;
  value: ReactNode;
}

export interface ExoLimeHeroProps {
  kicker?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  brand?: ReactNode;
  badge?: ReactNode;
  meta?: readonly ExoLimeHeroMeta[];
  texture?: "dots" | "none";
  contained?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * Full-bleed lime entry and hero surface with inverted dark ink (#131316 on #cdf044).
 * Reserved for top-level entry pages, hero bands, and handoff surfaces.
 */
export function ExoLimeHero({
  kicker,
  title,
  lead,
  actions,
  brand,
  badge,
  meta,
  texture = "dots",
  contained = false,
  className,
  children,
}: ExoLimeHeroProps) {
  return (
    <section
      className={cx("exo-hero-lime", className)}
      data-surface="lime"
      data-texture={texture === "none" ? undefined : texture}
      data-contained={contained || undefined}
    >
      <div className="exo-hero-inner">
        {(brand || badge) && (
          <div className="exo-hero-bar">
            {brand ?? <ExoWordmark />}
            {badge}
          </div>
        )}
        {kicker && <span className="exo-hero-kicker">{kicker}</span>}
        <h1 className="exo-hero-title">{title}</h1>
        {lead && <p className="exo-hero-lead">{lead}</p>}
        {actions && <div className="exo-hero-actions">{actions}</div>}
        {children}
        {meta && meta.length > 0 && (
          <dl className="exo-hero-meta">
            {meta.map((item) => (
              <div key={item.label} className="exo-hero-meta-item">
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}

export interface ExoLoadingScreenProps {
  tone?: "dark" | "lime" | "light";
  label?: string;
  phase?: string;
  /** Determinate progress value from 0 to 100. */
  progress?: number;
  mark?: ReactNode;
  action?: ReactNode;
  footnoteLeft?: ReactNode;
  footnoteRight?: ReactNode;
  contained?: boolean;
  className?: string;
}

/**
 * Full-viewport or contained loading screen reusing the canonical stepping-pixel loader.
 */
export function ExoLoadingScreen({
  tone = "dark",
  label = "Loading workspace",
  phase,
  progress,
  mark,
  action,
  footnoteLeft,
  footnoteRight,
  contained = false,
  className,
}: ExoLoadingScreenProps) {
  const clamped = progress === undefined ? undefined : Math.max(0, Math.min(100, progress));
  return (
    <div
      className={cx("exo-loading-screen", className)}
      data-tone={tone}
      data-contained={contained || undefined}
      role="status"
      aria-live="polite"
    >
      <div className="exo-loading-inner">
        {mark && <div className="exo-loading-mark">{mark}</div>}
        <LoadingState label={label} />
        {clamped !== undefined && (
          <div className="exo-loading-progress" role="progressbar" aria-valuenow={Math.round(clamped)} aria-valuemin={0} aria-valuemax={100}>
            <div className="exo-loading-bar" style={{ width: `${clamped}%` }} />
          </div>
        )}
        {phase && <div className="exo-loading-phase">{phase}</div>}
        {action}
      </div>
      {(footnoteLeft || footnoteRight) && (
        <div className="exo-loading-foot">
          <span>{footnoteLeft}</span>
          <span>{footnoteRight}</span>
        </div>
      )}
    </div>
  );
}

export interface ExoTransitionCurtainProps {
  open: boolean;
  phase?: "enter" | "hold" | "exit";
  tone?: "dark" | "lime";
  label?: string;
  destination?: string;
  mark?: ReactNode;
  contained?: boolean;
  className?: string;
}

/**
 * One-shot clip-path curtain for sign-in, workspace switch, and route handoffs.
 */
export function ExoTransitionCurtain({
  open,
  phase = "hold",
  tone = "dark",
  label,
  destination,
  mark,
  contained = false,
  className,
}: ExoTransitionCurtainProps) {
  if (!open) return null;
  return (
    <div
      className={cx("exo-transition-curtain", className)}
      data-tone={tone}
      data-phase={phase}
      data-contained={contained || undefined}
      aria-live="polite"
    >
      <div className="exo-transition-inner">
        {mark}
        {label && <span className="exo-transition-label">{label}</span>}
        {destination && <div className="exo-transition-dest">{destination}</div>}
      </div>
    </div>
  );
}
