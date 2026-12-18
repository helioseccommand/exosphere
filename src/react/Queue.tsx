import type { ReactNode } from "react";

import { SEVERITY_CODE, type Severity } from "../core/map";
import { Checkbox } from "./Controls";

const SEVERITY_SET = new Set<string>(["critical", "high", "medium", "low", "informational", "info"]);

function normalizeSeverity(raw?: string | null): Severity | undefined {
  if (!raw || !SEVERITY_SET.has(raw)) return undefined;
  return raw === "informational" ? "info" : (raw as Severity);
}

export function ExoQueueCard({
  severity,
  age,
  ageTitle,
  title,
  meta,
  badge,
  fresh,
  selected,
  onSelect,
  checked,
  onCheck,
}: {
  severity?: string | null;
  age: string;
  ageTitle?: string;
  title: string;
  meta?: ReactNode;
  badge?: ReactNode;
  fresh?: boolean;
  selected: boolean;
  onSelect: () => void;
  checked?: boolean;
  onCheck?: (checked: boolean) => void;
}) {
  const level = normalizeSeverity(severity);
  return (
    <li className="exo-queue-item" data-severity={level}>
      {onCheck && <Checkbox checked={!!checked} onChange={onCheck} aria-label={`Select ${title}`} className="exo-queue-pick" />}
      <button type="button" className="exo-queue-card exo-focus" aria-pressed={selected} data-fresh={fresh ? "true" : undefined} onClick={onSelect}>
        <span className="exo-queue-sev" aria-hidden>
          {level ? SEVERITY_CODE[level] : "INFO"}
        </span>
        <span className="exo-queue-age" title={ageTitle}>
          {age}
        </span>
        <span className="exo-card-text">
          <span className="exo-card-title">
            {fresh && <span className="exo-queue-new">New</span>}
            {title}
          </span>
          {meta && <span className="exo-card-meta">{meta}</span>}
        </span>
        {badge && <span className="exo-queue-badges">{badge}</span>}
      </button>
    </li>
  );
}

export function ExoBulkBar({
  count,
  total,
  noun,
  allMatching,
  onSelectAll,
  onClear,
  progress,
  children,
}: {
  count: number;
  total?: number;
  noun: string;
  allMatching?: boolean;
  onSelectAll?: () => void;
  onClear: () => void;
  progress?: ReactNode;
  children?: ReactNode;
}) {
  if (count <= 0 && !progress) return null;
  const plural = (n: number) => `${noun}${n === 1 ? "" : "s"}`;
  return (
    <div className="exo-bulk" role="toolbar" aria-label="Bulk actions">
      {count > 0 && (
        <b className="exo-bulk-count">
          {allMatching && total !== undefined
            ? `All ${total.toLocaleString()} matching ${plural(total)} selected`
            : `${count.toLocaleString()} selected`}
        </b>
      )}
      {children}
      {progress && <span className="exo-bulk-progress">{progress}</span>}
      <span className="exo-bulk-end">
        {!allMatching && onSelectAll && total !== undefined && total > count && (
          <button type="button" className="exo-link-button exo-focus" onClick={onSelectAll}>
            Select all {total.toLocaleString()} {plural(total)}
          </button>
        )}
        {count > 0 && (
          <button type="button" className="exo-link-button exo-focus" onClick={onClear}>
            Clear
          </button>
        )}
      </span>
    </div>
  );
}

const clock = (epochMs: number) => new Date(epochMs).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function ExoLiveBar({
  live,
  held,
  newCount,
  since,
  noun,
  onToggleLive,
  onMarkSeen,
  children,
}: {
  live: boolean;
  held?: boolean;
  newCount: number;
  since: number;
  noun: string;
  onToggleLive: () => void;
  onMarkSeen: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="exo-livebar">
      <button
        type="button"
        className="exo-livebar-switch exo-focus"
        aria-pressed={live}
        data-held={held ? "true" : undefined}
        onClick={onToggleLive}
      >
        {live ? (held ? "Live / held" : "Live") : "Paused"}
      </button>
      {newCount > 0 && (
        <>
          <span className="exo-livebar-new" aria-live="polite">
            {newCount} new {noun}
            {newCount === 1 ? "" : "s"} since {clock(since)}
          </span>
          <button type="button" className="exo-link-button exo-focus" onClick={onMarkSeen}>
            Mark seen
          </button>
        </>
      )}
      {children && <span className="exo-livebar-sets">{children}</span>}
    </div>
  );
}

export function ExoHiddenToggle({
  shown,
  count,
  noun,
  shownLabel,
  onToggle,
}: {
  shown: boolean;
  count?: number;
  noun: string;
  shownLabel: string;
  onToggle: () => void;
}) {
  return (
    <button type="button" className="exo-hidden-toggle exo-focus" aria-pressed={shown} onClick={onToggle}>
      {shown ? shownLabel : count === undefined ? `${noun} hidden` : `${count.toLocaleString()} ${noun} hidden`}
    </button>
  );
}
