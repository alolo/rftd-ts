import type { PixelLayer } from "../layers";

export const SIDE_HEAD: PixelLayer = {
  x: 5,
  y: 2,
  rows: [
    "....OO...........",
    "...OggO..........",
    "..OggggO.........",
    "..OgggggO........",
    ".OgggggggOOO.....",
    ".OggggggggggO....",
    ".OgggggggggggO...",
    ".OggggggggggggO..",
    ".OgggggegggggggO.",
    ".OggggggggggggO..",
    ".OgggggggggggO...",
    "..OggggtvtvtgO...",
    "..OgggggggggO....",
    "...OOOOOOOOO.....",
  ],
};

export const SIDE_TORSO: PixelLayer = {
  x: 8,
  y: 17,
  rows: [
    "....OOOOOOO....",
    "...OCCCCCCCO...",
    "..OCCCCCCCCCO..",
    "..OccccccccO...",
    "..OcdccccccO...",
    "..OcdccccccO...",
    "..OccdcccccO...",
    "..OcccdccccO...",
    "..ObbbbbbbbO...",
    "..OccccccccO...",
    "..OccccccccO...",
    "..OccccccccO...",
    "...OcccccccO...",
    "....OOOOOOO....",
  ],
};

export const SIDE_NEAR_ARM: PixelLayer = {
  x: 12,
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

export type FarArmPose = "hidden" | "half" | "back";

export function sideFarArm(pose: FarArmPose): PixelLayer | null {
  if (pose === "hidden") return null;
  if (pose === "half") {
    return { x: 6, y: 18, rows: ["OOO", "OggO", "OggO", "OggO", ".OO."] };
  }
  return {
    x: 5,
    y: 17,
    rows: ["..OO", ".OggO", ".OggO", "OggO.", "OggO.", "OggO.", ".OO.."],
  };
}
