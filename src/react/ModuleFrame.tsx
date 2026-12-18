import type { ReactNode } from "react";

export type ExoSection = { key: string; label: string; href: string };
export type ExoView = { key: string; label: string; badge?: number };
export type ExoReadout = { label: string; value: string; tone?: "live" | "good" | "warn" | "bad" };

export function ExoModuleFrame({
  module,
  title,
  tag,
  blurb,
  sections,
  section,
  views,
  view,
  onView,
  readouts,
  actions,
  sectionsLabel,
  onSection,
  children,
}: {
  module: string;
  title: string;
  tag: string;
  blurb: string;
  sections: readonly ExoSection[];
  section: string;
  views: readonly ExoView[];
  view: string;
  onView: (key: string) => void;
  readouts?: readonly ExoReadout[];
  actions?: ReactNode;
  sectionsLabel?: string;
  onSection?: (key: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="exo-module" data-exo-module={module} data-exo-section={section}>
      <header className="exo-mast">
        <div className="exo-mast-head">
          <h1 className="exo-mast-title">{title}</h1>
          <span className="exo-mast-tag">{tag}</span>
        </div>
        {(readouts?.length || actions) && (
          <div className="exo-mast-side">
            {readouts && readouts.length > 0 && (
              <dl className="exo-readouts">
                {readouts.map((readout) => (
                  <div key={readout.label} className="exo-readout" data-tone={readout.tone}>
                    <dd>{readout.value}</dd>
                    <dt>{readout.label}</dt>
                  </div>
                ))}
              </dl>
            )}
            {actions}
          </div>
        )}
        <p className="exo-mast-blurb">{blurb}</p>
      </header>

      {sections.length > 1 && (
        <nav className="exo-sections" aria-label={sectionsLabel ?? `${title} sections`}>
          {sections.map((entry) => (
            <a
              key={entry.key}
              href={entry.href}
              className="exo-section exo-focus"
              aria-current={entry.key === section ? "page" : undefined}
              onClick={
                onSection
                  ? (event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                      event.preventDefault();
                      onSection(entry.key);
                    }
                  : undefined
              }
            >
              {entry.label}
            </a>
          ))}
        </nav>
      )}

      {views.length > 1 && (
        <div className="exo-views" role="tablist" aria-label={`${title} views`}>
          {views.map((entry) => (
            <button
              key={entry.key}
              type="button"
              role="tab"
              aria-selected={entry.key === view}
              className="exo-view exo-focus"
              onClick={() => onView(entry.key)}
            >
              {entry.label}
              {entry.badge ? <span className="exo-view-badge">{entry.badge}</span> : null}
            </button>
          ))}
        </div>
      )}

      <div className="exo-module-body">{children}</div>
    </div>
  );
}
