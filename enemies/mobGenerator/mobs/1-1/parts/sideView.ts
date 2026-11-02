import type { PixelLayer } from "../layers";

/**
 * SIDE VIEW – the character faces +X (right). The spear is carried in the
 * near hand, held vertically just ahead of the body (shaft columns 19–20) so
 * the full silhouette of the reference (blade above the head, butt by the
 * boots) stays readable. The left-facing sprite is this view flipped.
 */

/** Profile head: hair swept back, brow, eye, nose and a small mouth. */
export const SIDE_HEAD: PixelLayer = {
  x: 10,
  y: 3,
  rows: [
    "....OOOO....",
    "..OOHHHHHO..",
    ".OHHHIHHHHO.",
    "OHHHHIHHHHO.",
    "OHHHHHHHHHO.",
    "OhHHHHHhhSO.",
    "OhHHHHhShSO.",
    "OhHHHhSSOSO.",
    "OhHHhSSSSSSO",
    ".OhSSSSSSsO.",
    "..OSSSSdsO..",
    "..OsSSSsO...",
    "...OsssO....",
    "....OsO.....",
  ],
};

/** Torso in profile with the near sleeve laid over it; the forearm is separate. */
export const SIDE_TORSO: PixelLayer = {
  x: 10,
  y: 17,
  rows: [
    "..OOOsOO....", // 17 collar
    ".OTTTTTTO...", // 18 shoulder
    ".OTOTTOTO...", // 19 near sleeve
    ".OTOTTOTO...", // 20
    ".OTOTTOTO...", // 21
    ".OTOTtOtO...", // 22
    ".OTOTtOtO...", // 23
    ".OTOOOOtO...", // 24 sleeve hem
    ".OTTTTTtO...", // 25
    ".OTTTTTtO...", // 26
    ".OBBBBBBO...", // 27 sash
    ".OBBBBBBO...", // 28
    ".OTTTTTtO...", // 29
    ".OTTTTTtO...", // 30
    "OTTTTTTTtO..", // 31 hem flares
    "OttttttttO..", // 32
    "OOOOOOOOOO..", // 33 hem outline
  ],
};

/** Near forearm angling forward from the elbow to a fist closed around the shaft. */
export const SIDE_NEAR_ARM: PixelLayer = {
  x: 13,
  y: 25,
  rows: [
    "OSsO......", // 25 elbow
    ".OSsO.....", // 26
    "...OSsO...", // 27
    ".....OSSsO", // 28 fist (covers the shaft, columns 20–21)
    ".....OsssO", // 29
    "......OOO.", // 30
  ],
};

export type FarArmPose = "hidden" | "half" | "back";

/** Far arm: only visible when it swings behind the body. */
export function sideFarArm(pose: FarArmPose): PixelLayer | null {
  if (pose === "hidden") return null;
  if (pose === "half") {
    return {
      x: 9,
      y: 25,
      rows: ["OOO", "OsO", "OsO", "OsO", "OOO"],
    };
  }
  return {
    x: 8,
    y: 24,
    rows: ["..OO", ".OsO", ".OsO", "OssO", "OssO", "OsO.", "OOO."],
  };
}
