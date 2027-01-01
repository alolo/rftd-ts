import * as Phaser from "phaser";
import type { MapCell } from "./config/mapData";
import { CtxGraphics } from "./fxAtlas";

/** Насколько пикселей «приподняты» травяные плато над тропинкой. */
export const MAP_ELEVATION_PX = 11;

/** Клетки водоёма под магазином улучшений (совпадают с водой на исходной карте). */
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

/** Непроходимые постройки/пруд, которые стоят на зелёном плато, а не на коричневой дороге. */
function isPlateauFeatureCell(col: number, row: number): boolean {
  if (isPondCell(col, row)) return true;
  // Магазин улучшений (22..24, 6..7) и Энциклопедия (23, 2)
  if (col >= 22 && col <= 24 && (row === 6 || row === 7)) return true;
  if (col === 23 && row === 2) return true;
  return false;
}

const TERRAIN_TEXTURE_KEY = "volumetric_terrain_v3";
const GRASS_OVERLAY_TEXTURE_KEY = "terrain_grass_overlay";

const INK_GRASS = 0x2a7a5a;
const INK_PATH = 0x5a3020;

function cellKey(col: number, row: number): string {
  return `${col},${row}`;
}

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

function clamp255(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function cornerWedge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cellSize: number,
  r: number,
  corner: "nw" | "ne" | "se" | "sw",
): void {
  ctx.beginPath();
  if (corner === "nw") {
    ctx.moveTo(x, y);
    ctx.lineTo(x + r, y);
    ctx.arc(x + r, y + r, r, -Math.PI / 2, Math.PI, true);
  } else if (corner === "ne") {
    ctx.moveTo(x + cellSize, y);
    ctx.lineTo(x + cellSize, y + r);
    ctx.arc(x + cellSize - r, y + r, r, 0, -Math.PI / 2, true);
  } else if (corner === "se") {
    ctx.moveTo(x + cellSize, y + cellSize);
    ctx.lineTo(x + cellSize - r, y + cellSize);
    ctx.arc(x + cellSize - r, y + cellSize - r, r, Math.PI / 2, 0, true);
  } else {
    ctx.moveTo(x, y + cellSize);
    ctx.lineTo(x, y + cellSize - r);
    ctx.arc(x + r, y + cellSize - r, r, Math.PI, Math.PI / 2, true);
  }
  ctx.closePath();
  ctx.fill();
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function disposeCanvas(c: HTMLCanvasElement): void {
  c.width = 0;
  c.height = 0;
}

function tintMask(
  mask: HTMLCanvasElement,
  color: string,
): HTMLCanvasElement {
  const out = makeCanvas(mask.width, mask.height);
  const ctx = out.getContext("2d")!;
  ctx.drawImage(mask, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.globalCompositeOperation = "source-over";
  return out;
}

/**
 * Генерирует world-space текстуру без клеточной сетки (масштаб 1:4 + сглаживание).
 */
function buildNoiseLayer(
  w: number,
  h: number,
  baseRgb: [number, number, number],
  amp: number,
  scale1: number,
  scale2: number,
  seed1: number,
  seed2: number,
): HTMLCanvasElement {
  const nw = Math.ceil(w / 4);
  const nh = Math.ceil(h / 4);
  const small = makeCanvas(nw, nh);
  const sCtx = small.getContext("2d")!;
  const img = sCtx.createImageData(nw, nh);
  const data = img.data;

  let idx = 0;
  for (let py = 0; py < nh; py++) {
    const wy = py * 4;
    for (let px = 0; px < nw; px++) {
      const wx = px * 4;
      const n =
        valueNoise(wx * scale1, wy * scale1, seed1) * 0.7 +
        valueNoise(wx * scale2, wy * scale2, seed2) * 0.3;
      const delta = (n - 0.5) * 2 * amp;
      data[idx++] = clamp255(baseRgb[0] + delta * 0.85);
      data[idx++] = clamp255(baseRgb[1] + delta);
      data[idx++] = clamp255(baseRgb[2] + delta * 0.7);
      data[idx++] = 255;
    }
  }
  sCtx.putImageData(img, 0, 0);

  const out = makeCanvas(w, h);
  const oCtx = out.getContext("2d")!;
  oCtx.imageSmoothingEnabled = true;
  oCtx.drawImage(small, 0, 0, w, h);
  disposeCanvas(small);
  return out;
}

function buildTerrainTextures(
  scene: Phaser.Scene,
  cellSize: number,
  cols: number,
  rows: number,
  isRoadCell: (c: number, r: number) => boolean,
): void {
  const worldW = cols * cellSize; // 1600
  const worldH = rows * cellSize; // 896
  const pad = cellSize; // 64 px буфер по краям для корректного скругления и обрывов
  const fullW = worldW + pad * 2; // 1728
  const fullH = worldH + pad * 2; // 1024

  // С учётом 1-клеточного буфера по краям экрана:
  // Вход/выход дороги на верхней кромке (row = -1) и примыкание дороги к нижнему краю (row = rows)
  // продолжаем наружу, чтобы на краю экрана не рисовался лишний бортик.
  const isPlateau = (c: number, r: number): boolean => {
    if (c >= 0 && c < cols && r >= 0 && r < rows) {
      return !isRoadCell(c, r);
    }
    if (r === -1 && (c === 2 || c === 3 || c === 8 || c === 9)) {
      return false;
    }
    if (r === rows && c >= 0 && c < cols && isRoadCell(c, rows - 1)) {
      return false;
    }
    return true;
  };

  // 1. Единый силуэт плато со скруглёнными внешними и внутренними углами
  const plateauMask = makeCanvas(fullW, fullH);
  const mCtx = plateauMask.getContext("2d")!;
  mCtx.fillStyle = "#ffffff";

  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      if (isPlateau(c, r)) {
        mCtx.fillRect((c + 1) * cellSize, (r + 1) * cellSize, cellSize, cellSize);
      }
    }
  }

  const cornerR = 14;
  // Выпуклые углы вырезаем
  mCtx.globalCompositeOperation = "destination-out";
  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      if (!isPlateau(c, r)) continue;
      const x = (c + 1) * cellSize;
      const y = (r + 1) * cellSize;
      const n = isPlateau(c, r - 1);
      const s = isPlateau(c, r + 1);
      const w = isPlateau(c - 1, r);
      const e = isPlateau(c + 1, r);
      if (!n && !w) cornerWedge(mCtx, x, y, cellSize, cornerR, "nw");
      if (!n && !e) cornerWedge(mCtx, x, y, cellSize, cornerR, "ne");
      if (!s && !e) cornerWedge(mCtx, x, y, cellSize, cornerR, "se");
      if (!s && !w) cornerWedge(mCtx, x, y, cellSize, cornerR, "sw");
    }
  }

  // Вогнутые углы дорисовываем
  mCtx.globalCompositeOperation = "source-over";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (isPlateau(c, r)) continue;
      const x = (c + 1) * cellSize;
      const y = (r + 1) * cellSize;
      const n = isPlateau(c, r - 1);
      const s = isPlateau(c, r + 1);
      const w = isPlateau(c - 1, r);
      const e = isPlateau(c + 1, r);
      if (n && w && isPlateau(c - 1, r - 1)) cornerWedge(mCtx, x, y, cellSize, cornerR, "nw");
      if (n && e && isPlateau(c + 1, r - 1)) cornerWedge(mCtx, x, y, cellSize, cornerR, "ne");
      if (s && e && isPlateau(c + 1, r + 1)) cornerWedge(mCtx, x, y, cellSize, cornerR, "se");
      if (s && w && isPlateau(c - 1, r + 1)) cornerWedge(mCtx, x, y, cellSize, cornerR, "sw");
    }
  }

  // 2. Однородная коричневая дорога (world-space)
  const terrainCanvas = buildNoiseLayer(
    fullW,
    fullH,
    [206, 152, 94],
    14,
    0.009,
    0.032,
    23,
    31,
  );
  const tCtx = terrainCanvas.getContext("2d")!;

  // 3. Контактный AO и падающая тень от плато на дорогу
  const darkShadowMask = tintMask(plateauMask, "#281308");
  tCtx.save();
  tCtx.globalAlpha = 0.065;
  const aoOffsets: [number, number][] = [
    [-3, 0],
    [3, 0],
    [0, -3],
    [0, 3],
    [-2.5, -2.5],
    [2.5, 2.5],
    [-2.5, 2.5],
    [2.5, -2.5],
  ];
  for (const [ox, oy] of aoOffsets) {
    tCtx.drawImage(darkShadowMask, ox, oy);
  }
  // Направленная тень от высоты плато (свет сверху-слева -> тень вниз-вправо)
  tCtx.globalAlpha = 0.22;
  tCtx.drawImage(darkShadowMask, 3, MAP_ELEVATION_PX + 2);
  tCtx.globalAlpha = 0.11;
  tCtx.drawImage(darkShadowMask, 5, MAP_ELEVATION_PX + 5);
  tCtx.restore();
  disposeCanvas(darkShadowMask);

  // 4. Земляные бортики и южный обрыв (делают перепад высоты читаемым со всех 4 сторон)
  const rimMask = tintMask(plateauMask, "#6d452b");
  const cliffLayer = makeCanvas(fullW, fullH);
  const clCtx = cliffLayer.getContext("2d")!;

  // Боковые скосы слева, справа и небольшой задний бортик сверху
  clCtx.drawImage(rimMask, -3, 0);
  clCtx.drawImage(rimMask, 3, 0);
  clCtx.drawImage(rimMask, 0, -2.5);

  // Вертикальный южный обрыв с градиентом глубины (сверху светлее, к дороге темнее)
  const cliffMidMask = tintMask(plateauMask, "#9b6440");
  const cliffDarkMask = tintMask(plateauMask, "#73462c");
  const cliffOutlineMask = tintMask(plateauMask, "#4c2a1b");
  clCtx.drawImage(cliffOutlineMask, 0, MAP_ELEVATION_PX + 1);
  for (let dy = MAP_ELEVATION_PX; dy >= 6; dy -= 2) {
    clCtx.drawImage(cliffDarkMask, 0, dy);
  }
  for (let dy = 5; dy >= 1; dy -= 2) {
    clCtx.drawImage(cliffMidMask, 0, dy);
  }
  // Лёгкая тень прямо под травяным краем на южном обрыве
  clCtx.save();
  clCtx.globalAlpha = 0.3;
  clCtx.drawImage(rimMask, 0, 3);
  clCtx.restore();

  disposeCanvas(rimMask);
  disposeCanvas(cliffMidMask);
  disposeCanvas(cliffDarkMask);
  disposeCanvas(cliffOutlineMask);

  // 5. Верхняя травяная плоскость (единое мягкое зелёное полотно)
  const grassTopCanvas = buildNoiseLayer(
    fullW,
    fullH,
    [84, 198, 108],
    13,
    0.007,
    0.025,
    11,
    47,
  );
  const gCtx = grassTopCanvas.getContext("2d")!;

  // Лёгкая живая фактура луга (мягкие пятна без привязки к клеткам)
  gCtx.save();
  for (let i = 0; i < 240; i++) {
    const px = hash2(i, 1, 91) * fullW;
    const py = hash2(i, 2, 97) * fullH;
    const rx = 18 + hash2(i, 3, 101) * 32;
    const ry = 12 + hash2(i, 4, 103) * 20;
    gCtx.fillStyle =
      i % 2 === 0 ? "rgba(130, 230, 120, 0.14)" : "rgba(52, 162, 96, 0.12)";
    gCtx.beginPath();
    gCtx.ellipse(px, py, rx, ry, hash2(i, 5, 107) * Math.PI, 0, Math.PI * 2);
    gCtx.fill();
  }
  gCtx.restore();

  // Обрезаем траву по единой маске плато
  gCtx.globalCompositeOperation = "destination-in";
  gCtx.drawImage(plateauMask, 0, 0);
  gCtx.globalCompositeOperation = "source-over";

  // Светотеневые фаски и обводка СТРОГО по внешнему контуру плато (0 швов внутри!)
  const edgeMask = makeCanvas(fullW, fullH);
  const eCtx = edgeMask.getContext("2d")!;

  // 5a. Светлая фаска на северной и западной кромках (плато освещено сверху-слева)
  eCtx.clearRect(0, 0, fullW, fullH);
  eCtx.drawImage(plateauMask, 0, 0);
  eCtx.globalCompositeOperation = "destination-out";
  eCtx.drawImage(plateauMask, 3.5, 3.5);
  eCtx.globalCompositeOperation = "source-in";
  eCtx.fillStyle = "rgba(225, 255, 165, 0.44)";
  eCtx.fillRect(0, 0, fullW, fullH);
  eCtx.globalCompositeOperation = "source-over";
  gCtx.drawImage(edgeMask, 0, 0);

  // 5b. Затенённая фаска на южной и восточной кромках
  eCtx.clearRect(0, 0, fullW, fullH);
  eCtx.drawImage(plateauMask, 0, 0);
  eCtx.globalCompositeOperation = "destination-out";
  eCtx.drawImage(plateauMask, -2.5, -2.5);
  eCtx.globalCompositeOperation = "source-in";
  eCtx.fillStyle = "rgba(20, 82, 44, 0.28)";
  eCtx.fillRect(0, 0, fullW, fullH);
  eCtx.globalCompositeOperation = "source-over";
  gCtx.drawImage(edgeMask, 0, 0);

  // 5c. Чёткая мультяшная обводка по всему внешнему контуру плато
  eCtx.clearRect(0, 0, fullW, fullH);
  eCtx.drawImage(plateauMask, 0, 0);
  eCtx.globalCompositeOperation = "destination-out";
  // Вырезаем внутреннюю часть (пересечение со сдвигами +-1.5 px)
  const innerMask = makeCanvas(fullW, fullH);
  const iCtx = innerMask.getContext("2d")!;
  iCtx.drawImage(plateauMask, 0, 0);
  for (const [ox, oy] of [
    [-1.6, 0],
    [1.6, 0],
    [0, -1.6],
    [0, 1.6],
  ]) {
    iCtx.globalCompositeOperation = "destination-in";
    iCtx.drawImage(plateauMask, ox, oy);
  }
  eCtx.drawImage(innerMask, 0, 0);
  eCtx.globalCompositeOperation = "source-in";
  eCtx.fillStyle = "rgba(32, 108, 76, 0.62)";
  eCtx.fillRect(0, 0, fullW, fullH);
  eCtx.globalCompositeOperation = "source-over";
  gCtx.drawImage(edgeMask, 0, 0);

  disposeCanvas(innerMask);
  disposeCanvas(edgeMask);
  disposeCanvas(plateauMask);

  // Декор луга и детали дороги запекаем прямо на канвасы (0 Graphics-объектов в кадре)
  const gRoad = new CtxGraphics(tCtx, pad, pad);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (!isRoadCell(col, row)) continue;
      drawPathDetails(gRoad, col * cellSize, row * cellSize, col, row);
    }
  }
  const gDecor = new CtxGraphics(gCtx, pad, pad);
  drawOrganicMeadowDecor(gDecor, worldW, worldH, cellSize, isRoadCell);

  // Склеиваем обрывы и траву на базовый террейн
  tCtx.drawImage(cliffLayer, 0, 0);
  tCtx.drawImage(grassTopCanvas, 0, 0);

  // 6. Запекаем основной CanvasTexture (1600x896)
  const baseTex = scene.textures.exists(TERRAIN_TEXTURE_KEY)
    ? (scene.textures.get(TERRAIN_TEXTURE_KEY) as Phaser.Textures.CanvasTexture)
    : scene.textures.createCanvas(TERRAIN_TEXTURE_KEY, worldW, worldH);
  if (baseTex) {
    const bCtx = baseTex.getContext();
    bCtx.clearRect(0, 0, worldW, worldH);
    bCtx.drawImage(terrainCanvas, pad, pad, worldW, worldH, 0, 0, worldW, worldH);
    baseTex.refresh();
    scene.add
      .image(0, 0, TERRAIN_TEXTURE_KEY)
      .setOrigin(0, 0)
      .setDepth(1);
  }

  // 7. Запекаем консистентный terrain_grass_overlay (обрывы + трава) для маскирования groundZones без FBO
  const overlayTex = scene.textures.exists(GRASS_OVERLAY_TEXTURE_KEY)
    ? (scene.textures.get(GRASS_OVERLAY_TEXTURE_KEY) as Phaser.Textures.CanvasTexture)
    : scene.textures.createCanvas(GRASS_OVERLAY_TEXTURE_KEY, worldW, worldH);
  if (overlayTex) {
    const oCtx = overlayTex.getContext();
    oCtx.clearRect(0, 0, worldW, worldH);
    oCtx.drawImage(cliffLayer, pad, pad, worldW, worldH, 0, 0, worldW, worldH);
    oCtx.drawImage(grassTopCanvas, pad, pad, worldW, worldH, 0, 0, worldW, worldH);
    overlayTex.refresh();
    scene.add
      .image(0, 0, GRASS_OVERLAY_TEXTURE_KEY)
      .setOrigin(0, 0)
      .setDepth(3.65);
  }

  disposeCanvas(cliffLayer);
  disposeCanvas(grassTopCanvas);
  disposeCanvas(terrainCanvas);
}

