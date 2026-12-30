import * as Phaser from "phaser";
import type { MapCell } from "./config/mapData";

/** Насколько пикселей «приподняты» клетки под башни над тропинкой. */
export const MAP_ELEVATION_PX = 12;

/** Клетки водоёма под магазином улучшений (совпадают с водой на старой карте). */
export const POND_CELLS = {
  startCol: 22,
  endCol: 24,
  startRow: 8,
  endRow: 13,
} as const;

/**
 * Точные границы водоёма на исходной фоновой картинке 1600x896.
 * Пруд упирается в нижний край карты, углы сверху скруглены.
 */
export const POND_RECT = {
  x: 1424,
  y: 528,
  width: 158,
  height: 368,
} as const;

export function isPondCell(col: number, row: number): boolean {
  return (
    col >= POND_CELLS.startCol &&
    col <= POND_CELLS.endCol &&
    row >= POND_CELLS.startRow &&
    row <= POND_CELLS.endRow
  );
}

const TERRAIN_TEXTURE_KEY = "terrain_bg";
/** Текстура рельефа рисуется в половинном разрешении и растягивается — мягче и быстрее. */
const TERRAIN_RES_SCALE = 2;

type RGB = [number, number, number];

// Мультяшная палитра: яркая изумрудная трава, тёплая песчаная тропинка.
const GRASS_BASE: RGB = [82, 196, 108];
const GRASS_LIGHT: RGB = [126, 224, 114];
const GRASS_DARK: RGB = [66, 180, 116];
const PATH_BASE: RGB = [214, 162, 98];
const PATH_LIGHT: RGB = [240, 198, 132];
const PATH_DARK: RGB = [180, 124, 74];
const BANK_BASE: RGB = [242, 206, 138];
const BANK_LIGHT: RGB = [255, 228, 166];
const BANK_DARK: RGB = [212, 158, 98];

// Обводки и «земля» обрывов в мультяшном стиле.
const INK_GRASS = 0x2a7a5a;
const INK_PATH = 0x5a3020;
const CLIFF_BASE = 0xb27a52;
const CLIFF_LIGHT = 0xd69a68;
const CLIFF_DARK = 0x8f5c40;
const CLIFF_INK = 0x5a3426;
const CLIFF_GRASS = 0x4cc070;
const CLIFF_GRASS_LIGHT = 0x9af58e;

function cellKey(col: number, row: number): string {
  return `${col},${row}`;
}

