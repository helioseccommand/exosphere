import { useEffect, type ReactNode } from "react";

function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
}

function CloseMark() {
  return (
    <svg width="12" height="12" viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
      <rect x="1" y="1" width="1" height="1" />
      <rect x="2" y="2" width="1" height="1" />
      <rect x="3" y="3" width="2" height="2" />
      <rect x="5" y="2" width="1" height="1" />
      <rect x="6" y="1" width="1" height="1" />
      <rect x="2" y="5" width="1" height="1" />
      <rect x="1" y="6" width="1" height="1" />
      <rect x="5" y="5" width="1" height="1" />
      <rect x="6" y="6" width="1" height="1" />
    </svg>
  );
}

export function Dialog({
  open,
  onClose,
  title,
  eyebrow,
  icon,
  tone,
  size = "md",
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  eyebrow?: ReactNode;
  icon?: ReactNode;
  tone?: "destructive" | "caution";
  size?: "sm" | "md" | "lg" | "xl";
  footer?: ReactNode;
  children: ReactNode;
}) {
  useEscape(open, onClose);
  if (!open) return null;
  return (
    <div
      data-kit="scrim"
      data-tier="modal"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div data-kit="dialog" data-size={size} data-tone={tone} role="dialog" aria-modal="true">
        <header data-kit="dialog-head">
          <div data-kit="dialog-head-main">
            {icon && <span data-kit="dialog-icon">{icon}</span>}
            <div>
              {eyebrow && <div data-kit="dialog-eyebrow">{eyebrow}</div>}
              <h2 data-kit="dialog-title">{title}</h2>
            </div>
          </div>
          <button type="button" data-kit="dialog-close" className="exo-focus" aria-label="Close" onClick={onClose}>
            <CloseMark />
          </button>
        </header>
        <div data-kit="dialog-body">{children}</div>
        {footer && <footer data-kit="dialog-foot">{footer}</footer>}
      </div>
    </div>
  );
}

export function SlideOver({
  open,
  onClose,
  title,
  eyebrow,
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  eyebrow?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  useEscape(open, onClose);
  if (!open) return null;
  return (
    <div
      data-kit="scrim"
      data-tier="panel"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside data-kit="slide-over" role="dialog" aria-modal="true">
        <header data-kit="dialog-head">
          <div data-kit="dialog-head-main">
            <div>
              {eyebrow && <div data-kit="dialog-eyebrow">{eyebrow}</div>}
              <h2 data-kit="dialog-title">{title}</h2>
            </div>
          </div>
          <button type="button" data-kit="dialog-close" className="exo-focus" aria-label="Close" onClick={onClose}>
            <CloseMark />
          </button>
        </header>
        <div data-kit="dialog-body">{children}</div>
        {footer && <footer data-kit="dialog-foot">{footer}</footer>}
      </aside>
    </div>
  );
}