function drawCartoonStone(
  g: CtxGraphics,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: number,
  light: number,
  ink: number,
): void {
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
  g: CtxGraphics,
  x: number,
  y: number,
  col: number,
  row: number,
): void {
  const h = cellHash(col, row);
  const pebbles = 1 + Math.floor(h * 2);
  for (let k = 0; k < pebbles; k++) {
    const px = x + 12 + cellHash(col * 11 + k, row * 5 + k) * 40;
    const py = y + 16 + cellHash(col * 5 - k, row * 17 + k) * 34;
    const r = 2.2 + cellHash(col + k * 3, row + k) * 2.4;
    drawCartoonStone(g, px, py, r * 1.15, r * 0.82, 0xe7c58f, 0xfff0c8, INK_PATH);
  }
  if (h < 0.08) {
    const cx = x + 16 + cellHash(row + 3, col) * 30;
    const cy = y + 20 + h * 120;
    g.fillStyle(0x7fe8ff, 0.16);
    g.fillCircle(cx, cy, 7);
    g.fillStyle(0x6fdcff, 1);
    g.fillTriangle(cx, cy - 6, cx - 3, cy + 1, cx + 3, cy + 1);
    g.fillStyle(0xe8fbff, 0.9);
    g.fillTriangle(cx, cy - 6, cx - 1, cy - 1, cx + 1, cy - 1);
    g.lineStyle(1.1, 0x245e7a, 0.7);
    g.strokeTriangle(cx, cy - 6, cx - 3, cy + 1, cx + 3, cy + 1);
  }
}

