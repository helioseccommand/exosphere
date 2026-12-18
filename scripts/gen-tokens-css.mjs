#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TOKENS_JSON = resolve(ROOT, "tokens/tokens.json");
const TOKENS_CSS = resolve(ROOT, "tokens/tokens.css");

const data = JSON.parse(readFileSync(TOKENS_JSON, "utf8"));

function formatGroup(map) {
  return Object.entries(map)
    .filter(([key]) => key.startsWith("--"))
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");
}

function flattenTheme(theme) {
  const sections = ["surface", "ink", "rule", "accent", "tone", "menu", "signal", "severity", "outcome", "data", "canvas"];
  const lines = [`  color-scheme: ${theme.colorScheme};`];
  for (const name of sections) {
    if (!theme[name]) continue;
    lines.push("", `  /* ${name} */`, formatGroup(theme[name]));
  }
  return lines.join("\n");
}

function buildCss() {
  const sharedSections = ["typography", "spacing", "layout", "geometry", "motion"];
  const sharedBody = sharedSections
    .map((name) => `  /* ${name} */\n${formatGroup(data.shared[name])}`)
    .join("\n\n");

  const darkBody = flattenTheme(data.themes.dark);
  const lightBody = flattenTheme(data.themes.light);
  const aliasBody = formatGroup(data.aliases);

  const out = [
    "/* Generated from tokens/tokens.json by scripts/gen-tokens-css.mjs.",
    " * Edit tokens/tokens.json and run `node scripts/gen-tokens-css.mjs`. */",
    "",
    ":root {",
    "  --text-scale-user: var(--text-scale, 1);",
    "",
    sharedBody,
    "}",
    "",
    ":root,",
    ":root.dark,",
    "[data-theme=\"dark\"],",
    "[data-design=\"exosphere\"] {",
    darkBody,
    "",
    "  /* series: spectrum (default) */",
    formatGroup(data.palettes.spectrum.dark),
    "}",
    "",
    ":root[data-theme=\"light\"],",
    "[data-theme=\"light\"],",
    "[data-theme=\"light\"] [data-design=\"exosphere\"] {",
    lightBody,
    "",
    "  /* series: spectrum (default) */",
    formatGroup(data.palettes.spectrum.light),
    "}",
    "",
    ":root[data-viz-palette=\"prism\"],",
    "[data-viz-palette=\"prism\"] {",
    formatGroup(data.palettes.prism.dark),
    "}",
    "",
    ":root[data-viz-palette=\"flare\"],",
    "[data-viz-palette=\"flare\"] {",
    formatGroup(data.palettes.flare.dark),
    "}",
    "",
    ":root[data-theme=\"light\"][data-viz-palette=\"prism\"],",
    "[data-theme=\"light\"][data-viz-palette=\"prism\"] {",
    formatGroup(data.palettes.prism.light),
    "}",
    "",
    ":root[data-theme=\"light\"][data-viz-palette=\"flare\"],",
    "[data-theme=\"light\"][data-viz-palette=\"flare\"] {",
    formatGroup(data.palettes.flare.light),
    "}",
    "",
    "/* Alias tokens resolve where declared; restate on scoped theme and tone surfaces. */",
    ":root,",
    "[data-theme=\"light\"],",
    "[data-design=\"exosphere\"],",
    "main[data-app-stage],",
    "[data-kit=\"panel\"][data-tone],",
    "[data-board-card][data-tone],",
    "[data-kit=\"toast\"],",
    ".exo-account-panel,",
    ".exo-menu-surface,",
    ":is([data-kit=\"select-menu\"], [data-kit=\"date-panel\"], [data-kit=\"popover\"]),",
    "[data-kit=\"dialog\"][data-tone] > [data-kit=\"dialog-head\"] {",
    aliasBody,
    "}",
    "",
  ];

  return out.join("\n");
}

const generated = buildCss();
const checkOnly = process.argv.includes("--check");

if (checkOnly) {
  let existing = "";
  try {
    existing = readFileSync(TOKENS_CSS, "utf8");
  } catch {
    console.error("tokens/tokens.css is missing. Run `node scripts/gen-tokens-css.mjs`.");
    process.exit(1);
  }
  if (existing !== generated) {
    console.error("tokens/tokens.css is out of sync with tokens/tokens.json. Run `node scripts/gen-tokens-css.mjs`.");
    process.exit(1);
  }
  console.log("tokens/tokens.css matches tokens/tokens.json");
} else {
  writeFileSync(TOKENS_CSS, generated, "utf8");
  console.log("wrote tokens/tokens.css");
}
