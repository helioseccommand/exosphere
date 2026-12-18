# Brand Assets and Mark

Brand names, emblems, and wordmarks are reserved under [TRADEMARKS.md](../TRADEMARKS.md).

## The Pixel Emblem

The Heliosphere emblem is drawn on a single 8-unit pixel grid centred at `(132, 128)` on a 256x256
stage:

- Three windward arcs: inner arc at radius 6 cells (3px squares, sky ink), solid heliopause at
  radius 9 cells (6px squares, primary ink), dashed termination shock at radius 12 cells (6px
  squares, 3 on / 1 off, accent ink).
- Core sun: 7x7 bitmap (8px squares, accent ink).
- Nine rays: lit 1.6px dots along the emblem's ray angles.
- Dither tail: widening columns stepping down in size and opacity to the beacon at `(13, 0)`.
- Corner brackets and 35%-opacity background dot grid.

On dark grounds, the accent is `--exo-lime` (`#cdf044`) and sky is `#9dc4ff`. On light grounds, the
accent switches to primary ink (`#131316`) and sky deepens to `#45607f` because lime does not meet
contrast on light surfaces.

## Wordmark Lockup

The 680x200 wordmark pairs the scaled emblem with:

- `command` set in **Pixelify Sans 600** (outlined to an SVG path)
- a 12px accent square bullet
- `Heliosphere Security` set in **Instrument Sans 500** (outlined to an SVG path)

## Favicon

Because the full emblem loses legibility below 48px, `assets/icons/favicon-exosphere.svg` renders
only the 7x7 sun bitmap in `#131316` on an 11x11 `#cdf044` lime plate.

## Files and Regeneration

Never edit the generated SVGs or `src/core/emblemGeometry.ts` by hand. Edit
`scripts/gen-exosphere-mark.py` and run:

```sh
python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools==4.55.3 brotli==1.1.0
/tmp/fonts/bin/python scripts/gen-exosphere-mark.py
```

Outputs:

- `assets/icons/icon-exosphere.svg`
- `assets/icons/icon-exosphere-transparent.svg`
- `assets/icons/icon-exosphere-light.svg`
- `assets/icons/favicon-exosphere.svg`
- `assets/wordmarks/wordmark-exosphere.svg`
- `assets/wordmarks/wordmark-exosphere-transparent.svg`
- `assets/wordmarks/wordmark-exosphere-light.svg`
- `src/core/emblemGeometry.ts`
