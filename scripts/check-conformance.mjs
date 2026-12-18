#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(resolve(ROOT, rel), "utf8");

const failures = [];
const check = (cond, msg) => {
  if (!cond) failures.push(msg);
};

// ---- Colour math (WCAG 2.x + Machado 2009 CVD + CIEDE2000) ----
const parseHex = (value) => {
  const clean = value.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16));
};
const toLinear = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (c) => {
  const v = Math.max(0, Math.min(1, c));
  return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
};
const luminance = (hex) => {
  const [r, g, b] = parseHex(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const PROTAN = [
  [0.152286, 1.052583, -0.204868],
  [0.114503, 0.786281, 0.099216],
  [-0.003882, -0.048116, 1.051998],
];
const DEUTAN = [
  [0.367322, 0.860646, -0.227968],
  [0.280085, 0.672501, 0.047413],
  [-0.01182, 0.04294, 0.968881],
];
const simulate = (rgb, matrix) => {
  if (!matrix) return rgb;
  const lin = rgb.map(toLinear);
  return matrix.map((row) => fromLinear(row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]));
};
const toLab = (rgb) => {
  const [r, g, b] = rgb.map(toLinear);
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
};
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (((r * 180) / Math.PI) % 360 + 360) % 360;
const ciede2000 = ([L1, a1, b1], [L2, a2, b2]) => {
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cb = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);
  const h1p = deg(Math.atan2(b1, a1p));
  const h2p = deg(Math.atan2(b2, a2p));
  const dLp = L2 - L1;
  const dCp = C2p - C1p;
  let dh = h2p - h1p;
  if (C1p * C2p === 0) dh = 0;
  else if (dh > 180) dh -= 360;
  else if (dh < -180) dh += 360;
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(rad(dh / 2));
  const Lbp = (L1 + L2) / 2;
  const Cbp = (C1p + C2p) / 2;
  let hbp;
  if (C1p * C2p === 0) hbp = h1p + h2p;
  else if (Math.abs(h1p - h2p) <= 180) hbp = (h1p + h2p) / 2;
  else if (h1p + h2p < 360) hbp = (h1p + h2p + 360) / 2;
  else hbp = (h1p + h2p - 360) / 2;
  const T =
    1 - 0.17 * Math.cos(rad(hbp - 30)) + 0.24 * Math.cos(rad(2 * hbp)) + 0.32 * Math.cos(rad(3 * hbp + 6)) - 0.2 * Math.cos(rad(4 * hbp - 63));
  const dTheta = 30 * Math.exp(-(((hbp - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lbp - 50) ** 2) / Math.sqrt(20 + (Lbp - 50) ** 2);
  const Sc = 1 + 0.045 * Cbp;
  const Sh = 1 + 0.015 * Cbp * T;
  const Rt = -Math.sin(rad(2 * dTheta)) * Rc;
  return Math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh));
};
const minSeparation = (inks) => {
  let least = Infinity;
  for (const matrix of [null, PROTAN, DEUTAN]) {
    const labs = inks.map((ink) => toLab(simulate(parseHex(ink), matrix)));
    for (let i = 0; i < labs.length; i++) {
      for (let j = i + 1; j < labs.length; j++) {
        least = Math.min(least, ciede2000(labs[i], labs[j]));
      }
    }
  }
  return least;
};

// ---- 1. Token symmetry, monotonicity, contrast, CVD ----
const tokens = JSON.parse(read("tokens/tokens.json"));
check(tokens.shared.geometry["--radius"] === "0px", "shared.geometry.--radius must be 0px");

const flatten = (theme) => {
  const out = {};
  for (const [k, v] of Object.entries(theme)) {
    if (k === "colorScheme") continue;
    Object.assign(out, v);
  }
  return out;
};

const dark = flatten(tokens.themes.dark);
const light = flatten(tokens.themes.light);

for (const k of Object.keys(dark)) check(k in light, `light theme missing token ${k}`);
for (const k of Object.keys(light)) check(k in dark, `dark theme missing token ${k}`);

const resolveHex = (map, name) => {
  let v = map[name];
  while (typeof v === "string" && v.startsWith("var(")) {
    v = map[v.slice(4, -1).trim()];
  }
  return v;
};

const SURFACES = ["--surface-void", "--surface-input", "--surface-panel", "--surface-raised"];
const TONAL = ["--exo-well", "--exo-ground", "--exo-card", "--exo-lift"];
const INKS = ["--ink-primary", "--ink-secondary", "--ink-quiet"];
const SIGNALS = ["--signal-red-ink", "--signal-amber-ink", "--signal-nominal", "--sev-medium-ink", "--sev-low-ink"];
const TONES = ["amber", "plum", "moss", "sky", "sand", "red", "block"];

