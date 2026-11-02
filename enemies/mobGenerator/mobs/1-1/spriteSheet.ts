import { PALETTE, type PaletteKey } from "./palette";
import { FRAME_HEIGHT, FRAME_WIDTH, composeFrame } from "./layers";
import { FRAMES_PER_VIEW, VIEW_ORDER, buildAllFrames, buildLayout, type SpriteSheetLayout } from "./frames";

export interface SpriteSheetFrameInfo {
  readonly index: number;
  readonly name: string;
  /** Pixel rectangle of the frame inside the sheet. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A fully rasterised sprite sheet, ready to be uploaded to a canvas/texture. */
export interface CharacterSpriteSheet {
  readonly width: number;
  readonly height: number;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly columns: number;
  readonly rows: number;
  /** Tightly packed RGBA pixels, row-major, `width * height * 4` bytes. */
  readonly data: Uint8ClampedArray;
  readonly frames: readonly SpriteSheetFrameInfo[];
  readonly layout: SpriteSheetLayout;
}

/**
 * Rasterises every frame into a single sheet laid out as one row per view
 * (front / back / side) and `FRAMES_PER_VIEW` columns (idle + walk cycle).
 */
export function buildSpriteSheet(): CharacterSpriteSheet {
  const frameDefs = buildAllFrames();
  const columns = FRAMES_PER_VIEW;
  const rows = VIEW_ORDER.length;
  const width = columns * FRAME_WIDTH;
  const height = rows * FRAME_HEIGHT;
  const data = new Uint8ClampedArray(width * height * 4);
  const frames: SpriteSheetFrameInfo[] = [];

  frameDefs.forEach((frameDef, index) => {
    const originX = (index % columns) * FRAME_WIDTH;
    const originY = Math.floor(index / columns) * FRAME_HEIGHT;
    const grid = composeFrame(frameDef);

    for (let y = 0; y < FRAME_HEIGHT; y += 1) {
      for (let x = 0; x < FRAME_WIDTH; x += 1) {
        const key = grid[y][x] as PaletteKey;
        if (key === ".") continue;
        const [r, g, b] = PALETTE[key];
        const offset = ((originY + y) * width + originX + x) * 4;
        data[offset] = r;
        data[offset + 1] = g;
        data[offset + 2] = b;
        data[offset + 3] = 255;
      }
    }

    frames.push({ index, name: frameDef.name, x: originX, y: originY, width: FRAME_WIDTH, height: FRAME_HEIGHT });
  });

  return {
    width,
    height,
    frameWidth: FRAME_WIDTH,
    frameHeight: FRAME_HEIGHT,
    columns,
    rows,
    data,
    frames,
    layout: buildLayout(),
  };
}

let cachedSheet: CharacterSpriteSheet | null = null;

/** Memoised accessor – the sheet is deterministic so it only needs building once. */
export function getCharacterSpriteSheet(): CharacterSpriteSheet {
  if (!cachedSheet) cachedSheet = buildSpriteSheet();
  return cachedSheet;
}
