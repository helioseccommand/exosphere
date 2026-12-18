/** Pure chart colour and scale helpers backed by canonical CSS custom properties. */

/** Returns the categorical series CSS variable for `index` given `total` series.
 *  Uses SPECTRUM-6 (--viz6-*) for <= 6 series when maximum pairwise separation helps. */
export function seriesColor(index: number, total = 8): string {
  if (total <= 6) {
    const slot = ((index % 6) + 6) % 6;
    return `var(--viz6-${slot + 1})`;
  }
  const slot = ((index % 8) + 8) % 8;
  return `var(--viz-${slot + 1})`;
}

/** Maps a normalized ratio in [0, 1] onto the four-step sequential steel ramp. */
export function seqColor(ratio: number): string {
  if (ratio <= 0.1) return "var(--seq-1)";
  if (ratio <= 0.4) return "var(--seq-2)";
  if (ratio <= 0.72) return "var(--seq-3)";
  return "var(--seq-4)";
}

/** Rounds a positive value up to a clean 1 / 2 / 5 axis ceiling. */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const exp = Math.floor(Math.log10(value));
  const base = 10 ** exp;
  const frac = value / base;
  if (frac <= 1) return base;
  if (frac <= 2) return 2 * base;
  if (frac <= 5) return 5 * base;
  return 10 * base;
}

/** Middle-elides a long command line so the executable and tail both remain readable. */
export function elideMiddle(text: string, max = 72): string {
  if (text.length <= max) return text;
  const keep = Math.max(8, Math.floor((max - 1) / 2));
  return `${text.slice(0, keep)}\u2026${text.slice(text.length - keep)}`;
}
