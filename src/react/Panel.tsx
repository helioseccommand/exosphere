import type { HTMLAttributes, ReactNode } from "react";

import type { PanelTone } from "../core/map";
import { cx } from "./utils";

export function PanelLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-kit="panel-label" className={className}>
      {children}
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  actions,
  children,
  className,
  padding = "md",
  fill = false,
  tone,
}: {
  title?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  fill?: boolean;
  tone?: PanelTone;
}) {
  return (
    <section
      data-kit="panel"
      data-tone={tone}
      data-padding={padding}
      data-fill={fill ? "true" : undefined}
      className={className}
    >
      {(title || subtitle || actions) && (
        <div data-panel-head="">
          <div style={{ minWidth: 0 }}>
            {title && <PanelLabel>{title}</PanelLabel>}
            {subtitle && <div data-panel-subtitle="">{subtitle}</div>}
          </div>
          {actions && <div data-panel-actions="">{actions}</div>}
        </div>
      )}
      {fill ? <div data-panel-body="">{children}</div> : children}
    </section>
  );
}

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div data-kit="card" className={className} {...rest}>
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  tag,
  description,
  meta,
  actions,
  className,
}: {
  title: ReactNode;
  tag?: string;
  description?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header data-kit="page-header" className={cx(className)}>
      <div data-kit="page-header-row">
        <div style={{ minWidth: 0 }}>
          <div data-kit="page-header-title">
            <h1>{title}</h1>
            {tag && <span data-kit="chip">{tag}</span>}
          </div>
          {description && <p data-kit="page-header-desc">{description}</p>}
          {meta && <div data-kit="page-header-meta">{meta}</div>}
        </div>
        {actions && <div data-kit="page-header-actions">{actions}</div>}
      </div>
    </header>
  );
}
