# Visualisations and Glyphs

Every chart, map, graph, replay widget, lineage view, and telemetry surface declares
`data-viz="<kind>"` on its root and `data-viz-role="<role>"` on its marks. `css/viz.css` styles
the drawing without altering semantic colour encodings.

## Visualisation Drawing Rules

- **Charts:** Dashed grid (`2 4`) in `--exo-rule`; category labels, titles, subtitles, and legends
  in Instrument Sans; ticks, values, and end labels in IBM Plex Mono; legend swatches are 10px
  squares; bars rise and lines draw on once when first painted; sparkline area wash at 14% opacity;
  heatmaps and mosaic tiles sit apart with 2px panel-coloured strokes.
- **Maps (`world-map`):** Land renders as a dot matrix of square pixels on the bare panel.
  Coastlines, graticules, hatches, and political boundaries are hidden. Flow arcs are dashed
  (`3 3`); only the live arc (`data-live="true"`) marches (`exo-march`).
- **Security graphs (`attack-chain`, `attack-path-map`, `ad-graph`, `process-tree`):** Candidate
  nodes are diagonally hatched; ignited/lit nodes are solid blocks in `--sev-critical-ink` with
  cut-out glyphs; the current node carries an outer ring; graph canvases sit on a 24px dotted grid;
  process-tree edges end square.
- **Replay kit (`phase-gantt`, `volume-bars`, `blast-radius`, `action-stream`, `replay-transport`):**
  Running phases and passed volumes are solid ink; past phases are outlined; future volumes are
  hatched; playhead is a 2px ink rule; action-stream rows divide on dashed rules with the current
  row inverted to solid ink.
- **Lineage (`case-graph`, `worktree-board`):** Square commits (hollow when in flight); branch
  colours appear as 10px square swatches, never left-edge accent rails.
- **Wall telemetry (`wall-console`, `wire`, `needs-person`):** Console is one card divided by
  dashed rules; wire rows divide on dashed rules; attention items render as raised cards.

## CVD-Gated Palettes

All categorical, sequential, signal, and severity hues are verified pairwise with CIEDE2000 across
normal vision, protanopia, and deuteranopia (Machado, Oliveira & Fernandes 2009, severity 1.0,
linear sRGB). Never substitute unvalidated colours.

| Set | Minimum CIEDE2000 Floor | Selector |
| --- | --- | --- |
| Signal (`red`, `amber`, `nominal`, `ink-primary`, `data-gray`) | `11.5` | default |
| Severity (`critical`, `high`, `medium`, `low`, `data-gray`) | `8.3` | default |
| SPECTRUM-8 (`--viz-1..8`) | `10.9` | default |
| SPECTRUM-6 (`--viz6-1..6`) | `15.8` | default |
| PRISM-8 / PRISM-6 | `9.6` / `11.2` | `data-viz-palette="prism"` |
| FLARE-8 / FLARE-6 | `9.5` / `9.5` | `data-viz-palette="flare"` |

Assign categorical series tokens in order from 1 upward. For datasets of 6 or fewer series, use
`--viz6-*` when maximum pairwise separation is needed. Use `--seq-1..4` exclusively for sequential
magnitude ramps (heatmaps, calendars, choropleths).

## Pixel Icons and Domain Glyphs

- **UI pixel glyphs (`src/icons/pixelGlyphs.ts`):** 273 bitmap glyphs on an 8x8 grid (including 56
  hand-drawn glyphs listed in `HAND_DRAWN`). Render at whole-pixel scale (`pixelScale` / `pixelBox`)
  with `shape-rendering="crispEdges"`. Requests between 10px and 15px snap to 16px so every pixel
  remains square.
- **Shell glyphs (`src/icons/shellGlyphs.ts`):** 16 compact marks for navigation chevrons, arrows,
  theme switches, and card chrome.
- **Domain glyphs (`src/icons/domainGlyphs.ts`):** 26 two-ink 8x8 infrastructure and security
  glyphs (`"1"` = `currentColor`, `"2"` = `--ink-quiet`) paired with 6 corner state badges
  (`nominal`, `monitored`, `degraded`, `compromised`, `isolated`, `offline`) drawn in a cleared 4x4
  corner.
