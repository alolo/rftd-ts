/**
 * Palette for the procedurally rasterised character sprite sheet.
 *
 * Every pixel of the character is authored as a single character in a string
 * grid (see `./parts/*`). This module maps those characters to RGB colours
 * sampled from the reference design: warm brown hair, peach skin, a brown
 * tunic with a dark sash, grey-khaki trousers, brown ankle boots and a wooden
 * spear with a steel tip.
 */

export type RGB = readonly [r: number, g: number, b: number];

/** Palette characters that may appear inside a pixel row string. */
export type PaletteKey =
  | "." // transparent
  | "O" // outline
  | "H" // hair
  | "I" // hair highlight
  | "h" // hair shadow
  | "S" // skin
  | "s" // skin shadow
  | "d" // skin dark (mouth)
  | "T" // tunic
  | "U" // tunic highlight
  | "t" // tunic shadow
  | "B" // belt / sash
  | "b" // belt knot highlight
  | "P" // trousers
  | "Q" // trousers highlight
  | "p" // trousers shadow
  | "n" // trousers (far leg, profile view)
  | "K" // boot
  | "k" // boot shadow
  | "j" // boot (far leg, profile view)
  | "W" // spear shaft
  | "w" // spear shaft shadow
  | "M" // spear head
  | "N" // spear head highlight
  | "m"; // spear head shadow

export const TRANSPARENT: PaletteKey = ".";

export const PALETTE: Readonly<Record<Exclude<PaletteKey, ".">, RGB>> = {
  O: [0x1f, 0x15, 0x10],
  H: [0x8f, 0x5b, 0x2b],
  I: [0xbf, 0x8a, 0x45],
  h: [0x5c, 0x38, 0x14],
  S: [0xf4, 0xca, 0xa0],
  s: [0xd6, 0x9c, 0x6c],
  d: [0xa8, 0x61, 0x3f],
  T: [0x9c, 0x6d, 0x42],
  U: [0xb8, 0x89, 0x5a],
  t: [0x6e, 0x4a, 0x29],
  B: [0x4e, 0x31, 0x19],
  b: [0x7e, 0x56, 0x35],
  P: [0x8e, 0x8c, 0x76],
  Q: [0xae, 0xac, 0x93],
  p: [0x60, 0x5e, 0x4d],
  n: [0x74, 0x72, 0x5f],
  K: [0x74, 0x50, 0x2b],
  k: [0x46, 0x2c, 0x1a],
  j: [0x5a, 0x3c, 0x21],
  W: [0x91, 0x62, 0x32],
  w: [0x5e, 0x3d, 0x1c],
  M: [0xc9, 0xcf, 0xd5],
  N: [0xf2, 0xf6, 0xf8],
  m: [0x72, 0x79, 0x81],
};

export function isPaletteKey(value: string): value is PaletteKey {
  return value === TRANSPARENT || Object.prototype.hasOwnProperty.call(PALETTE, value);
}
