/** Subject-colour panel tones (never encode state). */
export const PANEL_TONES = ["amber", "plum", "moss", "sky", "sand", "red", "block"] as const;
export type PanelTone = (typeof PANEL_TONES)[number];

/** Record status tones for cards, tags, and record marks. */
export const STATUS_TONES = ["live", "ok", "bad", "warn", "idle"] as const;
export type StatusTone = (typeof STATUS_TONES)[number];

export const SEVERITIES = ["critical", "high", "medium", "low", "info"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const OUTCOMES = [
  "succeeded",
  "failed",
  "budget_blocked",
  "cancelled",
  "skipped",
  "pending",
  "running",
] as const;
export type Outcome = (typeof OUTCOMES)[number];

/** Canonical data-kit hooks styled by css/elements.css. */
export const KIT_HOOKS = [
  "button",
  "card",
  "checkbox",
  "chip",
  "code-block",
  "date-panel",
  "dialog",
  "dialog-body",
  "dialog-close",
  "dialog-eyebrow",
  "dialog-foot",
  "dialog-head",
  "dialog-icon",
  "dialog-title",
  "drawer",
  "empty-state",
  "field",
  "field-error",
  "input",
  "loading",
  "menu-group",
  "metric-tile",
  "page-header",
  "panel",
  "panel-label",
  "popover",
  "scrim",
  "segmented",
  "select",
  "select-menu",
  "select-option",
  "severity-glyph",
  "slide-over",
  "stage-dialog",
  "stage-rail",
  "table",
  "tabs",
  "textarea",
  "timeline",
  "toast",
  "toggle",
  "tooltip",
] as const;
export type KitHook = (typeof KIT_HOOKS)[number];

/** Canonical data-viz identifiers styled by css/viz.css. */
export const VIZ_KINDS = [
  "action-stream",
  "ad-graph",
  "adversary-timeline",
  "alert-flow-field",
  "ambient-telemetry",
  "attack-chain",
  "attack-path-map",
  "attack-paths-graph",
  "bar-chart",
  "bar-meter",
  "blast-radius",
  "bubble-chart",
  "calendar-heatmap",
  "candlestick",
  "case-graph",
  "chord-chart",
  "constellation",
  "critical-path",
  "dot-plot",
  "dot-strip",
  "emergence-timeline",
  "gauge",
  "hero-stat",
  "histogram",
  "incident-timeline",
  "indicator-list",
  "matrix-heatmap",
  "membership-matrix",
  "mosaic",
  "needs-person",
  "phase-gantt",
  "process-tree",
  "radar-chart",
  "ranked-share-bar",
  "replay-transport",
  "ridgeline",
  "sankey",
  "sparkline",
  "stacked-area-chart",
  "step-timing",
  "sunburst",
  "surveillance-field",
  "tally-strip",
  "tile-meter",
  "time-series",
  "trend-bars",
  "volume-bars",
  "wall-console",
  "wire",
  "workflow-canvas",
  "worktree-board",
  "world-map",
  "diagram-scaffold",
] as const;
export type VizKind = (typeof VIZ_KINDS)[number];

/** The four infinite CSS animation names permitted across the design system. */
export const ALLOWED_INFINITE_ANIMATIONS = [
  "exo-step",
  "exo-march",
  "exo-emblem-wind",
  "exo-emblem-blink",
] as const;

/** Export/print paper palette (mirrors tokens.json paper block). */
export const EXPORT_PALETTE = {
  paper: "#FFFDF9",
  paperSunk: "#F4F2ED",
  paperEdge: "#DCD8D0",
  ink: "#1E2530",
  ink2: "#5A626B",
  inkQuiet: "#8A9199",
  accent: "#2F6E8F",
  sevCritical: "#B3231C",
  sevHigh: "#8A5D06",
} as const;

export const SEVERITY_LETTER: Record<Severity, string> = {
  critical: "C",
  high: "H",
  medium: "M",
  low: "L",
  info: "I",
};

export const SEVERITY_CODE: Record<Severity, string> = {
  critical: "CRIT",
  high: "HIGH",
  medium: "MED",
  low: "LOW",
  info: "INFO",
};
