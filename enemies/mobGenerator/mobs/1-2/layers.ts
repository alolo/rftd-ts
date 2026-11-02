import { isPaletteKey } from "./palette";

export const FRAME_WIDTH = 32;
export const FRAME_HEIGHT = 48;

export interface PixelLayer {
  readonly x: number;
  readonly y: number;
  readonly rows: readonly string[];
}

export interface FrameDefinition {
  readonly name: string;
  readonly layers: readonly PixelLayer[];
}

export function offset(layer: PixelLayer, dx: number, dy: number): PixelLayer {
  if (dx === 0 && dy === 0) return layer;
  return { x: layer.x + dx, y: layer.y + dy, rows: layer.rows };
}

export function remap(
  rows: readonly string[],
  mapping: Readonly<Record<string, string>>,
): string[] {
  return rows.map((row) =>
    Array.from(row, (ch) =>
      Object.prototype.hasOwnProperty.call(mapping, ch) ? mapping[ch] : ch,
    ).join(""),
  );
}

export function composeFrame(frame: FrameDefinition): string[][] {
  const grid: string[][] = Array.from({ length: FRAME_HEIGHT }, () =>
    Array<string>(FRAME_WIDTH).fill("."),
  );

  for (const layer of frame.layers) {
    layer.rows.forEach((row, rowIndex) => {
      const y = layer.y + rowIndex;
      for (let i = 0; i < row.length; i += 1) {
        const ch = row[i];
        if (ch === ".") continue;
        if (!isPaletteKey(ch)) {
          throw new Error(
            `Frame "${frame.name}": unknown palette key "${ch}" at layer (${layer.x},${layer.y}) row ${rowIndex}`,
          );
        }
        const x = layer.x + i;
        if (x < 0 || x >= FRAME_WIDTH || y < 0 || y >= FRAME_HEIGHT) {
          throw new Error(
            `Frame "${frame.name}": pixel (${x},${y}) is outside the ${FRAME_WIDTH}×${FRAME_HEIGHT} frame`,
          );
        }
        grid[y][x] = ch;
      }
    });
  }

  return grid;
}
