import type { PixelLayer } from "../layers";

export const FRONT_HEAD: PixelLayer = {
  x: 5,
  y: 2,
  rows: [
    "....OOO........OOO....",
    "...OgggO......OgggO...",
    "..OgggggO....OgggggO..",
    "..OggggggOOOgggggggO..",
    ".OggggggggggggggggggO.",
    ".OgggggeegggggeeggggO.",
    ".OgggggrrgggggrrggggO.",
    ".OggggggggggggggggggO.",
    ".OggggggggggggggggggO.",
    ".OgggggggggvggggggggO.",
    ".OgggggggggvvgggggggO.",
    "..OggggggggvvggggggO..",
    "..OggggggggvvggggggO..",
    "...OgggggvttvvggggO...",
    "...OggggggggggggggO...",
    "....OOOOOOOOOOOOOO....",
  ],
};

export const FRONT_TORSO: PixelLayer = {
  x: 9,
  y: 17,
  rows: [
    "...OOOOOOOOOO...",
    "..OCCCCCCCCCCO..",
    ".OCCCCCCCCCCCCO.",
    "OcdcccccccccccO.",
    "OcdcccccccccccO.",
    "OccdccccccccccO.",
    "Occcdccccccccco.",
    "OccccdccccccccO.",
    "ObbbbbbbBBbbbbO.",
    "OccccccccccccdO.",
    "OccccccccccccdO.",
    "OccccccccccccdO.",
    ".OcccccccccccdO.",
    "..OOccccccccOO..",
  ],
};

export function frontFreeArm(fistOffset: -2 | -1 | 0 | 1): PixelLayer {
  const upperRows = 3 + fistOffset;
  const rows: string[] = [];
  for (let i = 0; i < upperRows; i += 1) rows.push(".OggO");
  rows.push("OgggO", "OgggO", ".OOO.");
  return { x: 5, y: 18, rows };
}

export const FRONT_DAGGER: PixelLayer = {
  x: 19,
  y: 18,
  rows: [
    "..........O.  ",
    ".........OSO ",
    "........OSuO ",
    ".......OSuuO ",
    "......OSuuSO ",
    ".....OSuuSSO ",
    "....OSuuSSO  ",
    "...OSuuSSO   ",
    "..OSuuSSO    ",
    ".OSuuSSO     ",
    "OgguSSO      ",
    "OggkSO       ",
    ".OOkKO       ",
    "...OKKO      ",
    "....OO       ",
  ],
};
