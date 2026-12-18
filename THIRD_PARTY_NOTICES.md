# Third-Party Notices

This repository contains zero runtime JavaScript dependencies. The following third-party font
families are self-hosted in `fonts/woff2/` so applications operate offline and without disclosing
page views to third-party font hosts.

## Self-Hosted Fonts

| Family | Files | License | Copyright / Upstream |
| --- | --- | --- | --- |
| Instrument Sans | `instrument-sans-var-*.woff2` | SIL Open Font License 1.1 (`OFL-1.1`) | The Instrument Sans Project Authors (via Fontsource) |
| Pixelify Sans | `pixelify-sans-var-normal-latin.woff2` | SIL Open Font License 1.1 (`OFL-1.1`) | The Pixelify Sans Project Authors (via `@fontsource-variable/pixelify-sans`) |
| IBM Plex Mono | `ibm-plex-mono-*.woff2` | SIL Open Font License 1.1 (`OFL-1.1`) | Copyright © 2017 IBM Corp. |
| IBM Plex Sans | `ibm-plex-sans-*.woff2` | SIL Open Font License 1.1 (`OFL-1.1`) | Copyright © 2017 IBM Corp. |
| IBM Plex Serif | `ibm-plex-serif-*.woff2` | SIL Open Font License 1.1 (`OFL-1.1`) | Copyright © 2017 IBM Corp. |

The `OFL-1.1` font files are bundled under their own license terms, independent of the repository's
`GPL-3.0-only` code license.

## Geographic Data

- **Natural Earth 1:110m Cultural Vectors** (`src/core/naturalEarth.ts`): Public Domain
  (`naturalearthdata.com`), pre-projected to Natural Earth 1 so maps require no runtime network calls.

## Optional Build / Tooling References

- `scripts/gen-exosphere-mark.py` uses `fonttools` (MIT) and `brotli` (MIT) when regenerating SVG
  wordmark outlines from the bundled fonts.
- `src/react/` targets React 19+ (`MIT`) as a peer dependency. React is not bundled in this
  repository.
