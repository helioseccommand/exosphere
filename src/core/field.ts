/** Dot-field ground geometry and canvas painter.
 *  Draws the emblem's 8px dot grid with three large arcs positioned right of the page column. */

export const FIELD_PITCH = 8;
export const FIELD_CELL = 1.6;
export const FIELD_PEAK = { dark: 0.3, light: 0.34 } as const;

export type FieldSize = { width: number; height: number };
export type FieldDot = { alpha: number; size: number };

const PLAIN: FieldDot = { alpha: 0.24, size: FIELD_CELL };
const ARCS_FROM = 768;
const BUCKETS = 24;

export function fieldCentre({ width, height }: FieldSize) {
  return {
    x: width * 0.84,
    y: Math.min(height * 0.4, 380),
    radius: Math.min(width * 0.2, 330),
  };
}

export function fieldDot(x: number, y: number, size: FieldSize): FieldDot {
  if (size.width < ARCS_FROM) return PLAIN;
  const centre = fieldCentre(size);
  const dx = x - centre.x;
  const dy = y - centre.y;
  if (dx > 6) return PLAIN;
  const r = Math.hypot(dx, dy);
  const R = centre.radius;
  const on = (ring: number, width: number) => Math.abs(r - R * ring) < FIELD_PITCH * width;
  if (on(1, 0.6)) return { alpha: 0.6, size: 1.4 };
  if (on(1.5, 1.1)) return { alpha: 0.9, size: 2.6 };
  if (on(2.05, 1.1)) {
    const step = Math.floor((Math.atan2(dy, dx) * R * 2.05) / FIELD_PITCH);
    return ((step % 4) + 4) % 4 === 3 ? PLAIN : { alpha: 0.8, size: 2.6 };
  }
  if (r < FIELD_PITCH * 1.6) return { alpha: 1, size: 3.2 };
  if (Math.abs(dy) < 6 && r < R * 0.85 && Math.floor(r / FIELD_PITCH) % 2 === 0) return { alpha: 0.55, size: 1.6 };
  return PLAIN;
}

export type FieldPainter = {
  fillStyle: string | CanvasGradient | CanvasPattern;
  globalAlpha: number;
  beginPath(): void;
  rect(x: number, y: number, w: number, h: number): void;
  fill(): void;
};

/** Paints the field batched by opacity bucket so a viewport takes at most 24 fills. */
export function drawField(ctx: FieldPainter, size: FieldSize, ink: string, peak: number): void {
  const buckets: number[][] = Array.from({ length: BUCKETS + 1 }, () => []);
  for (let y = FIELD_PITCH / 2; y < size.height; y += FIELD_PITCH) {
    for (let x = FIELD_PITCH / 2; x < size.width; x += FIELD_PITCH) {
      const dot = fieldDot(x, y, size);
      const bucket = buckets[Math.round(Math.min(1, dot.alpha) * BUCKETS)];
      bucket?.push(x - dot.size / 2, y - dot.size / 2, dot.size);
    }
  }
  ctx.fillStyle = ink;
  buckets.forEach((cells, level) => {
    if (level === 0 || cells.length === 0) return;
    ctx.globalAlpha = (level / BUCKETS) * peak;
    ctx.beginPath();
    for (let i = 0; i < cells.length; i += 3) {
      ctx.rect(cells[i]!, cells[i + 1]!, cells[i + 2]!, cells[i + 2]!);
    }
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

/** Mounts the dot field onto <html> as --exo-field and --exo-field-size. Returns a cleanup fn. */
export function mountField(root: HTMLElement = document.documentElement): () => void {
  const FIELD = "--exo-field";
  const FIELD_SIZE = "--exo-field-size";
  const RESIZE_SETTLE_MS = 150;
  let url: string | null = null;
  let live = true;
  let settle: ReturnType<typeof setTimeout> | undefined;

  const paint = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const density = Math.min(2, window.devicePixelRatio || 1);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const light = root.dataset.theme === "light";
    const ink = getComputedStyle(root).getPropertyValue("--ink-primary").trim() || (light ? "#131316" : "#f1f0ec");
    ctx.setTransform(density, 0, 0, density, 0, 0);
    drawField(ctx, { width, height }, ink, light ? FIELD_PEAK.light : FIELD_PEAK.dark);
    canvas.toBlob((blob) => {
      if (!live || !blob) return;
      const next = URL.createObjectURL(blob);
      root.style.setProperty(FIELD, `url("${next}")`);
      root.style.setProperty(FIELD_SIZE, `${width}px ${height}px`);
      if (url) URL.revokeObjectURL(url);
      url = next;
    }, "image/png");
  };

  const onResize = () => {
    clearTimeout(settle);
    settle = setTimeout(paint, RESIZE_SETTLE_MS);
  };
  const observer = new MutationObserver(paint);
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("resize", onResize);
  paint();

  return () => {
    live = false;
    clearTimeout(settle);
    observer.disconnect();
    window.removeEventListener("resize", onResize);
    root.style.removeProperty(FIELD);
    root.style.removeProperty(FIELD_SIZE);
    if (url) URL.revokeObjectURL(url);
  };
}