for (const [name, map] of [
  ["dark", dark],
  ["light", light],
]) {
  const [sv, si, sp, sr] = SURFACES.map((t) => luminance(resolveHex(map, t)));
  check(sv < si && si < sp && sp <= sr, `${name}: core surfaces are not monotonically ordered`);

  const [tw, tg, tc, tl] = TONAL.map((t) => luminance(resolveHex(map, t)));
  check(tw < tg && tg < tc && tc <= tl, `${name}: tonal steps are not monotonically ordered`);

  for (const surface of SURFACES) {
    const bg = resolveHex(map, surface);
    for (const ink of [...INKS, ...SIGNALS]) {
      const fg = resolveHex(map, ink);
      const ratio = contrast(fg, bg);
      check(ratio >= 4.5, `${name}: ${ink} (${fg}) on ${surface} (${bg}) contrast ${ratio.toFixed(2)} < 4.5`);
    }
  }

  for (const tone of TONES) {
    const bg = resolveHex(map, tone === "block" ? "--exo-block" : `--exo-tone-${tone}`);
    const fg = resolveHex(map, tone === "block" ? "--exo-block-ink" : `--exo-tone-${tone}-ink`);
    const ratio = contrast(fg, bg);
    check(ratio >= 4.5, `${name}: tone ${tone} contrast ${ratio.toFixed(2)} < 4.5`);
  }

  for (const [fgName, bgName] of [
    ["--exo-lime-ink", "--exo-lime"],
    ["--exo-menu-ink", "--exo-menu"],
    ["--exo-menu-quiet", "--exo-menu-2"],
  ]) {
    const ratio = contrast(resolveHex(map, fgName), resolveHex(map, bgName));
    check(ratio >= 4.5, `${name}: ${fgName} on ${bgName} contrast ${ratio.toFixed(2)} < 4.5`);
  }

  // CVD separation
  const signalInks = ["--signal-red", "--signal-amber", "--signal-nominal", "--ink-primary", "--data-gray"].map((t) => resolveHex(map, t));
  const sevInks = ["--machine-sev-critical", "--machine-sev-high", "--machine-sev-medium", "--machine-sev-low", "--data-gray"].map((t) =>
    resolveHex(map, t),
  );
  check(minSeparation(signalInks) >= 11.5, `${name}: signal CVD separation ${minSeparation(signalInks).toFixed(2)} < 11.5`);
  check(minSeparation(sevInks) >= 8.3, `${name}: severity CVD separation ${minSeparation(sevInks).toFixed(2)} < 8.3`);

  for (const [pal, floor8, floor6] of [
    ["spectrum", 10.9, 15.8],
    ["prism", 9.6, 11.2],
    ["flare", 9.5, 9.5],
  ]) {
    const p = tokens.palettes[pal][name];
    const s8 = Array.from({ length: 8 }, (_, i) => p[`--viz-${i + 1}`]);
    const s6 = Array.from({ length: 6 }, (_, i) => p[`--viz6-${i + 1}`]);
    check(minSeparation(s8) >= floor8, `${name}/${pal}-8 CVD separation ${minSeparation(s8).toFixed(2)} < ${floor8}`);
    check(minSeparation(s6) >= floor6, `${name}/${pal}-6 CVD separation ${minSeparation(s6).toFixed(2)} < ${floor6}`);
  }
}

// ---- 2. Zero-radius lock, no remote fonts, font integrity ----
const cssDirs = ["css", "tokens", "fonts", "showcase"];
for (const dir of cssDirs) {
  for (const file of readdirSync(resolve(ROOT, dir)).filter((f) => f.endsWith(".css"))) {
    const rel = `${dir}/${file}`;
    const src = read(rel);
    check(!/border-radius\s*:\s*[1-9]/i.test(src), `${rel}: contains non-zero border-radius`);
    check(!/fonts\.(googleapis|gstatic)\.com/i.test(src), `${rel}: references remote Google Fonts`);
  }
}
for (const rel of ["showcase/index.html", "templates/static-page.html"]) {
  check(!/fonts\.(googleapis|gstatic)\.com/i.test(read(rel)), `${rel}: references remote Google Fonts`);
}

const fontsCss = read("fonts/fonts.css");
for (const m of fontsCss.matchAll(/url\("\.\/woff2\/([^"]+)"\)/g)) {
  check(existsSync(resolve(ROOT, "fonts/woff2", m[1])), `fonts/fonts.css references missing file woff2/${m[1]}`);
}

// ---- 3. Brand SVG assets ----
for (const rel of [
  "assets/icons/icon-exosphere.svg",
  "assets/icons/icon-exosphere-light.svg",
  "assets/icons/icon-exosphere-transparent.svg",
  "assets/icons/favicon-exosphere.svg",
  "assets/wordmarks/wordmark-exosphere.svg",
  "assets/wordmarks/wordmark-exosphere-light.svg",
  "assets/wordmarks/wordmark-exosphere-transparent.svg",
]) {
  check(existsSync(resolve(ROOT, rel)) && read(rel).includes("<svg"), `${rel}: missing or invalid SVG`);
}