function drawFlower(
  g: CtxGraphics,
  x: number,
  y: number,
  petal: number,
  r: number,
): void {
  g.lineStyle(1.2, 0x1e5c48, 0.45);
  g.lineBetween(x, y + 2, x, y + 6);
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    g.fillStyle(petal, 1);
    g.fillCircle(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.82);
  }
  g.fillStyle(0xffe36e, 1);
  g.fillCircle(x, y, r * 0.7);
}

function drawMushroom(
  g: CtxGraphics,
  x: number,
  y: number,
  scale: number,
): void {
  const s = scale;
  g.fillStyle(0x000000, 0.15);
  g.fillEllipse(x + 1, y + 4 * s, 12 * s, 4.5 * s);
  g.lineStyle(1.4, 0x4a2a22, 0.75);
  g.fillStyle(0xfff2d6, 1);
  g.fillRoundedRect(x - 2 * s, y - 1 * s, 4 * s, 5.5 * s, 2 * s);
  g.strokeRoundedRect(x - 2 * s, y - 1 * s, 4 * s, 5.5 * s, 2 * s);
  g.fillStyle(0xff5f6d, 1);
  g.beginPath();
  g.arc(x, y - 1 * s, 6.5 * s, Math.PI, Math.PI * 2, false);
  g.closePath();
  g.fillPath();
  g.strokePath();
  g.fillStyle(0xffffff, 0.95);
  g.fillCircle(x - 2.5 * s, y - 4 * s, 1.2 * s);
  g.fillCircle(x + 1.5 * s, y - 4.5 * s, 1 * s);
}

