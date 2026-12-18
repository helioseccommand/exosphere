import type { ReactNode } from "react";

import type { StatusTone } from "../core/map";

export function ExoSplit({ list, detail }: { list: ReactNode; detail: ReactNode }) {
  return (
    <div className="exo-split">
      <div className="exo-split-list">{list}</div>
      <div className="exo-split-detail">{detail}</div>
    </div>
  );
}

export function ExoCardList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ul className="exo-cards" aria-label={label}>
      {children}
    </ul>
  );
}

export function ExoCard({
  tone,
  mark,
  title,
  meta,
  badge,
  selected,
  onSelect,
}: {
  tone: StatusTone;
  mark: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <button type="button" className="exo-card exo-focus" data-tone={tone} aria-pressed={selected} onClick={onSelect}>
        <span className="exo-card-mark" aria-hidden>
          {mark}
        </span>
        <span className="exo-card-text">
          <span className="exo-card-title">{title}</span>
          {meta && <span className="exo-card-meta">{meta}</span>}
        </span>
        {badge && <span className="exo-card-badge">{badge}</span>}
      </button>
    </li>
  );
}

export function ExoDetail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="exo-detail" aria-label={label}>
      {children}
    </section>
  );
}

export function ExoFacts({ facts }: { facts: ReadonlyArray<readonly [string, ReactNode]> }) {
  return (
    <dl className="exo-facts">
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value === null || value === undefined || value === "" ? "\u2014" : value}</dd>
        </div>
      ))}
    </dl>
  );
}