/** Детерминированный псевдослучайный коэффициент 0..1 для клетки. */
function cellHash(col: number, row: number): number {
  const n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function hash2(ix: number, iy: number, seed: number): number {
  let h =
    Math.imul(ix | 0, 374761393) +
    Math.imul(iy | 0, 668265263) +
    Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clamp255(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function mix(a: RGB, b: RGB, t: number): RGB {
  const k = clamp01(t);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

/** Мультяшные плоские пятна травы: шум квантуется в несколько ярких оттенков. */
function grassSample(wx: number, wy: number): RGB {
  const n = valueNoise(wx * 0.016, wy * 0.016, 11) * 0.72 + valueNoise(wx * 0.05, wy * 0.05, 47) * 0.28;
  if (n > 0.62) return GRASS_LIGHT;
  if (n > 0.4) return GRASS_BASE;
  return GRASS_DARK;
}

function dirtSample(wx: number, wy: number): RGB {
  const n = valueNoise(wx * 0.022, wy * 0.022, 23) * 0.7 + valueNoise(wx * 0.07, wy * 0.07, 31) * 0.3;
  if (n > 0.62) return PATH_LIGHT;
  if (n > 0.38) return PATH_BASE;
  return PATH_DARK;
}

function bankSample(wx: number, wy: number): RGB {
  const n = valueNoise(wx * 0.035, wy * 0.035, 67);
  if (n > 0.64) return BANK_LIGHT;
  if (n > 0.36) return BANK_BASE;
  return BANK_DARK;
}

/** Процедурная высота платформы конкретной клетки (8..18 px). */
function cellElevation(col: number, row: number): number {
  const n = valueNoise(col * 0.43 + 3.1, row * 0.43 + 7.7, 29);
  return Math.max(8, Math.round(8 + n * 10));
}

function buildTerrainTexture(
  scene: Phaser.Scene,
  cellSize: number,
  cols: number,
  rows: number,
  blocked: Set<string>,
): void {
  const worldW = cols * cellSize;
  const worldH = rows * cellSize;
  const cw = Math.ceil(worldW / TERRAIN_RES_SCALE);
  const ch = Math.ceil(worldH / TERRAIN_RES_SCALE);
  const texture = scene.textures.exists(TERRAIN_TEXTURE_KEY)
    ? (scene.textures.get(TERRAIN_TEXTURE_KEY) as Phaser.Textures.CanvasTexture)
    : scene.textures.createCanvas(TERRAIN_TEXTURE_KEY, cw, ch);
  if (!texture) return;
  const ctx = texture.getContext();
  const image = ctx.createImageData(cw, ch);
  const data = image.data;

  let i = 0;
  for (let py = 0; py < ch; py++) {
    const wy = py * TERRAIN_RES_SCALE + 1;
    const row = Math.min(rows - 1, Math.floor(wy / cellSize));
    for (let px = 0; px < cw; px++) {
      const wx = px * TERRAIN_RES_SCALE + 1;
      const col = Math.min(cols - 1, Math.floor(wx / cellSize));
      const blockedCell = blocked.has(cellKey(col, row));
      const pondCell = isPondCell(col, row);

      let color: RGB;
      if (!blockedCell) {
        color = grassSample(wx, wy);
      } else if (pondCell) {
        color = bankSample(wx, wy);
      } else {
        color = dirtSample(wx, wy);
      }

      data[i++] = clamp255(color[0]);
      data[i++] = clamp255(color[1]);
      data[i++] = clamp255(color[2]);
      data[i++] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  texture.refresh();

  scene.add
    .image(0, 0, TERRAIN_TEXTURE_KEY)
    .setOrigin(0, 0)
    .setDisplaySize(worldW, worldH)
    .setDepth(1);
}

function drawCartoonStone(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: number,
  light: number,
  ink: number,
): void {
  g.lineStyle(1.5, ink, 0.75);
  g.fillStyle(ink, 0.22);
  g.fillEllipse(x + 1.5, y + 1.8, rx * 2.2, ry * 2.1);
  g.lineStyle(1.5, ink, 0.55);
  g.fillStyle(fill, 1);
  g.fillEllipse(x, y, rx * 2, ry * 2);
  g.strokeEllipse(x, y, rx * 2, ry * 2);
  g.fillStyle(light, 0.75);
  g.fillEllipse(x - rx * 0.28, y - ry * 0.3, rx * 0.85, ry * 0.6);
}

function drawPathDetails(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  col: number,
  row: number,
): void {
  const h = cellHash(col, row);
  const pebbles = 2 + Math.floor(h * 2);
  for (let k = 0; k < pebbles; k++) {
    const px = x + 10 + cellHash(col * 11 + k, row * 5 + k) * 44;
    const py = y + 10 + cellHash(col * 5 - k, row * 17 + k) * 44;
    const r = 2.4 + cellHash(col + k * 3, row + k) * 2.8;
    drawCartoonStone(g, px, py, r * 1.15, r * 0.82, 0xe7c58f, 0xfff0c8, INK_PATH);
  }
  if (h > 0.82) {
    // Мультяшный кустик травы у края тропинки.
    const tx = x + 8 + cellHash(row, col) * 46;
    const ty = y + 10 + h * 44;
    g.fillStyle(INK_GRASS, 0.35);
    g.fillEllipse(tx + 1, ty + 2, 15, 7);
    g.fillStyle(0x46b866, 1);
    g.fillEllipse(tx - 3, ty, 8, 10);
    g.fillEllipse(tx + 3, ty + 1, 8, 9);
    g.fillEllipse(tx, ty - 3, 8, 11);
    g.fillStyle(0x8be87e, 0.85);
    g.fillCircle(tx - 0.5, ty - 4, 2.2);
    g.lineStyle(1.4, INK_GRASS, 0.55);
    g.strokeEllipse(tx, ty, 15, 12);
  }
  if (h < 0.12) {
    // Маленький светящийся кристалл на обочине.
    const cx = x + 14 + cellHash(row + 3, col) * 32;
    const cy = y + 16 + h * 100;
    g.fillStyle(0x7fe8ff, 0.18);
    g.fillCircle(cx, cy, 8);
    g.fillStyle(0x6fdcff, 1);
    g.fillTriangle(cx, cy - 7, cx - 3.5, cy + 1, cx + 3.5, cy + 1);
    g.fillStyle(0xe8fbff, 0.9);
    g.fillTriangle(cx, cy - 7, cx - 1.2, cy - 1, cx + 1.2, cy - 1);
    g.lineStyle(1.2, 0x245e7a, 0.7);
    g.strokeTriangle(cx, cy - 7, cx - 3.5, cy + 1, cx + 3.5, cy + 1);
  }
}

function drawFlower(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  petal: number,
  r: number,
): void {
  g.lineStyle(1.2, 0x1e5c48, 0.5);
  g.lineBetween(x, y + 2, x, y + 7);
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    g.fillStyle(petal, 1);
    g.fillCircle(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.85);
  }
  g.fillStyle(0xffe36e, 1);
  g.fillCircle(x, y, r * 0.72);
  g.fillStyle(0xffffff, 0.7);
  g.fillCircle(x - r * 0.25, y - r * 0.25, r * 0.28);
}

function drawMushroom(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  scale: number,
): void {
  const s = scale;
  g.fillStyle(0x000000, 0.18);
  g.fillEllipse(x + 1, y + 4 * s, 13 * s, 5 * s);
  g.lineStyle(1.5, 0x4a2a22, 0.8);
  g.fillStyle(0xfff2d6, 1);
  g.fillRoundedRect(x - 2 * s, y - 1 * s, 4 * s, 6 * s, 2 * s);
  g.strokeRoundedRect(x - 2 * s, y - 1 * s, 4 * s, 6 * s, 2 * s);
  g.fillStyle(0xff5f6d, 1);
  g.beginPath();
  g.arc(x, y - 1 * s, 7 * s, Math.PI, Math.PI * 2, false);
  g.closePath();
  g.fillPath();
  g.strokePath();
  g.fillStyle(0xffffff, 0.95);
  g.fillCircle(x - 2.8 * s, y - 4.2 * s, 1.3 * s);
  g.fillCircle(x + 1.5 * s, y - 5 * s, 1.1 * s);
  g.fillCircle(x + 3.5 * s, y - 2.5 * s, 0.9 * s);
}

function drawCrystalCluster(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  color: number,
  glow: number,
): void {
  g.fillStyle(glow, 0.22);
  g.fillCircle(x, y - 3, 15);
  g.fillStyle(glow, 0.14);
  g.fillCircle(x, y - 3, 22);
  const shards: Array<[number, number, number, number]> = [
    [-5, 4, 5, 12],
    [0, 2, 6.5, 18],
    [5, 4, 4.5, 10],
  ];
  for (const [ox, oy, half, hgt] of shards) {
    const bx = x + ox;
    const by = y + oy;
    g.fillStyle(color, 0.95);
    g.fillTriangle(bx, by - hgt, bx - half, by, bx + half, by);
    g.fillStyle(0xffffff, 0.72);
    g.fillTriangle(bx, by - hgt, bx - half * 0.35, by - hgt * 0.25, bx + half * 0.1, by - hgt * 0.15);
    g.lineStyle(1.5, 0x24335a, 0.65);
    g.strokeTriangle(bx, by - hgt, bx - half, by, bx + half, by);
  }
  g.fillStyle(0xffffff, 0.8);
  g.fillCircle(x - 8, y - 12, 1.3);
  g.fillCircle(x + 10, y - 10, 1.1);
}

function drawGrassDetails(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  col: number,
  row: number,
): void {
  const h = cellHash(col, row);
  // Мультяшные пучки травы: мягкая подложка + яркие округлые листочки.
  const count = 2 + Math.floor(h * 3);
  for (let k = 0; k < count; k++) {
    const hx = cellHash(col * 7 + k, row * 13 - k);
    const hy = cellHash(col * 3 - k, row * 5 + k * 2);
    const bx = x + 9 + hx * 44;
    const by = y + 14 + hy * 36;
    g.fillStyle(0x2a8a5a, 0.16);
    g.fillEllipse(bx + 1, by + 2.5, 12, 4.5);
    g.fillStyle(0x3fb86a, 0.9);
    g.fillEllipse(bx - 3, by - 1, 4.5, 8);
    g.fillEllipse(bx + 2.5, by - 0.5, 4.5, 7);
    g.fillStyle(0xb2f792, 0.95);
    g.fillEllipse(bx, by - 2.5, 4, 9);
  }

  // Короткие травинки-штрихи, чтобы газон выглядел пушистее.
  const blades = 2 + Math.floor(cellHash(col * 23 + 5, row * 29 + 2) * 2);
  for (let k = 0; k < blades; k++) {
    const gx = x + 8 + cellHash(col * 13 + k, row * 5 - k) * 48;
    const gy = y + 10 + cellHash(col * 11 - k, row * 7 + k) * 40;
    g.lineStyle(1.6, 0x8fe87e, 0.8);
    g.lineBetween(gx, gy, gx - 1.5, gy - 4);
    g.lineBetween(gx + 2, gy, gx + 3, gy - 3.5);
  }

  // Звёздочки-искры.
  if (h > 0.7) {
    const sx = x + 10 + cellHash(row + 5, col) * 42;
    const sy = y + 10 + h * 34;
    g.fillStyle(0xfff6b0, 0.32);
    g.fillCircle(sx, sy, 5);
    g.fillStyle(0xfffbe0, 0.95);
    g.fillTriangle(sx, sy - 4.5, sx - 1.2, sy, sx + 1.2, sy);
    g.fillTriangle(sx, sy + 4.5, sx - 1.2, sy, sx + 1.2, sy);
    g.fillTriangle(sx - 4.5, sy, sx, sy - 1.2, sx, sy + 1.2);
    g.fillTriangle(sx + 4.5, sy, sx, sy - 1.2, sx, sy + 1.2);
  }

  // Фентезийный декор: цветы, грибы, кристаллы.
  const decor = cellHash(col * 17 + 3, row * 19 + 7);
  if (decor > 0.78 && h > 0.45) {
    const fx = x + 12 + cellHash(col + 2, row + 9) * 38;
    const fy = y + 12 + cellHash(col + 7, row + 1) * 34;
    const petals = [0xff8fc8, 0xb89cff, 0xfff0a0, 0xffb07a, 0x9be8ff];
    drawFlower(g, fx, fy, petals[Math.floor(decor * 97) % petals.length], 2.6);
  } else if (decor < 0.09) {
    drawCrystalCluster(
      g,
      x + 14 + cellHash(col + 1, row + 4) * 34,
      y + 26 + cellHash(col + 4, row + 1) * 22,
      decor > 0.045 ? 0x8f7bff : 0x7fe8ff,
      decor > 0.045 ? 0xc2a8ff : 0x8fe8ff,
    );
  } else if (decor >= 0.09 && decor < 0.17 && row % 2 === 0) {
    drawMushroom(
      g,
      x + 11 + cellHash(col + 6, row + 2) * 40,
      y + 20 + cellHash(col + 3, row + 8) * 28,
      0.75 + cellHash(col, row) * 0.35,
    );
  }
}

function drawCliff(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  cellSize: number,
  elev: number,
  col: number,
  row: number,
): void {
  // Плавный земляной скат-насыпь: трапеция со скошенными боками и мягкими цветами.
  const slopeH = elev + 3;
  const bottomY = y + slopeH;
  const inset = Math.max(6, Math.min(12, Math.round(slopeH * 0.65)));

  const slopePath = () => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + cellSize, y);
    g.lineTo(x + cellSize - inset, bottomY);
    g.lineTo(x + inset, bottomY);
    g.closePath();
  };

  // Основа насыпи.
  slopePath();
  g.fillStyle(CLIFF_BASE, 1);
  g.fillPath();

  // Светлая верхняя половина ската (трава переходит в грунт).
  g.beginPath();
  g.moveTo(x + 1, y);
  g.lineTo(x + cellSize - 1, y);
  g.lineTo(x + cellSize - inset * 0.55, y + slopeH * 0.45);
  g.lineTo(x + inset * 0.55, y + slopeH * 0.45);
  g.closePath();
  g.fillStyle(CLIFF_LIGHT, 0.85);
  g.fillPath();

  // Мягкая тень у подошвы.
  g.beginPath();
  g.moveTo(x + inset * 0.7, y + slopeH * 0.68);
  g.lineTo(x + cellSize - inset * 0.7, y + slopeH * 0.68);
  g.lineTo(x + cellSize - inset, bottomY);
  g.lineTo(x + inset, bottomY);
  g.closePath();
  g.fillStyle(CLIFF_DARK, 0.4);
  g.fillPath();

  // Лёгкие диагональные бороздки вдоль ската.
  const grooves = 2 + Math.floor(cellHash(col, row) * 2);
  for (let k = 0; k < grooves; k++) {
    const t = (k + 1) / (grooves + 1);
    const gx = x + 8 + t * (cellSize - 16) + (cellHash(col * 5 + k, row * 3 - k) - 0.5) * 6;
    const gy = y + 3 + cellHash(col * 9 - k, row * 2 + k) * 3;
    g.lineStyle(1.4, CLIFF_INK, 0.22);
    g.lineBetween(gx, gy, gx + (t - 0.5) * -4, y + slopeH - 2);
  }

  // Камешки в грунте.
  for (let k = 0; k < 2; k++) {
    const rx = x + 12 + cellHash(col * 3 + k, row * 7 + k) * (cellSize - 24);
    const ry = y + 5 + cellHash(col * 9 - k, row * 2 + k) * Math.max(2, slopeH * 0.5);
    g.fillStyle(0xf0c088, 0.65);
    g.fillEllipse(rx, ry, 4.5, 2.8);
    g.lineStyle(1, CLIFF_INK, 0.28);
    g.strokeEllipse(rx, ry, 4.5, 2.8);
  }

  // Мягкая травяная кромка сверху (округлые листочки вместо острых зубцов).
  for (let k = 0; k < 5; k++) {
    const tx = x + 5 + k * ((cellSize - 10) / 4) + (cellHash(col + k, row) - 0.5) * 3;
    const tw = 8 + cellHash(col, row + k) * 3;
    const th = 3.5 + cellHash(col + k * 2, row + k) * 1.8;
    g.fillStyle(CLIFF_GRASS, 1);
    g.fillEllipse(tx, y + 0.5, tw, th + 2);
  }
  g.fillStyle(CLIFF_GRASS_LIGHT, 0.75);
  for (let k = 0; k < 4; k++) {
    const tx = x + 8 + k * ((cellSize - 16) / 3);
    g.fillEllipse(tx, y + 0.2, 5, 2.2);
  }

  // Тонкая мягкая обводка только по бокам и подошве (без жёсткой рамки).
  g.lineStyle(1.5, CLIFF_INK, 0.45);
  g.beginPath();
  g.moveTo(x + 1, y + 1);
  g.lineTo(x + inset, bottomY);
  g.lineTo(x + cellSize - inset, bottomY);
  g.lineTo(x + cellSize - 1, y + 1);
  g.strokePath();
  g.lineStyle(1.2, CLIFF_INK, 0.28);
  g.lineBetween(x + inset * 0.4, bottomY + 1, x + cellSize - inset * 0.4, bottomY + 1);
}

/**
 * Рисует процедурный объёмный рельеф карты в мультяшном фентезийном стиле:
 * яркие платформы травы с обводкой, обрывы-скалы, тропинка с камешками,
 * цветы/грибы/кристаллы. Чисто визуальный слой — геймплей не меняется.
 */
export function drawVolumetricMap(
  scene: Phaser.Scene,
  cellSize: number,
  cols: number,
  rows: number,
  blockedCells: MapCell[],
): void {
  const blocked = new Set(blockedCells.map((c) => cellKey(c.col, c.row)));
  const isBuildable = (col: number, row: number) =>
    col >= 0 &&
    row >= 0 &&
    col < cols &&
    row < rows &&
    !blocked.has(cellKey(col, row));

  // 0. Процедурная текстура-основа (плоские мультяшные оттенки травы/земли).
  buildTerrainTexture(scene, cellSize, cols, rows, blocked);

  const g = scene.add.graphics();
  g.setDepth(1.05);

  // 1. Детали нижнего уровня: клетки тропинки/запретных зон.
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (isBuildable(col, row) || isPondCell(col, row)) continue;
      const x = col * cellSize;
      const y = row * cellSize;
      drawPathDetails(g, x, y, col, row);
    }
  }

  // 2. Мягкие мультяшные тени под приподнятыми платформами.
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (!isBuildable(col, row)) continue;
      const x = col * cellSize;
      const y = row * cellSize;
      const elev = cellElevation(col, row);
      // Тень падает только на дорогу (не на соседнюю травяную платформу).
      if (row + 1 < rows && !isBuildable(col, row + 1) && !isPondCell(col, row + 1)) {
        g.fillStyle(0x1e5a4a, 0.16);
        g.fillRoundedRect(x + 5, y + cellSize + 1, cellSize, elev + 2, 4);
      }
      if (col + 1 < cols && !isBuildable(col + 1, row) && !isPondCell(col + 1, row)) {
        g.fillStyle(0x1e5a4a, 0.12);
        g.fillRect(x + cellSize, y + 6, 3, cellSize);
      }
    }
  }

  // 3. Торцы («обрыв») платформ — только там, где снизу нет такой же платформы.
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (!isBuildable(col, row)) continue;
      if (isBuildable(col, row + 1)) continue;
      if (row + 1 >= rows) continue;
      if (isPondCell(col, row + 1)) continue;
      drawCliff(
        g,
        col * cellSize,
        row * cellSize + cellSize,
        cellSize,
        cellElevation(col, row),
        col,
        row,
      );
    }
  }

  // 4. Верхние грани платформ: обводка по внешнему краю, блики и декор.
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (!isBuildable(col, row)) continue;
      const x = col * cellSize;
      const y = row * cellSize;

      // Внутренний свет сверху-слева.
      g.fillStyle(0xe6ffc2, 0.35);
      g.fillRect(x + 2, y + 2, cellSize - 4, 2.5);
      g.fillStyle(0xffffff, 0.22);
      g.fillRect(x + 2, y + 2, 2.5, cellSize - 4);
      g.fillStyle(0x1e6a4a, 0.1);
      g.fillRect(x + 2, y + cellSize - 5, cellSize - 4, 3);
      g.fillRect(x + cellSize - 5, y + 2, 3, cellSize - 4);

      drawGrassDetails(g, x, y, col, row);

      // Толстая мультяшная обводка там, где платформа граничит с тропинкой/краем.
      const openTop = !isBuildable(col, row - 1);
      const openLeft = !isBuildable(col - 1, row);
      const openRight = !isBuildable(col + 1, row);
      const openBottom = !isBuildable(col, row + 1);
      g.lineStyle(2, INK_GRASS, 0.55);
      if (openTop) g.lineBetween(x + 1, y + 1, x + cellSize - 1, y + 1);
      if (openLeft) g.lineBetween(x + 1, y + 1, x + 1, y + cellSize - 1);
      if (openRight) g.lineBetween(x + cellSize - 1, y + 1, x + cellSize - 1, y + cellSize - 1);
      if (openBottom) {
        g.lineBetween(x + 1, y + cellSize - 1, x + cellSize - 1, y + cellSize - 1);
      }
    }
  }
}
