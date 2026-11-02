import type { PixelLayer } from "../layers";

export const BACK_HEAD: PixelLayer = {
  x: 5,
  y: 2,
  rows: [
    "....OOO........OOO....",
    "...OgggO......OgggO...",
    "..OgggggO....OgggggO..",
    "..OggggggOOOgggggggO..",
    ".OggggggggggggggggggO.",
    ".OggggggggggggggggggO.",
    ".OggggggggggggggggggO.",
    ".OggggggggggggggggggO.",
    ".OggggggggggggggggggO.",
    ".OggggggggggggggggggO.",
    ".OggggggggggggggggggO.",
    "..OggggggggggggggggO..",
    "..OggggggggggggggggO..",
    "...OggggggggggggggO...",
    "...OggggggggggggggO...",
    "....OOOOOOOOOOOOOO....",
  ],
};

export const BACK_TORSO: PixelLayer = {
  x: 9,
  y: 17,
  rows: [
    "...OOOOOOOOOO...",
    "..OCCCCCCCCCCO..",
    ".OCCCCCCCCCCCCO.",
    "OccccdcccccccO..",
    "OccccdcccccccO..",
    "OccccdcccccccO..",
    "OccccdcccccccO..",
    "OccccdcccccccO..",
    "ObbbbdBBbbbbbO..",
    "OccccdcccccccO..",
    "OccccdcccccccO..",
    "OccccdcccccccO..",
    ".OcccdccccccO...",
    "..OOccccccOO....",
  ],
};

export function backFreeArm(fistOffset: -2 | -1 | 0 | 1): PixelLayer {
  const upperRows = 3 + fistOffset;
  const rows: string[] = [];
  for (let i = 0; i < upperRows; i += 1) rows.push(".OggO");
  rows.push("OgggO", "OgggO", ".OOO.");
  return { x: 18, y: 18, rows };
}

export const BACK_DAGGER: PixelLayer = {
  x: 3,
  y: 18,
  rows: [
    "  .O..........",
    " .OSO.........",
    " .OuSO........",
    " .OuuSO.......",
    " .OSuuSO......",
    "  OSSuuSO.....",
    "   OSSuuSO....",
    "    OSSuuSO...",
    "     OSSuuSO..",
    "      OSSuuSO.",
    "       OSSuSggO",
    "        OSkggO",
    "        OKkOO.",
    "       OKKO...",
    "       OO.....",
  ],
};
