# Elements and Patterns

Every core UI primitive declares a `data-kit="<name>"` attribute styled by `css/elements.css`.
Layout patterns use `.exo-*` classes styled by `css/patterns.css`.

## Core Elements (`data-kit`)

| Hook | Attributes | Visual Contract |
| --- | --- | --- |
| `page-header` | - | Open on the ground; display `h1` (40px / 30px compact), mono-caps outline module tag, description, mono metadata, right-aligned actions. |
| `panel` | `data-tone`, `data-padding`, `data-fill` | Borderless tonal-step card (`--exo-card` inside `main[data-app-stage]`). Optional `data-tone` turns it into a re-inked colour block. |
| `panel-label` | - | Sentence-case title in Instrument Sans, 17px weight 600. No leading square bullet. |
| `card` | - | Flat tonal-step container with `14px 16px` padding. |
| `button` | `data-variant`, `data-size` | Sentence case, Instrument Sans 600, lifts `2px` on hover. Variants: `primary` (solid ink), `accent` (lime), `ghost` / `outline` / `secondary` (bordered), `danger` (signal red outline; solid red only inside `dialog-foot`). |
| `chip` | `data-severity`, `data-outcome`, `data-tone`, `data-plain`, `data-size` | Sentence case. Plain chips use raised fill with strong hairline. Outcome/tone chips are outlined in their ink (`pending` is dashed). Severity chips (`critical`, `high`, `medium`, `low`) are solid blocks in the severity ink, lettered in the card surface. |
| `severity-glyph` | `data-severity` | 20px solid square displaying `C`, `H`, `M`, `L`, or `I`. |
| `metric-tile` | `data-tone` (`live`, `warn`, `bad`) | Square tile with mono-caps label and bold Instrument Sans figure (44px when `data-size="hero"`). State tones apply a 14% tinted fill with figure in state ink. |
| `tabs` | - | Sentence-case buttons separated by 2px. Active tab sits on `--exo-lift`. |
| `segmented` | - | Bordered radio group on `--surface-input`. Active option is a solid `--ink-primary` block. |
| `toggle` | `aria-checked` | Square 36x20 switch track. Checked state fills `--ink-primary` with a `--exo-lime` thumb. |
| `field`, `input`, `textarea`, `select`, `field-error` | `aria-invalid` | Sentence-case label, recessed `--surface-input` well with 1px hairline, amber ink error message. |
| `checkbox` | - | 16px square box; checked state fills `--ink-primary` with a pixel checkmark. |
| `table` | `data-queue` | Transparent background inheriting card surface; mono-caps column heads. With `data-queue`, each `tr[data-severity]` renders as a separated card row with solid severity and `[data-queue-age]` blocks. |
| `code-block` | - | Recessed `--surface-input` block in IBM Plex Mono with horizontal scroll. |
| `empty-state` | - | Dashed `--exo-rule` outline well, 48px solid lime icon tile, display title, description, optional action. |
| `loading` | - | Three 6px stepping pixels (`exo-step`) followed by mono status text. |
| `timeline` | - | 10px square marks on a 1px dashed vertical stem, display-face entry titles. |
| `tooltip` | - | Solid `--exo-block` surface with `--exo-block-ink` text and `--shadow-raised`. |
| `toast` | `data-kind` (`destructive`, `agent`) | Solid `--exo-block` plate with sentence-case `[data-toast-state]` word block (lime default, red destructive, amber agent) and lime `[data-kit="toast-action"]`. |
| `popover`, `select-menu`, `date-panel` | - | Attached warm menu panel (`--exo-menu` to `--exo-menu-2`) dropping into place (`exo-drop`). Active options invert to `--exo-menu-ink`. |
| `scrim` | `data-tier` (`modal`, `panel`) | Fixed backdrop using `--scrim-modal` or `--scrim-panel`. |
| `dialog`, `drawer`, `stage-dialog` | `data-size`, `data-tone` (`destructive`, `caution`) | Strong-hairline frame rising 10px on entry. Dashed `--exo-rule` separators on head and foot. Toned dialog heads fill red or amber and invert their icon block. |
| `slide-over` | - | Full-height right-edge sheet cut from the page by a dashed left rule, sliding in 28px. |

## Reusable Patterns (`.exo-*`)

- **Module Frame** (`.exo-mast`, `.exo-readouts`, `.exo-sections`, `.exo-views`): Names a module
  once in a masthead with attached readout blocks (lime for `live`), a flat section link bar, and a
  solid-block view switcher.
- **Split List and Reader** (`.exo-split`, `.exo-cards`, `.exo-card`, `.exo-detail`, `.exo-facts`):
  5:7 grid placing selectable record cards beside a sticky detail pane (stacks detail-first below
  1280px). Each card carries a 36px status-tone mark (`live`, `ok`, `bad`, `warn`, `idle`), display
  title, mono meta, and word badge.
- **Record Frame** (`.exo-record`, `.exo-record-head`, `.exo-record-grid`, `.exo-box`): Single-item
  page with a 64px tone mark, breadcrumb trail, title, tags, actions, optional view switch, and an
  8:4 main-and-facts grid.
- **Work Queues** (`.exo-queue-item`, `.exo-queue-card`, `.exo-bulk`, `.exo-livebar`,
  `.exo-hidden-toggle`): Queue cards with solid severity code block (`CRIT`/`HIGH`/`MED`/`LOW`/
  `INFO`), solid age block, optional lime `New` arrival tag, checkbox selection, lime bulk-action
  bar, and live/paused stream bar.
- **Supermenu and Account Panel** (`.exo-top`, `.exo-menu-row`, `.exo-panel`, `.exo-panel-all`,
  `.exo-me`, `.exo-account-panel`, `ExoTopMenu`, `ExoAccountMenu`): Brand row over a single
  navigation row whose open tab joins seamlessly into the attached warm gradient panel. Up to four
  entries render large in the primary column with an arrow nudge on hover; remaining entries list in
  a second column (`1.35fr 1fr`). Moving a mouse across tabs while a panel is open switches panels
  without re-clicking; `compact` mode folds the bar into a single `Menu` trigger displaying all
  groups in `.exo-panel-all`. Status pips always include screen-reader text. The account initials
  block opens `.exo-account-panel` with inline `.exo-switch` toggles and an optional unread lime pip.
- **Atmosphere** (`AmbientTelemetry`, `Constellation`, `ConstellationEmpty`): `AmbientTelemetry`
  measures its plate with `ResizeObserver` so the SVG viewBox stays 1:1 with CSS pixels, drawing a
  solid hairline track and dashed nominal overlay between fractional nodes, concentric terminus
  ring, top-left mono caption, bottom-left footnote, and `AWAITING TELEMETRY` empty state.
  `Constellation` renders the 72x44 orbital empty-state glyph with square document geometry;
  `ConstellationEmpty` pairs it with a quiet caption.
- **Entry, Loading, and Transition Screens** (`ExoLimeHero`, `ExoLoadingScreen`,
  `ExoTransitionCurtain`): Full-bleed lime-ground hero surface with inverted `#131316` controls,
  dark/lime/light loading screens reusing the stepping-pixel loader, and one-shot `clip-path`
  curtain transitions.