function drawOrganicMeadowDecor(
  g: CtxGraphics,
  worldW: number,
  worldH: number,
  cellSize: number,
  isRoadCell: (c: number, r: number) => boolean,
): void {
  // Свободное world-space распределение декора без привязки к сетке клеток
  const isCleanMeadow = (wx: number, wy: number): boolean => {
    const c = Math.floor(wx / cellSize);
    const r = Math.floor(wy / cellSize);
    if (isRoadCell(c, r) || isPlateauFeatureCell(c, r)) return false;
    // Отступаем от краёв с дорогой/прудом на 14 px, чтобы декор не висел над обрывом
    const cL = Math.floor((wx - 14) / cellSize);
    const cR = Math.floor((wx + 14) / cellSize);
    const rT = Math.floor((wy - 14) / cellSize);
    const rB = Math.floor((wy + 14) / cellSize);
    return (
      !isRoadCell(cL, r) &&
      !isRoadCell(cR, r) &&
      !isRoadCell(c, rT) &&
      !isRoadCell(c, rB) &&
      !isPlateauFeatureCell(cL, r) &&
      !isPlateauFeatureCell(cR, r) &&
      !isPlateauFeatureCell(c, rT) &&
      !isPlateauFeatureCell(c, rB)
    );
  };

  for (let i = 0; i < 160; i++) {
    const wx = 16 + hash2(i, 11, 301) * (worldW - 32);
    const wy = 16 + hash2(i, 17, 307) * (worldH - 32);
    if (!isCleanMeadow(wx, wy)) continue;

    const kind = hash2(i, 23, 313);
    if (kind < 0.62) {
      // Мягкие пучки травинок
      g.lineStyle(1.5, 0x8fe87e, 0.72);
      g.lineBetween(wx, wy, wx - 1.5, wy - 4);
      g.lineBetween(wx + 2.5, wy, wx + 3.5, wy - 3.5);
    } else if (kind < 0.88) {
      const petals = [0xff8fc8, 0xb89cff, 0xfff0a0, 0xffb07a, 0x9be8ff];
      drawFlower(g, wx, wy, petals[i % petals.length], 2.4);
    } else if (kind < 0.96) {
      drawMushroom(g, wx, wy, 0.72 + hash2(i, 29, 317) * 0.25);
    } else {
      g.fillStyle(0xfffbe0, 0.85);
      g.fillCircle(wx, wy, 1.5);
    }
  }
}

/**
 * Рисует бесшовное мультяшное плато травы, приподнятое над коричневой дорогой:
 * единые скруглённые острова, 2.5D перепад высоты на всех 4 краях,
 * и зелёный фон под энциклопедией, магазином и прудом.
 */
export function drawVolumetricMap(
  scene: Phaser.Scene,
  cellSize: number,
  cols: number,
  rows: number,
  blockedCells: MapCell[],
): void {
  const blocked = new Set(blockedCells.map((c) => cellKey(c.col, c.row)));
  const isRoadCell = (col: number, row: number) =>
    col >= 0 &&
    row >= 0 &&
    col < cols &&
    row < rows &&
    blocked.has(cellKey(col, row)) &&
    !isPlateauFeatureCell(col, row);

  // Бесшовный террейн + terrain_grass_overlay (уже включают детали дороги и луга)
  buildTerrainTextures(scene, cellSize, cols, rows, isRoadCell);
}
