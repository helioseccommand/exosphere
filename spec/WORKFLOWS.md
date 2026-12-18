# Workflow Maps

Workflow maps (`data-viz="workflow-canvas"`) display directed automation graphs over a two-tier
square grid (`12px` `--grid-minor`, `96px` `--grid-major`) on `--field-ground`.

## Geometry and Ports

- Node shell: `240px` wide (`NODE_WIDTH`), minimum `72px` tall (`NODE_HEIGHT`), `0px` radius.
- Ports: `12px` square handles on `--surface-void` with a `1px` `--hair-4` border.
  - Input port: centred on the left edge at `y = 29px` (`PORT_Y`). Trigger nodes omit the input port.
  - Output port: centred on the right edge at `y = 29px`. Condition nodes carry two output ports
    (`true` at `y = 20px`, `false` at `y = 48px`).
- Wire edges: cubic bezier curves connecting source output to target input.
  - Resting: `1.25px`, `--edge-stroke`.
  - Travelled: `1.6px`, `--ink-secondary`.
  - Adjacent to selected node: `1.6px`, `--signal-nominal`.
  - Condition branches carry a centred `44x20px` square plate labelling `true` or `false`.

## Node Kinds and Shelves

Eleven canonical node kinds are organized into four shelves. Each shelf takes one SPECTRUM hue for
categorical identity on its 30x30 two-letter code chip.

| Shelf | Hue Token | Node Kinds (Code) |
| --- | --- | --- |
| **Start** | `--viz-5` | `trigger` (`TR`) |
| **Think** | `--viz-1` | `agent` (`AG`), `review` (`RV`), `approval` (`AP`) |
| **Act** | `--viz-6` | `tool` (`TL`), `python` (`PY`), `action` (`AC`), `sub_workflow` (`SW`) |
| **Shape** | `--viz-2` | `condition` (`IF`), `transform` (`TX`), `loop` (`LP`) |

## Execution Status Borders

- `idle` / `skipped`: `--hairline-strong`
- `succeeded`: `--ink-primary`
- `running`: `--signal-nominal`
- `waiting`: `--signal-amber`
- `failed`: `--signal-red`

Selecting a node highlights its border in `--signal-nominal` and expands its key/value detail rows
beneath a dashed `--exo-rule` separator.