// ---- 4. Infinite animation budget & reduced motion ----
const splitTopLevel = (str) => {
  const parts = [];
  let depth = 0;
  let cur = "";
  for (const ch of str) {
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      parts.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
};
const ALLOWED_LOOPS = new Set(["exo-step", "exo-march", "exo-emblem-wind", "exo-emblem-blink"]);
for (const file of readdirSync(resolve(ROOT, "css")).filter((f) => f.endsWith(".css"))) {
  const rel = `css/${file}`;
  const src = read(rel).replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of src.matchAll(/animation(?:-name)?\s*:([^;]+);/g)) {
    const val = m[1];
    if (!/\binfinite\b/.test(val)) continue;
    for (const part of splitTopLevel(val)) {
      if (!/\binfinite\b/.test(part)) continue;
      const name = [...ALLOWED_LOOPS].find((n) => part.includes(n));
      check(Boolean(name), `${rel}: disallowed infinite animation "${part}"`);
    }
  }
}
check(read("css/reset.css").includes("prefers-reduced-motion: reduce"), "css/reset.css missing prefers-reduced-motion: reduce");

// ---- 5. Paper CSS scoping & export parity ----
const paperCss = read("css/paper.css").replace(/\/\*[\s\S]*?\*\//g, "");
for (const m of paperCss.matchAll(/(?:^|\})\s*([^{}@]+?)\s*\{/g)) {
  const sel = m[1].trim();
  if (sel) check(sel.startsWith(".doc-paper"), `css/paper.css selector escapes .doc-paper: ${sel}`);
}
const mapTs = read("src/core/map.ts");
for (const [tok, hex] of Object.entries(tokens.paper)) {
  if (!tok.startsWith("--")) continue;
  check(paperCss.toLowerCase().includes(`${tok}: ${hex.toLowerCase()}`), `css/paper.css missing ${tok}: ${hex}`);
  check(mapTs.toLowerCase().includes(hex.toLowerCase()), `src/core/map.ts EXPORT_PALETTE missing ${hex}`);
}

// ---- 6. Kit hooks in css/elements.css ----
const elementsCss = read("css/elements.css");
const hooksMatch = mapTs.match(/export const KIT_HOOKS = \[([\s\S]*?)\] as const;/);
const hooks = hooksMatch ? [...hooksMatch[1].matchAll(/"([a-z-]+)"/g)].map((m) => m[1]) : [];
check(hooks.length > 30, "KIT_HOOKS list appears incomplete");
for (const hook of hooks) {
  check(elementsCss.includes(`[data-kit="${hook}"]`), `css/elements.css missing rule for data-kit="${hook}"`);
}

// ---- 7. Glyph bitmap integrity ----
function checkGlyphMap(rel, src, allowedChars, minCount) {
  const entries = [...src.matchAll(/(?:"([a-zA-Z0-9_-]+)"|([A-Za-z0-9_]+))\s*:\s*\[([^\]]+)\]/g)]
    .map((m) => [m[1] || m[2], [...m[3].matchAll(/"([^"]+)"/g)].map((r) => r[1])])
    .filter(([, rows]) => rows.length >= 1);
  check(entries.length >= minCount, `${rel}: expected >= ${minCount} glyphs, found ${entries.length}`);
  const re = new RegExp(`^[${allowedChars}]+$`);
  const names = new Set();
  for (const [name, rows] of entries) {
    names.add(name);
    const w = rows[0].length;
    check(w > 0 && rows.every((r) => r.length === w && re.test(r)), `${rel}: malformed bitmap for "${name}"`);
  }
  return names;
}
const pixelSrc = read("src/icons/pixelGlyphs.ts");
const pixelNames = checkGlyphMap("src/icons/pixelGlyphs.ts", pixelSrc.split("export const HAND_DRAWN")[0], "01", 270);
const handMatch = pixelSrc.match(/export const HAND_DRAWN[^=]*=\s*\[([^\]]+)\]/);
if (handMatch) {
  for (const m of handMatch[1].matchAll(/"([^"]+)"/g)) {
    check(pixelNames.has(m[1]), `src/icons/pixelGlyphs.ts HAND_DRAWN missing entry "${m[1]}"`);
  }
}
checkGlyphMap("src/icons/shellGlyphs.ts", read("src/icons/shellGlyphs.ts"), "01", 16);
const domainSrc = read("src/icons/domainGlyphs.ts");
checkGlyphMap("src/icons/domainGlyphs.ts", domainSrc.split("export const STATE_BADGES")[0], "012", 26);

// ---- 8. Summary ----
if (failures.length > 0) {
  console.error(`exosphere conformance FAILED (${failures.length}):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(
  `exosphere conformance PASS · tokens symmetric & AA/CVD gated · 0px radius · 0 remote fonts · ${hooks.length} kit hooks · ${pixelNames.size} pixel glyphs · 4 allowed loops`,
);
