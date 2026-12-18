import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";

import { ExoWordmark } from "./ExoWordmark";
import { PixelIcon } from "./PixelIcon";
import { cx } from "./utils";

export interface ExoNavPip {
  tone?: "nominal" | "warn" | "bad";
  count?: number;
  label: string;
}

export interface ExoNavEntry {
  key: string;
  label: string;
  href: string;
  hint?: string;
  pip?: ExoNavPip | null;
}

export interface ExoNavItem {
  key: string;
  label: string;
  href?: string;
  current?: boolean;
  entries?: readonly ExoNavEntry[];
  pip?: ExoNavPip | null;
}

export interface ExoNavStatus {
  label: string;
  href?: string;
  tone?: "nominal" | "warn" | "bad";
  runs?: number | null;
}

export interface ExoTopMenuProps {
  items: readonly ExoNavItem[];
  foot?: readonly ExoNavEntry[];
  brand?: ReactNode;
  brandHref?: string;
  brandLabel?: string;
  version?: string;
  status?: ExoNavStatus | null;
  search?: ReactNode;
  actions?: ReactNode;
  compact?: boolean;
  activeHref?: string;
  defaultOpen?: string | null;
  contained?: boolean;
  onNavigate?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}

const BIG_ENTRIES = 4;
const ALL_KEY = "__all";

const owns = (pathname: string, href: string) => Boolean(pathname) && (pathname === href || pathname.startsWith(href + "/"));

function PipMark({ pip }: { pip: ExoNavPip }) {
  return (
    <span className="exo-pip" data-tone={pip.tone === "nominal" ? undefined : pip.tone} title={pip.label}>
      <span aria-hidden className="exo-pip-dot" />
      {pip.count !== undefined && <span aria-hidden>{pip.count}</span>}
      <span className="exo-sr-only">{pip.label}</span>
    </span>
  );
}

/**
 * Exosphere shell supermenu: brand row, single navigation row whose active tab joins seamlessly
 * to its attached warm gradient panel, and a folded compact all-pages mode.
 */
