export const THEMES = ["dark", "light"] as const;
export type ThemeName = (typeof THEMES)[number];
export const DEFAULT_THEME: ThemeName = "dark";
export const THEME_STORAGE_KEY = "exosphere.theme";

export const VIZ_PALETTES = ["spectrum", "prism", "flare"] as const;
export type VizPaletteName = (typeof VIZ_PALETTES)[number];
export const DEFAULT_VIZ_PALETTE: VizPaletteName = "spectrum";

export function normalizeTheme(raw: unknown): ThemeName {
  return raw === "light" ? "light" : DEFAULT_THEME;
}

export function normalizeVizPalette(raw: unknown): VizPaletteName {
  return raw === "prism" || raw === "flare" ? raw : DEFAULT_VIZ_PALETTE;
}

export function readDocumentTheme(): ThemeName {
  if (typeof document === "undefined") return DEFAULT_THEME;
  return normalizeTheme(document.documentElement.dataset.theme);
}

export function applyTheme(theme: ThemeName, storageKey = THEME_STORAGE_KEY): void {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  try {
    if (theme === DEFAULT_THEME) localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, theme);
  } catch {
    /* storage unavailable */
  }
}

export function applyVizPalette(palette: VizPaletteName): void {
  const root = document.documentElement;
  if (palette === DEFAULT_VIZ_PALETTE) delete root.dataset.vizPalette;
  else root.dataset.vizPalette = palette;
}

/** Inline pre-paint script for SSR/HTML shells. Prevents flash of wrong theme. */
export const PRE_PAINT_THEME =
  'var d=document.documentElement,t="dark";try{if(localStorage.getItem("' +
  THEME_STORAGE_KEY +
  '")==="light")t="light"}catch(e){}' +
  'if(t==="dark")d.classList.add("dark");else d.classList.remove("dark");d.dataset.theme=t;d.style.colorScheme=t;';
