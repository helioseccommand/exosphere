import type { ReactNode } from "react";

import type { StatusTone } from "../core/map";
import type { ExoView } from "./ModuleFrame";

export type ExoCrumb = { label: string; href?: string };

export function ExoRecordFrame({
  module,
  mark,
  tone = "idle",
  crumbs,
  title,
  tags,
  actions,
  views,
  view,
  onView,
  side,
  children,
}: {
  module: string;
  mark: ReactNode;
  tone?: StatusTone;
  crumbs: readonly ExoCrumb[];
  title: ReactNode;
  tags?: ReactNode;
  actions?: ReactNode;
  views?: readonly ExoView[];
  view?: string;
  onView?: (key: string) => void;
  side?: ReactNode;
  children: ReactNode;
}) {
  const label = typeof title === "string" ? title : "Record";
  return (
    <div className="exo-record" data-exo-record={module}>
      <header className="exo-record-head">
        <span className="exo-record-mark" data-tone={tone} aria-hidden>
          {mark}
        </span>
        <div className="exo-record-titles">
          <nav className="exo-record-trail" aria-label="Trail">
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`}>
                {crumb.href ? (
                  <a href={crumb.href} className="exo-focus">
                    {crumb.label}
                  </a>
                ) : (
                  crumb.label
                )}
              </span>
            ))}
          </nav>
          <h1 className="exo-record-title">{title}</h1>
          {tags && <div className="exo-record-tags">{tags}</div>}
        </div>
        {actions && <div className="exo-record-actions">{actions}</div>}
      </header>

      {views && views.length > 1 && (
        <div className="exo-views" role="tablist" aria-label={`${label} views`}>
          {views.map((entry) => (
            <button
              key={entry.key}
              type="button"
              role="tab"
              aria-selected={entry.key === view}
              className="exo-view exo-focus"
              onClick={() => onView?.(entry.key)}
            >
              {entry.label}
              {entry.badge ? <span className="exo-view-badge">{entry.badge}</span> : null}
            </button>
          ))}
        </div>
      )}

      <div className="exo-record-grid" data-single={side ? undefined : "true"}>
        <div className="exo-record-main">{children}</div>
        {side && <aside className="exo-record-side">{side}</aside>}
      </div>
    </div>
  );
}

export function ExoBox({
  title,
  meta,
  tone,
  actions,
  children,
}: {
  title: string;
  meta?: ReactNode;
  tone?: StatusTone;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="exo-box" aria-label={title} data-tone={tone}>
      <header className="exo-box-head">
        <h2>{title}</h2>
        {meta && <span className="exo-box-meta">{meta}</span>}
        {actions && <span className="exo-box-actions">{actions}</span>}
      </header>
      {children}
    </section>
  );
}
