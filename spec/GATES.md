# Design Gates (G1 - G10)

Every Exosphere surface is held to ten non-negotiable gates before merge.

| Gate | Name | Rule |
| --- | --- | --- |
| **G1** | Deletion test | Every element must name a real entity, show a real value, or afford a real action. If deleting it loses no information, it does not exist. No ornamental annotations, ambient-data strips, or decorative crosshairs. |
| **G2** | No fake data | Every number, ID, and label in every specimen is a value the platform could produce. No lorem ipsum, random hex dumps, or filler percentages stacked in corners. |
| **G3** | Reticles are semantics | Corner brackets (`ReticleFrame`) mark exactly one thing: the currently selected or tracked entity. Maximum one live reticle per screen. Never panel decoration or list-item chrome. |
| **G4** | Telemetry budget | At most two ambient telemetry clusters per full screen, pinned to corners, showing real values. All other information lives in the layout, not overlaid on it. |
| **G5** | No texture on readable surfaces | No scanlines, noise, glitch, chromatic aberration, or gradient washes on any readable panel. The static dot field lives in the ground (`body::before` and sticky `.exo-top`) only. |
| **G6** | Red is spent, never decorated | Red appears only for critical severity, active threat, destructive confirmation, the emergency-stop family, and downward candlesticks. A screen with no critical state contains zero red. |
| **G7** | Motion is a statement | Nothing loops forever except the four named indicators (`exo-step`, `exo-march`, `exo-emblem-wind`, `exo-emblem-blink`). No blinking text, no hover-only information, no idle animation. |
| **G8** | Uppercase mono is chrome only | Uppercase monospace is allowed at `<= 12px` for labels, badges, column heads, and telemetry. Body copy, headings, and controls are sentence case in Instrument Sans. |
| **G9** | Panels are calm | Flat surfaces separated by tonal steps (`--exo-card` on `--exo-ground`), no glow, no backdrop blur. Overlays are centred with dashed head/foot rules. |
| **G10** | Void is the default | At-rest compositions are mostly open with one focus and quiet corners. Maximum density is reserved for critical-incident states and labelled as such. |

## Pre-Merge Conformance Checklist

1. **Does it survive the deletion test?** Delete the element; if the screen says the same thing, remove it.
2. **Is any state carried by colour alone?** Desaturate a screenshot; tone must reach the eye through shape, word, and ink together.
3. **Is there a second engine, tile, or chart frame?** One `DashboardGrid`, one `MetricTile`, one `ChartFrame`, one `WorldMap`, one node-link renderer per role.
4. **Does a missing reading render as zero?** Absence is an em dash (`—`) with a reason. A measured zero and a failed collection are different facts.
5. **Does anything animate at rest?** Only the four permitted loops may run continuously; everything else animates once on entry or state change and stops.
6. **Does reduced motion provide a drawn variant?** `prefers-reduced-motion: reduce` collapses animations while keeping static indicators truthful.
7. **Does a chart fit its measured container?** Use `ChartFrame` / responsive SVG viewBoxes without clipping or letterboxing.
8. **Does `./check.sh` pass?** All token symmetry, contrast, CVD separation, radius, remote-font, and gitleaks checks must succeed.
