# Exosphere Design System

Canonical UI design system for Heliosphere Security platforms. Extracted and refined from
`heliosphere_command` into a standalone, framework-agnostic repository with zero runtime
dependencies.

Dark is the default theme (`:root`). Light is selected with `data-theme="light"`. Every rule also
supports scoped `[data-design="exosphere"]` subtrees so legacy hosts can adopt Exosphere without
global collisions.

![Canonical design system screenshot](assets/showcase-screenshot.png)

## Quick Start

### Static HTML / CSS (no bundler)

```html
<link rel="stylesheet" href="fonts/fonts.css" />
<link rel="stylesheet" href="tokens/tokens.css" />
<link rel="stylesheet" href="css/exosphere.css" />
```

See [templates/static-page.html](templates/static-page.html) for a complete starter page with the
pre-paint theme script and optional dot-field background.

### Individual CSS layers

Import `css/exosphere.css` for the full system, or pick only the layers you need (after
`fonts/fonts.css` and `tokens/tokens.css`):

1. `css/reset.css` - ground, typography defaults, tabular numerals, zero-radius lock, focus ring, reduced motion
2. `css/elements.css` - core kit elements keyed on `data-kit` attributes
3. `css/shell.css` - top bar, brand row, wordmark, top navigation menu, attached warm panel, page column, footer
4. `css/patterns.css` - module masthead/readouts, split list-and-reader, record frame, work queues, tonal steps
5. `css/viz.css` - charts, sparklines, gauges, maps, security graphs, replay, lineage, and wall telemetry keyed on `data-viz`
6. `css/graphs.css` - workflow maps, attack path maps, process trees, reticle frame, replay/lineage layouts, dashboard grid, and surface helpers
7. `css/emblem.css` - animated pixel emblem assembly and signed-out status hooks
8. `css/surfaces.css` - lime-ground hero and entry surfaces, loading screens, and one-shot transition curtains
9. `css/paper.css` - scoped `.doc-paper` palette for print/export documents

### TypeScript and React 19 primitives

```ts
import { applyTheme, drawField, PIXEL_GLYPHS, Button, Panel, Chip } from "@heliosphere/exosphere";
```

Subpath exports are defined in [package.json](package.json): `./core`, `./icons`, `./react`,
`./css`, `./tokens`, `./tokens.json`, `./fonts`, and `./assets/*`. React is an optional peer
dependency; the `core` and `icons` modules run in any browser or Node environment.

## Preview the Interactive Showcase

Serve the repository root and open `/showcase/`:

```sh
python3 -m http.server 8080
```

## Repository Layout

| Path | Contents |
| --- | --- |
| `spec/` | Canonical specification (`EXOSPHERE.md`, `GATES.md`, `ELEMENTS.md`, `VISUALISATIONS.md`, `WORKFLOWS.md`, `DASHBOARDS.md`, `BRAND.md`) |
| `tokens/` | `tokens.json` (single source of truth) and generated `tokens.css` |
| `fonts/` | Self-hosted `OFL-1.1` WOFF2 fonts (Instrument Sans, Pixelify Sans, IBM Plex) and `fonts.css` |
| `css/` | Modular, standalone CSS layers with zero Tailwind or external dependency |
| `assets/` | Brand mark SVGs, wordmark lockups, and favicon |
| `src/core/` | Theme helpers, dot-field painter, Natural Earth 1:110m map geometry, workflow metadata, chart scale helpers, canonical maps, emblem geometry |
| `src/icons/` | 273 8x8 UI pixel glyphs, 16 shell glyphs, 26 domain glyphs, and 6 state badges |
| `src/react/` | Standalone React 19 UI primitives, supermenu and account panel, lime-ground hero/loading/transition screens, pattern frames, chart/distribution/flow kit, workflow & security graphs, 4-mode world map, replay & lineage kits, diagram scaffolds |
| `scripts/` | Token CSS generator, conformance gate, and SVG brand mark generator |
| `templates/` | Copy-paste starter templates |
| `showcase/` | Zero-bundler interactive reference catalogue |

## Core Invariants

Enforced automatically by `./check.sh` and [scripts/check-conformance.mjs](scripts/check-conformance.mjs):

- **Square geometry.** `--radius` is `0px`. No non-zero `border-radius` anywhere in the CSS.
- **Tonal steps, not lines.** Depth moves from `--exo-well` to `--exo-ground` to `--exo-card` to `--exo-lift`. Cards drop outer borders and lift on hover; fields, tables, and canvases keep borders.
- **One accent.** Lime (`--exo-lime`, `#cdf044`) marks the brand, the accent button, an active toggle thumb, a live readout, the bulk bar, the empty-state tile, and toast actions, and serves as an inverted-ink (`#131316`) full-bleed ground on top-level entry pages and handoff screens.
- **Colour names subject; signals name state.** Panel tones (`amber`, `plum`, `moss`, `sky`, `sand`, `red`, `block`) identify subject matter. Signal, severity, outcome, sequential, and series colours are CVD-gated and must not be altered.
- **Words in display, data in mono.** Instrument Sans (sentence case) for headings, controls, tabs, chips, and labels. IBM Plex Mono (tabular numerals) for identifiers, timestamps, table column heads, and readouts. Pixelify Sans for the wordmark only.
- **Offline and air-gap safe.** Zero remote font imports (`fonts.googleapis.com` / `fonts.gstatic.com` forbidden).
- **Accessible contrast and CVD separation.** WCAG AA (4.5:1) verified for every text/signal ink on every surface and every tone block in both themes. CIEDE2000 separation verified under normal, protanopia, and deuteranopia vision across signal, severity, SPECTRUM, PRISM, and FLARE sets.
- **Bounded motion.** Only four infinite loops are permitted across the entire system (live map arc, stepping loader, emblem wind crest, emblem beacon blink). All motion obeys `prefers-reduced-motion: reduce`.

## Verification

```sh
./check.sh
```

To regenerate `tokens/tokens.css` after editing `tokens/tokens.json`:

```sh
node scripts/gen-tokens-css.mjs
```

To regenerate the SVG brand marks and `src/core/emblemGeometry.ts`:

```sh
python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools==4.55.3 brotli==1.1.0
/tmp/fonts/bin/python scripts/gen-exosphere-mark.py
```
# Screenshots

## Dark Mode
![Dark mode screenshot](assets/showcase-dark.png)
## Light Mode
![Light mode screenshot](assets/showcase_light.png)

## License and Trademarks
Code is licensed under `GPL-3.0-only` ([LICENSE](LICENSE)). Bundled fonts are licensed under
`OFL-1.1` ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)). Brand names, emblems, and wordmarks
are reserved under [TRADEMARKS.md](TRADEMARKS.md).
