# Dashboard Contract

## Never Fabricate a Dashboard

Do not create a dashboard, add a card or widget, invent a metric, restyle a board, or reorganize a
layout unless the user explicitly asked for it. Every figure shown on a dashboard must come from a
real, existing data source. A missing or unauthorized reading prints an em dash (`—`), never a zero.

## Single Kit

There is one dashboard grid engine (`data-board-grid`), one board card frame (`data-board-card`),
one stat tile (`data-kit="metric-tile"`), one chart frame (`data-viz-frame`), and one empty/loading
vocabulary (`data-kit="empty-state"`, `data-kit="loading"`). Do not build a second engine or tile
form.

## Exosphere Board Rules

- Boards sit inside the standard `--exo-shell-max` page column on the transparent `--exo-ground`
  and its dot field.
- Below 640px wide, `data-board-grid` stacks cards vertically in placement order at their natural
  heights without mutating the operator's saved layout.
- `data-board-card` accepts optional `data-tone` to identify a card's subject (never its state).
- Charts and tiles inherit the `css/viz.css` and `css/elements.css` rules without altering their
  data encodings.

## Recorded Exception: The Brief View

In Heliosphere Security Command, the Exosphere **Brief** dashboard is a recorded exception allowing
a greeting headline, subject-toned summary cards, and the attack-origins map card inside the shared
`DashboardGrid` (7 movable/resizable cards persisted per user). Its limits remain narrow:

- No invented metrics (reuses existing overview and alert payloads).
- No second map component (reuses the single dot-matrix `WorldMap`).
- No custom tile or chart form (uses `MetricTile`, `Sparkline`, `SeverityGlyph`).
