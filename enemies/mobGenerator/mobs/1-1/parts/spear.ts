import type { PixelLayer } from "../layers";

/** Rows 0–45: leaf-shaped steel tip, a dark binding collar, then the wooden shaft. */
const SPEAR_ROWS: readonly string[] = [
  ".O..", // 0  tip point
  "ONO.", // 1
  "ONmO", // 2
  "ONmO", // 3
  "ONmO", // 4
  "OMmO", // 5
  ".OO.", // 6  neck of the blade
  ".ww.", // 7  binding collar
  ...Array.from({ length: 37 }, () => ".Ww."), // 8–44 shaft (lit side / shaded side)
  ".ww.", // 45 butt cap
];

/**
 * Builds the spear layer. `shaftX` is the column of the lit half of the 2px
 * shaft; the 4px-wide blade is centred on the shaft.
 */
export function spear(shaftX: number): PixelLayer {
  return { x: shaftX - 1, y: 0, rows: SPEAR_ROWS };
}
