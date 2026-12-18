# Agent Guidelines: Exosphere Design System

This repository is the canonical, authoritative source of truth for the Exosphere UI design system.

## Authoritative Files

- [spec/EXOSPHERE.md](spec/EXOSPHERE.md) - principles, tokens, typography, shell, layout, motion
- [spec/ELEMENTS.md](spec/ELEMENTS.md) - `data-kit` hooks and component contracts
- [spec/VISUALISATIONS.md](spec/VISUALISATIONS.md) - `data-viz` contract and CVD-gated series palettes
- [spec/DASHBOARDS.md](spec/DASHBOARDS.md) - dashboard contract (never fabricate a dashboard)
- [spec/BRAND.md](spec/BRAND.md) - pixel emblem, wordmark, and favicon rules
- [tokens/tokens.json](tokens/tokens.json) - single source of truth for all design tokens

## Rules for Changes

1. **Edit `tokens/tokens.json`, never `tokens/tokens.css` directly.** Regenerate with
   `node scripts/gen-tokens-css.mjs`.
2. **Never break the zero-radius lock.** Do not introduce non-zero `border-radius`, glassmorphism,
   or decorative gradients (the attached warm menu panel gradient is the sole exception).
3. **Never add accented borders to cards, heros, or containers.**
4. **Never add target indicators outside of security native telemetry containers and objects.**
5. **Avoid using pills or tags unnessecarily**; use them sparingly and use appropriate color schemas (e.g. severity)
3. **Never alter CVD-gated colours** (signal, severity, outcome, sequential, SPECTRUM, PRISM, FLARE)
   or the nine export paper tokens without re-verifying CIEDE2000 separation and updating downstream
   exporters together.
4. **Never add remote font URLs or runtime dependencies.** All fonts live in `fonts/woff2/`.
5. **Preserve WCAG AA contrast.** Every new text or signal ink must hold 4.5:1 on all four surfaces
   in both dark and light themes; every tone block's ink must hold 4.5:1 on its block.
6. **Keep lime reserved.** `--exo-lime` is the single accent (brand, accent button, active toggle
   thumb, live readout, bulk bar, empty-state mark, toast action).
7. **Keep the CSS modular and product-agnostic.** Do not add product-specific page layouts (such as
   specific connector screens or application-only modules) to this repository.
8. **Never edit generated brand assets by hand.** Edit `scripts/gen-exosphere-mark.py` and run it.
9. **Never fabricate a dashboard.** Do not add dashboard cards, widgets, or metrics on your own
   initiative; see [spec/DASHBOARDS.md](spec/DASHBOARDS.md).
10. **Run `./check.sh` before finishing any change.** All checks must pass.
