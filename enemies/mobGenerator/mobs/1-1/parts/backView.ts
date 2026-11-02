import type { PixelLayer } from "../layers";

/**
 * BACK VIEW (character faces away from the camera).
 * The layout is the mirror of the front view: the spear is still in the
 * character's left hand, which is now on the viewer's LEFT (shaft columns 4–5).
 */

/** Back of the head: full shaggy hair with a ragged nape line. */
export const BACK_HEAD: PixelLayer = {
  x: 10,
  y: 3,
  rows: [
    "....OOO....",
    "..OOHHHOO..",
    ".OHIIHHHHO.",
    "OHIHHHHHHHO",
    "OHHHHHHHHhO",
    "OHHHHHHHHhO",
    "OhHHHHHHHhO",
    "OhHHHHHHhhO",
    "OhhHHHHhhhO",
    ".OhhHHhhhO.",
    ".OhhhhhhhO.",
    "..OhSSShO..",
    "...OsssO...",
    "....OsO....",
  ],
};

/** Tunic back with a centre seam, plain sash band and the static spear arm (left). */
export const BACK_TORSO: PixelLayer = {
  x: 3,
  y: 17,
  rows: [
    "........OOOOOOOOO....", // 17 collar
    ".......OTTTTTTTTTO...", // 18 shoulders
    ".....OOTTTTTTTTTTTOO.", // 19
    "....OTTTTTTTTTTTTTTTO", // 20 sleeves
    "....OTTTTTTTTTTTTTTTO", // 21
    "....OTTtTTTTtTTTTtTtO", // 22 seams + shading
    "....OTTtTTTTtTTTTtTtO", // 23
    "....OOOOTTTTtTTTtOOOO", // 24 sleeve hems
    "....OSsOTTTTtTTTtO...", // 25 spear arm
    "....OSsOTTTTtTTTtO...", // 26
    "...OSsOOBBBBBBBBBO...", // 27 sash, forearm angles out
    "OSSsO..OBBBBBBBBBO...", // 28 fist around the shaft
    "OsssO..OTTTTtTTTtO...", // 29
    ".OOO...OTTTTtTTTtO...", // 30
    "......OTTTTTtTTTTtO..", // 31 hem flares
    "......OtttttttttttO..", // 32
    "......OOOOOOOOOOOOO..", // 33 hem outline
  ],
};

/** Free arm (viewer's right). Same swing encoding as the front view. */
export function backFreeArm(fistOffset: -2 | -1 | 0 | 1): PixelLayer {
  const upperRows = 4 + fistOffset;
  const rows: string[] = [];
  for (let i = 0; i < upperRows; i += 1) rows.push("OSsO.");
  rows.push("OSSsO", "OsssO", ".OOO.");
  return { x: 20, y: 25, rows };
}
