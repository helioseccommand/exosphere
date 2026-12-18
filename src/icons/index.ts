export { PIXEL_GLYPHS, HAND_DRAWN } from "./pixelGlyphs";
export { SHELL_GLYPHS, type ShellGlyphName } from "./shellGlyphs";
export { DOMAIN_GLYPHS, STATE_BADGES, type DomainGlyphName, type DomainGlyphState } from "./domainGlyphs";

/** Whole-pixel scale factor for rendering an 8x8 pixel glyph sharply on any display. */
export function pixelScale(size: number): number {
  if (size < 10) return 1;
  return Math.max(2, Math.round(size / 8));
}

/** Bounding box in pixels: snaps 10-15px requests up to 16px so 8x8 pixels remain square. */
export function pixelBox(size: number): number {
  return size >= 10 && size < 16 ? 16 : size;
}
