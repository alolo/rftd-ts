import type { PixelLayer } from "../layers";

/**
 * FRONT VIEW (character faces the camera – matches the reference design).
 * Body centre is column 15. The spear is held in the character's left hand,
 * i.e. on the viewer's right (shaft columns 25–26), exactly as in the reference.
 */

/** Hair with a lighter crown, short fringe, eyebrows, eyes, nose and mouth. */
export const FRONT_HEAD: PixelLayer = {
  x: 10,
  y: 3,
  rows: [
    "....OOO....",
    "..OOHHHOO..",
    ".OHIIHHHHO.",
    "OHIHHHHHHHO",
    "OHHHHHHHHhO",
    "OHhhSSSShhO",
    "OhShSSShShO",
    "OhSOSSSOShO",
    "OhSSSsSSShO",
    ".OSSSSSSSO.",
    ".OsSddSSsO.",
    "..OSSSSSO..",
    "...OsssO...",
    "....OsO....",
  ],
};

/**
 * Tunic with V-neck, short sleeves, knotted sash with hanging ends, flared
 * hem – plus the (static) spear arm reaching out to grip the shaft.
 * Columns 7–27. The free (viewer's-left) arm is a separate animated layer.
 */
export const FRONT_TORSO: PixelLayer = {
  x: 7,
  y: 17,
  rows: [
    "....OOOOsOOOO........", // 17 collar
    "...OTTTOsOTTTO.......", // 18 shoulders / V-neck
    ".OOTTTTOsOTTTTOO.....", // 19
    "OTTTTTTTOTTTTTTTO....", // 20 sleeves
    "OTTTTTTTTTTTTTTTO....", // 21
    "OTTtTTTTTTTTTtTtO....", // 22
    "OTTtTTTTTTTTTtTtO....", // 23
    "OOOOTTTTTTTTtOOOO....", // 24 sleeve hems
    "...OTTTTTTTTtOSsO....", // 25 spear arm
    "...OTTTTTTTTtOSsO....", // 26
    "...OBBBbbBBBBOOSsO...", // 27 sash + knot, forearm angles out
    "...OBBBbbBBBBO..OSSsO", // 28 fist closes around the shaft
    "...OTTBTTBTTtO..OsssO", // 29 hanging sash ends
    "...OTTBTTBTTtO...OOO.", // 30
    "..OTTTTTTBTTTtO......", // 31 hem flares
    "..OtttttttttttO......", // 32
    "..OOOOOOOOOOOOO......", // 33 hem outline
  ],
};

/**
 * Free arm (viewer's left). `fistOffset` moves the fist vertically to fake
 * the forward/back swing: -2 = swung forward (bent up), +1 = swung back.
 */
export function frontFreeArm(fistOffset: -2 | -1 | 0 | 1): PixelLayer {
  const upperRows = 4 + fistOffset;
  const rows: string[] = [];
  for (let i = 0; i < upperRows; i += 1) rows.push(".OSsO");
  rows.push("OSSsO", "OsssO", ".OOO.");
  return { x: 6, y: 25, rows };
}
