export type RGBA = readonly [r: number, g: number, b: number, a: number];

export type PaletteKey =
  | "."
  | "o"
  | "O"
  | "g"
  | "G"
  | "v"
  | "e"
  | "r"
  | "t"
  | "c"
  | "C"
  | "d"
  | "b"
  | "B"
  | "p"
  | "P"
  | "Q"
  | "q"
  | "S"
  | "s"
  | "u"
  | "k"
  | "K";

export const TRANSPARENT: PaletteKey = ".";

export const PALETTE: Readonly<Record<Exclude<PaletteKey, ".">, RGBA>> = {
  o: [0x00, 0x00, 0x00, 80],
  O: [0x0a, 0x0c, 0x04, 255],
  g: [0x6b, 0x82, 0x33, 255], // кожа
  G: [0x8c, 0xa6, 0x4a, 255], // светлая кожа
  v: [0x3d, 0x4f, 0x12, 255], // тёмная кожа
  e: [0xff, 0xb7, 0x03, 255], // жёлтый глаз
  r: [0xc1, 0x1a, 0x1a, 255], // красный зрачок
  t: [0xe8, 0xe0, 0xc8, 255], // зубы
  c: [0x5a, 0x4d, 0x29, 255], // туника
  C: [0x75, 0x66, 0x3a, 255], // светлая туника
  d: [0x3b, 0x31, 0x15, 255], // тёмная туника
  b: [0x4a, 0x26, 0x10, 255], // ремень
  B: [0x8c, 0x5e, 0x2d, 255], // пряжка
  p: [0x2e, 0x33, 0x1c, 255], // штаны
  P: [0x45, 0x4d, 0x29, 255], // светлые штаны
  Q: [0x4a, 0x3a, 0x20, 255], // сапог
  q: [0x2a, 0x1a, 0x0c, 255], // тёмный сапог
  S: [0xc1, 0xc1, 0xc1, 255], // клинок
  s: [0x70, 0x70, 0x70, 255], // тень клинка
  u: [0xa8, 0x5b, 0x2a, 255], // ржавчина
  k: [0x5c, 0x3a, 0x21, 255], // рукоять
  K: [0x2e, 0x1a, 0x0c, 255], // тень рукояти
};

export function isPaletteKey(value: string): value is PaletteKey {
  return (
    value === TRANSPARENT ||
    Object.prototype.hasOwnProperty.call(PALETTE, value)
  );
}
