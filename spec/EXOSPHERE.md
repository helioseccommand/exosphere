# Exosphere Design System Specification

Status: **Canonical**.

Exosphere is the official visual language and UI contract for Heliosphere Security web applications,
operator consoles, and documentation sites.

## Principles

1. **Square geometry.** `--radius` is `0px`. Corners are never rounded, glass blur is disabled, and
   decorative gradients are forbidden (the attached warm menu panel is the sole exception).
2. **One ground, tonal steps.** Every page sits on a single ground (`--exo-ground`) carrying the
   static pixel dot field. Depth is communicated by value steps, not outer borders:
   - `--exo-well`: recessed input fields
   - `--exo-ground`: viewport ground, sticky top bar, and page canvas
   - `--exo-card`: resting cards and panels (borderless on the ground)
   - `--exo-lift`: hovered cards, active tabs, and raised interactions
   Fields, tables, and canvases keep crisp 1px borders.
3. **One accent.** Lime (`--exo-lime`, `#cdf044`, ink `#131316`) marks the brand, the accent button,
   an active toggle thumb, a live masthead readout, the bulk-action bar, the empty-state tile, and
   toast actions. Full-bleed lime with inverted dark ink (`#131316`) is also permitted on top-level
   entry pages, hero bands, and loading or transition screens (never on everyday workspace panels).
   On light backgrounds, the emblem accent switches to primary ink (`#131316`) for contrast.
4. **Colour names subject; signals name state.** Panel tones (`amber`, `plum`, `moss`, `sky`,
   `sand`, `red`, `block`) identify what a card is about. They never encode severity or health.
   Signal, severity, outcome, sequential, and series colours are CVD-gated and immutable.
5. **Display type for words, mono for data.** Titles, buttons, tabs, chips, form labels, and menu
   items are sentence case in **Instrument Sans**. Identifiers, timestamps, table column heads,
   metric labels, and readouts use **IBM Plex Mono** with tabular numerals (`tabular-nums`).
   **Pixelify Sans** is reserved exclusively for the wordmark.
6. **Top navigation, single column.** Every page is a single column (`--exo-shell-max: 90vw`,
   dropping to `calc(100vw - 24px)` below 1280px). There is no left sidebar. Full-width board pages
   stay inside the same column with a thinner horizontal inset (`.exo-full`).
7. **Self-hosted and offline safe.** All fonts live in `fonts/woff2/` under `OFL-1.1`. No
   stylesheet may load resources from a third-party origin.
8. **Words accompany colour.** Every severity, outcome, status pip, and tone badge prints its text
   label. State never travels on hue alone.

## Themes

Dark is the default theme (`:root`). Light is applied via `data-theme="light"` on `<html>` (or on a
scoped container). In both themes, surface elevation reads monotonically from darkest to lightest:

```
--surface-void < --surface-input < --surface-panel <= --surface-raised
```

Scoped subtrees that override base tokens (toned panels, toasts, menus, popovers, toned dialog
heads) automatically restate semantic alias tokens so nested components re-ink cleanly.

| Token | Role | Dark | Light |
| --- | --- | --- | --- |
| `--exo-well` | Recessed field | `#0e0f12` | `#e6e3e9` |
| `--exo-ground` | Viewport ground | `#111215` | `#ebe9ed` |
| `--exo-card` | Borderless card | `#1b1c21` | `#fbfafc` |
| `--exo-lift` | Hovered card / open tab | `#24252b` | `#ffffff` |
| `--surface-void` | Base void | `#0a0b0d` | `#e7e4ea` |
| `--surface-input` | Input well | `#101114` | `#efedf1` |
| `--surface-panel` | Panel surface | `#141518` | `#f6f4f6` |
| `--surface-raised` | Raised surface | `#212228` | `#ffffff` |
| `--ink-primary` | Primary text | `#f1f0ec` | `#131316` |
| `--ink-secondary` | Supporting text | `#b4b2bb` | `#45434d` |
| `--ink-quiet` | Quiet labels (lowest clickable ink) | `#8e8c97` | `#5f5d68` |
| `--ink-disabled` | Disabled controls only | `#55535c` | `#a5a2ad` |
| `--exo-lime` | Single accent | `#cdf044` | `#cdf044` |
| `--exo-block` | Solid block (toast, tooltip, block panel) | `#212228` | `#131316` |
| `--exo-menu` | Attached menu panel | `#221c12` | `#fcf3d4` |

See `tokens/tokens.json` for the complete list of shared, theme, palette, alias, and paper tokens.

## Panel Tones

`<Panel tone="amber | plum | moss | sky | sand | red | block">` fills the panel as a solid colour
block and re-inks every descendant control, hairline, and focus ring. Every tone's ink clears
WCAG AA (4.5:1) against its background in both dark and light themes. On a toned panel, a danger
button switches to block ink because signal red does not hold contrast on every tone.

## Typography