export function ExoTopMenu({
  items,
  foot = [],
  brand,
  brandHref = "/",
  brandLabel = "Heliosphere Security Command",
  version,
  status,
  search,
  actions,
  compact = false,
  activeHref = "",
  defaultOpen = null,
  contained = false,
  onNavigate,
  className,
}: ExoTopMenuProps) {
  const [open, setOpen] = useState<string | null>(defaultOpen);
  const [anchor, setAnchor] = useState({ left: 0, top: 0 });
  const rowRef = useRef<HTMLElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const didMount = useRef(false);

  const measureAnchor = (trigger: HTMLElement, maxPanelW = 900) => {
    const root = rootRef.current;
    if (!root) return { left: 0, top: 0 };
    const rootRect = root.getBoundingClientRect();
    const trigRect = trigger.getBoundingClientRect();
    const panelCap = Math.min(maxPanelW, rootRect.width, (typeof window === "undefined" ? maxPanelW : window.innerWidth) - 32);
    const room = Math.max(0, rootRect.width - panelCap);
    return {
      left: Math.max(0, Math.min(trigRect.left - rootRect.left, room)),
      top: trigRect.bottom - rootRect.top,
    };
  };

  useEffect(() => {
    if (!defaultOpen) return;
    const trigger = rowRef.current?.querySelector<HTMLElement>(`[data-menu-key="${defaultOpen}"]`);
    if (trigger) setAnchor(measureAnchor(trigger));
  }, [defaultOpen]);

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    setOpen(null);
  }, [activeHref, compact]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(null);
      rowRef.current?.querySelector<HTMLElement>(`[data-menu-key="${open}"]`)?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const show = (key: string, trigger: HTMLElement) => {
    const item = items.find((entry) => entry.key === key);
    const maxW = key === ALL_KEY ? 1180 : (item?.entries?.length ?? 0) > BIG_ENTRIES ? 900 : 480;
    setAnchor(measureAnchor(trigger, maxW));
    setOpen(key);
  };

  const handleLink = (href: string, event: MouseEvent<HTMLAnchorElement>) => {
    setOpen(null);
    onNavigate?.(href, event);
  };

  const active = items.find((item) => item.key === open && item.entries && item.entries.length > 0);
  const big = active?.entries ? active.entries.slice(0, BIG_ENTRIES) : [];
  const rest = active?.entries ? active.entries.slice(BIG_ENTRIES) : [];
  const firstPip = items.find((item) => item.pip)?.pip ?? null;

  return (
    <header className={cx("exo-top", className)} data-contained={contained || undefined}>
      <div ref={rootRef} className="exo-wrap exo-top-root">
        <div className="exo-brand-row">
          <a href={brandHref} className="exo-brand exo-focus" aria-label={brandLabel} onClick={(e) => handleLink(brandHref, e)}>
            {brand ?? <ExoWordmark />}
            {version && <span className="exo-version">{version}</span>}
          </a>

          {status &&
            (status.href ? (
              <a
                href={status.href}
                data-tone={status.tone === "nominal" ? undefined : status.tone}
                className="exo-status exo-focus"
                title={status.label}
                onClick={(e) => handleLink(status.href!, e)}
              >
                <span aria-hidden className="exo-pip-dot" />
                {status.label}
                {status.runs !== undefined && status.runs !== null && (
                  <span className="exo-status-runs">
                    {status.runs} run{status.runs === 1 ? "" : "s"}
                  </span>
                )}
              </a>
            ) : (
              <span data-tone={status.tone === "nominal" ? undefined : status.tone} className="exo-status" title={status.label}>
                <span aria-hidden className="exo-pip-dot" />
                {status.label}
                {status.runs !== undefined && status.runs !== null && (
                  <span className="exo-status-runs">
                    {status.runs} run{status.runs === 1 ? "" : "s"}
                  </span>
                )}
              </span>
            ))}

          {search}
          {actions && <div className="exo-top-slot">{actions}</div>}
        </div>

        <nav ref={rowRef} className="exo-menu-row" aria-label="Main" data-compact={compact || undefined}>
          {compact && (
            <>
              <button
                type="button"
                data-menu-key={ALL_KEY}
                className="exo-menu-item exo-focus"
                aria-haspopup="true"
                aria-expanded={open === ALL_KEY}
                onClick={(event) => (open === ALL_KEY ? setOpen(null) : show(ALL_KEY, event.currentTarget))}
              >
                Menu
                {firstPip && <PipMark pip={firstPip} />}
                <PixelIcon name="down" />
              </button>
              {items
                .filter((item) => item.current || (item.href && owns(activeHref, item.href)))
                .map((item) => (
                  <span key={item.key} className="exo-menu-item" aria-current="true">
                    {item.label}
                  </span>
                ))}
            </>
          )}

          {!compact &&
            items.map((item) => {
              const hasEntries = Boolean(item.entries && item.entries.length > 0);
              const isCurrent = Boolean(item.current || (item.href && owns(activeHref, item.href)));
              if (!hasEntries && item.href) {
                return (
                  <a
                    key={item.key}
                    href={item.href}
                    className="exo-menu-item exo-focus"
                    aria-current={isCurrent ? "true" : undefined}
                    onClick={(e) => handleLink(item.href!, e)}
                  >
                    {item.label}
                    {item.pip && <PipMark pip={item.pip} />}
                  </a>
                );
              }
              return (
                <button
                  key={item.key}
                  type="button"
                  data-menu-key={item.key}
                  className="exo-menu-item exo-focus"
                  aria-haspopup="true"
                  aria-expanded={open === item.key}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={(event) => (open === item.key ? setOpen(null) : show(item.key, event.currentTarget))}
                  onPointerEnter={(event) => {
                    if (open && open !== item.key && event.pointerType === "mouse") show(item.key, event.currentTarget);
                  }}
                >
                  {item.label}
                  {item.pip && <PipMark pip={item.pip} />}
                  <PixelIcon name="down" />
                </button>
              );
            })}

          {foot.length > 0 && (
            <span className="exo-menu-foot">
              {foot.map((entry) => (
                <a
                  key={entry.key}
                  href={entry.href}
                  className="exo-menu-item exo-focus"
                  aria-current={owns(activeHref, entry.href) ? "true" : undefined}
                  onClick={(e) => handleLink(entry.href, e)}
                >
                  {entry.label}
                  {entry.pip && <PipMark pip={entry.pip} />}
                </a>
              ))}
            </span>
          )}
        </nav>

        {open === ALL_KEY && (
          <div className="exo-panel exo-panel-all" role="group" aria-label="All pages" style={{ left: 0, top: anchor.top }}>
            {items.map((item) => (
              <section key={item.key}>
                <h6>{item.label}</h6>
                {(item.entries && item.entries.length > 0
                  ? item.entries
                  : item.href
                    ? [{ key: item.key, label: item.label, href: item.href, pip: item.pip }]
                    : []
                ).map((entry) => (
                  <a
                    key={entry.key}
                    href={entry.href}
                    className="exo-panel-link exo-focus"
                    aria-current={owns(activeHref, entry.href) ? "page" : undefined}
                    onClick={(e) => handleLink(entry.href, e)}
                  >
                    {entry.label}
                    {entry.pip && <PipMark pip={entry.pip} />}
                  </a>
                ))}
              </section>
            ))}
          </div>
        )}

        {active && (
          <div
            className="exo-panel"
            role="group"
            aria-label={active.label}
            style={{
              left: anchor.left,
              top: anchor.top,
              gridTemplateColumns: rest.length > 0 ? "1.35fr 1fr" : "1fr",
              width: rest.length > 0 ? undefined : "min(480px, calc(100vw - 32px))",
            }}
          >
            <section>
              <h6>{active.label}</h6>
              {big.map((entry) => (
                <a
                  key={entry.key}
                  href={entry.href}
                  className="exo-panel-big exo-focus"
                  aria-current={owns(activeHref, entry.href) ? "page" : undefined}
                  onClick={(e) => handleLink(entry.href, e)}
                >
                  <b>
                    {entry.label}
                    {entry.pip && <PipMark pip={entry.pip} />}
                  </b>
                  {entry.hint && <small>{entry.hint}</small>}
                  <PixelIcon name="arrow" scale={3} />
                </a>
              ))}
            </section>
            {rest.length > 0 && (
              <section>
                <h6>More in {active.label}</h6>
                {rest.map((entry) => (
                  <a
                    key={entry.key}
                    href={entry.href}
                    className="exo-panel-link exo-focus"
                    aria-current={owns(activeHref, entry.href) ? "page" : undefined}
                    onClick={(e) => handleLink(entry.href, e)}
                  >
                    {entry.label}
                    {entry.pip && <PipMark pip={entry.pip} />}
                  </a>
                ))}
              </section>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export interface ExoAccountAction {
  key: string;
  label: string;
  kind?: "link" | "button" | "switch";
  href?: string;
  badge?: string;
  checked?: boolean;
  divider?: boolean;
  onClick?: () => void;
  onChange?: (checked: boolean) => void;
}

export interface ExoAccountMenuProps {
  name: string;
  role?: string;
  initials: string;
  avatarSrc?: string;
  unread?: boolean;
  items: readonly ExoAccountAction[];
  defaultOpen?: boolean;
  className?: string;
}

export function ExoAccountMenu({
  name,
  role,
  initials,
  avatarSrc,
  unread = false,
  items,
  defaultOpen = false,
  className,
}: ExoAccountMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className={cx("exo-account-wrap", className)}>
      <button
        type="button"
        className="exo-me exo-focus"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={name}
        data-open={open || undefined}
        onClick={() => setOpen((v) => !v)}
      >
        {avatarSrc ? <img src={avatarSrc} alt={name} /> : initials}
        {unread && <span aria-hidden className="exo-me-pip" />}
      </button>

      {open && (
        <div className="exo-account-panel" role="menu" aria-label={name}>
          <div className="exo-account-who">
            <b>{name}</b>
            {role && <small>{role}</small>}
          </div>
          {items.map((item) => {
            const cls = cx("exo-account-item exo-focus", item.divider && "exo-account-out");
            if (item.kind === "switch") {
              return (
                <button
                  key={item.key}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={Boolean(item.checked)}
                  className={cls}
                  onClick={() => item.onChange?.(!item.checked)}
                >
                  <span>{item.label}</span>
                  <span aria-hidden className="exo-switch" data-on={item.checked || undefined} />
                </button>
              );
            }
            if (item.kind === "link" && item.href) {
              return (
                <a key={item.key} href={item.href} role="menuitem" className={cls} onClick={() => setOpen(false)}>
                  <span>{item.label}</span>
                  {item.badge && <span className="exo-account-note">{item.badge}</span>}
                </a>
              );
            }
            return (
              <button
                key={item.key}
                type="button"
                role="menuitem"
                className={cls}
                onClick={() => {
                  item.onClick?.();
                  setOpen(false);
                }}
              >
                <span>{item.label}</span>
                {item.badge && <span className="exo-account-note">{item.badge}</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
