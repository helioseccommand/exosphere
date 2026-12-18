import type { CSSProperties, ReactNode } from "react";

export function Toast({
  state,
  message,
  kind = "default",
  actionLabel,
  onAction,
  className,
}: {
  state: string;
  message: ReactNode;
  kind?: "default" | "destructive" | "agent";
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div data-kit="toast" data-kind={kind === "default" ? undefined : kind} role="status" aria-live="polite" className={className}>
      <span data-toast-state="">{state}</span>
      <span data-kit="toast-body">{message}</span>
      {actionLabel && onAction && (
        <button type="button" data-kit="toast-action" className="exo-focus" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function Tooltip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-kit="tooltip" role="tooltip" className={className}>
      {children}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div data-kit="empty-state" className={className}>
      {icon && <div data-kit="empty-tile" aria-hidden>{icon}</div>}
      <div data-kit="empty-title">{title}</div>
      {description && <p data-kit="empty-desc">{description}</p>}
      {action}
    </div>
  );
}

export function LoadingState({ label = "Loading", className }: { label?: string; className?: string }) {
  return (
    <div data-kit="loading" role="status" aria-live="polite" className={className}>
      <span data-kit="loading-pixels" aria-hidden>
        <i />
        <i />
        <i />
      </span>
      <span>{label}</span>
    </div>
  );
}

export type TimelineEntry = {
  id: string;
  title: ReactNode;
  meta?: ReactNode;
  body?: ReactNode;
  color?: string;
};

export function Timeline({ entries, className }: { entries: readonly TimelineEntry[]; className?: string }) {
  return (
    <ol data-kit="timeline" className={className}>
      {entries.map((entry) => (
        <li
          key={entry.id}
          data-kit="timeline-item"
          style={entry.color ? ({ "--exo-timeline-ink": entry.color } as CSSProperties) : undefined}
        >
          <span data-kit="timeline-rail" aria-hidden>
            <span data-timeline-dot="" />
            <span data-timeline-stem="" />
          </span>
          <div>
            <div data-kit="timeline-title">{entry.title}</div>
            {entry.meta && <div data-kit="timeline-meta">{entry.meta}</div>}
            {entry.body && <div data-kit="timeline-body">{entry.body}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function CodeBlock({ children, className }: { children: string; className?: string }) {
  return (
    <pre data-kit="code-block" className={className}>
      <code>{children}</code>
    </pre>
  );
}
