import type { CSSProperties, ReactNode } from "react";

import type { PanelTone } from "../core/map";
import { cx } from "./utils";

export function PlaceholderRow({ className }: { className?: string }) {
  return (
    <div className={cx("exo-placeholder-row", className)} aria-hidden>
      <span />
      <span style={{ width: "78%" }} />
      <span style={{ width: "60%" }} />
      <span style={{ width: "50%" }} />
    </div>
  );
}

export function NewItemsPill({ count, onClick, className }: { count: number; onClick?: () => void; className?: string }) {
  if (count <= 0) return null;
  return (
    <button type="button" className={cx("exo-new-pill exo-focus", className)} onClick={onClick}>
      <span>{count} new {count === 1 ? "item" : "items"}</span>
    </button>
  );
}

export function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="exo-highlight">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function ScrollRegion({
  maxHeight = 260,
  fade = true,
  className,
  children,
}: {
  maxHeight?: number | string;
  fade?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("exo-scroll-region", fade && "exo-edge-fade", className)} style={{ maxHeight }}>
      {children}
    </div>
  );
}

export function CardEmpty({ message, hint, className }: { message: string; hint?: string; className?: string }) {
  return (
    <div className={cx("exo-card-empty", className)}>
      <b>{message}</b>
      {hint && <span>{hint}</span>}
    </div>
  );
}

export type DashboardCardSpec = {
  id: string;
  title: string;
  span?: number;
  tone?: PanelTone;
  render: () => ReactNode;
};

export function DashboardGrid({ cards, className }: { cards: readonly DashboardCardSpec[]; className?: string }) {
  return (
    <div data-board-grid="" className={cx("exo-board-grid", className)}>
      {cards.map((card) => (
        <article
          key={card.id}
          data-board-card={card.id}
          data-tone={card.tone}
          className="exo-board-card"
          style={{ gridColumn: `span ${Math.max(1, Math.min(12, card.span ?? 6))}` } as CSSProperties}
        >
          <header className="exo-board-card-head">
            <span data-board-title="">{card.title}</span>
            <span className="exo-board-card-grip" aria-hidden>::</span>
          </header>
          <div className="exo-board-card-body">{card.render()}</div>
        </article>
      ))}
    </div>
  );
}