| Token | Value | Use |
| --- | --- | --- |
| `--type-display` | `600 40px/1.06` Instrument Sans (`30px/1.08` below 1200px height) | Page titles |
| `--type-panel-title` | `600 17px/1.3` Instrument Sans | Panel and empty-state titles |
| `--type-body` | `400 14px/1.55` Instrument Sans | Body copy (`--measure-body: 64ch`) |
| `--type-label` | `500 11px/1.3` IBM Plex Mono (uppercase, `0.08em`) | Table heads, metric labels, eyebrows |
| `--type-telemetry` | `400 12px/1.5` IBM Plex Mono | Timestamps, metadata, code |
| `--type-numeric` | `500 13px/1.4` IBM Plex Mono | Tabular inline numbers |
| `--type-numeric-large` | `500 22px/1.2` IBM Plex Mono | Compact numeric callouts |

All type tokens scale by `var(--text-scale, 1)` on `<html>`. Fixed top-bar chrome may apply
`data-text-scale-exempt` while its opened popovers restore `--text-scale-user`.

## The Dot-Field Ground

`src/core/field.ts` (and `ExoField`) paints the emblem's dot grid into an offscreen canvas once per
viewport size and theme (debounced 150ms on resize, DPR capped at 2x) and publishes a blob PNG to
`--exo-field` and `--exo-field-size` on `<html>`. Both `body::before` and `.exo-top` draw it pinned
to `0 0` (`background-attachment: fixed`) so the sticky top bar aligns seamlessly with the ground.

- Pitch: 8px; plain dot: 1.6px at 24% of peak opacity (`0.30` dark, `0.34` light).
- Centre: `x = 84%` width, `y = min(40% height, 380px)`, `R = min(20% width, 330px)`.
- Arcs (windward side only, omitted below 768px width): inner arc at `R`, solid heliopause at
  `1.5R`, dashed termination shock at `2.05R`, core sun at centre, dotted ray back from centre.
- No per-frame rendering and no motion.

## Responsive Rules and Density

- **Below 1200px viewport height** (1080p/1200p displays): display titles step from 40px to 30px;
  brand row shrinks from 56px to 46px; top-bar actions shrink from 38px to 32px; menu items tighten
  to 14px.
- **Below 1600px width**: menu item horizontal padding tightens.
- **Below 1280px width**: `--exo-shell-max` becomes `calc(100vw - 24px)`; top-bar search, clock,
  and version string hide; split list-and-reader stacks with the detail pane above the list.
- **Below 1100px width**: record page head and two-column record grid stack vertically.
- **Below 768px width**: `.exo-wrap` horizontal padding drops to 16px; brand row actions wrap onto
  a second line; attached menu panels become single column; dot-field arcs are omitted.
- **Below 640px width**: dashboard grids (`data-board-grid`) stack cards vertically in placement
  order; queue card secondary badges hide.

## Motion Budget

| Token | Value |
| --- | --- |
| `--dur-fast` | `120ms` |
| `--dur-base` | `180ms` |
| `--dur-enter` | `220ms` |
| `--dur-exit` | `140ms` |
| `--ease-decisive` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` |

Only four infinite CSS animations are permitted across the entire design system:

1. `exo-step` - loading state three stepping pixels
2. `exo-march` - live world-map flow arc
3. `exo-emblem-wind` - emblem tail crest shimmer
4. `exo-emblem-blink` - emblem beacon blink

All transitions and animations collapse under `prefers-reduced-motion: reduce`.

## Document Paper

Long-form printable documents and exports use `.doc-paper` (`css/paper.css`). The nine `--doc-*`
tokens remain fixed in light paper mode regardless of the active UI theme so authors proofread the
exact values emitted by PDF and DOCX exporters.

## Entry Surfaces, Loading, and Transitions

`css/surfaces.css` (and `src/react/Screens.tsx`) defines full-bleed entry and handoff surfaces:

- **Lime-ground hero (`.exo-hero-lime`, `ExoLimeHero`).** Uses `--exo-lime` (`#cdf044`) as the page
  ground with an optional static 10px dot grid (`data-texture="dots"`). All semantic ink, rule,
  selection, focus-ring, and emblem tokens re-ink to `#131316`; primary and accent buttons invert
  to `#131316` fill with `#cdf044` text, and ghost buttons use translucent dark borders and fills.
  Reserve this surface for landing pages, entry heroes, and sign-in/handoff bands rather than
  recurring operational panels.
- **Loading screens (`.exo-loading-screen`, `ExoLoadingScreen`).** Supports `dark`, `lime`, and
  `light` tones in full-viewport or contained (`data-contained="true"`) mode. Combines a centered
  brand mark, the canonical stepping-pixel loader (`exo-step`), an optional determinate 4px progress
  bar, a mono-caps phase readout, and bottom edge metadata.
- **Transition curtains (`.exo-transition-curtain`, `ExoTransitionCurtain`).** One-shot `clip-path`
  wipes (`exo-curtain-in` / `exo-curtain-out`) in `dark` or `lime` tone for sign-in, workspace
  switching, and route handoffs. Because these are one-shot animations (never `infinite`), they stay
  within the four-loop motion budget and collapse cleanly under `prefers-reduced-motion: reduce`.
