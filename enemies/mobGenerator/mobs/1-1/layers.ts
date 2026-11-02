import { isPaletteKey } from "./palette";

/** Width/height of a single animation frame in the generated sprite sheet. */
export const FRAME_WIDTH = 32;
export const FRAME_HEIGHT = 48;

/**
 * A rectangular block of pixel-art authored as strings. Each character maps to
 * a palette entry; `.` is transparent and never overwrites pixels below it.
 */
export interface PixelLayer {
  /** Column of the layer's left edge inside the 32×48 frame. */
  readonly x: number;
  /** Row of the layer's top edge inside the 32×48 frame. */
  readonly y: number;
  readonly rows: readonly string[];
}

/** A full frame is an ordered list of layers (first = bottom-most). */
export interface FrameDefinition {
  readonly name: string;
  readonly layers: readonly PixelLayer[];
}

/** Returns a copy of the layer translated by (dx, dy). */
export function offset(layer: PixelLayer, dx: number, dy: number): PixelLayer {
  if (dx === 0 && dy === 0) return layer;
  return { x: layer.x + dx, y: layer.y + dy, rows: layer.rows };
}

/** Replaces characters in every row according to `mapping`. Unmapped chars are kept. */
export function remap(rows: readonly string[], mapping: Readonly<Record<string, string>>): string[] {
  return rows.map((row) =>
    Array.from(row, (ch) => (Object.prototype.hasOwnProperty.call(mapping, ch) ? mapping[ch] : ch)).join(""),
  );
}

/**
 * Composites layers into a `FRAME_WIDTH × FRAME_HEIGHT` grid of palette keys.
 * Throws if a layer draws outside the frame or uses an unknown character, which
 * surfaces authoring typos immediately instead of rendering garbage.
 */
export function composeFrame(frame: FrameDefinition): string[][] {
  const grid: string[][] = Array.from({ length: FRAME_HEIGHT }, () => Array<string>(FRAME_WIDTH).fill("."));

  for (const layer of frame.layers) {
    layer.rows.forEach((row, rowIndex) => {
      const y = layer.y + rowIndex;
      for (let i = 0; i < row.length; i += 1) {
        const ch = row[i];
        if (ch === ".") continue;
        if (!isPaletteKey(ch)) {
          throw new Error(`Frame "${frame.name}": unknown palette key "${ch}" at layer (${layer.x},${layer.y}) row ${rowIndex}`);
        }
        const x = layer.x + i;
        if (x < 0 || x >= FRAME_WIDTH || y < 0 || y >= FRAME_HEIGHT) {
          throw new Error(`Frame "${frame.name}": pixel (${x},${y}) is outside the ${FRAME_WIDTH}×${FRAME_HEIGHT} frame`);
        }
        grid[y][x] = ch;
      }
    });
  }

  return grid;
}
