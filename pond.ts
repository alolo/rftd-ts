import * as Phaser from "phaser";
import { POND_RECT } from "./mapTerrain";
import { FX_ATLAS_KEY } from "./fxAtlas";

const TEX_SCALE = 2;
// Слои пруда выше terrain_grass_overlay (3.65) и ниже грядок/башен (4+ / 5+):
// дно/берег -> тени рыбок -> рыбки -> полупрозрачная вода -> рябь -> искры.
const BED_DEPTH = 3.7;
const SHADOW_DEPTH = 3.71;
const FISH_DEPTH = 3.72;
const SURFACE_DEPTH = 3.74;
const RIPPLE_DEPTH = 3.75;
const SPARKLE_DEPTH = 3.78;

const WATER_INSET = 10;
const WATER_RADIUS = 26;

interface FishSpec {
  sprite: Phaser.GameObjects.Image;
  phase: number;
  speed: number;
  dir: number;
  radiusX: number;
  radiusY: number;
  baseScale: number;
}

interface FishPalette {
  body: string;
  belly: string;
  fin: string;
  stripe: string;
}

const FISH_PALETTES: FishPalette[] = [
  { body: "#ff9f43", belly: "#ffe0ad", fin: "#e8742a", stripe: "#ffd08a" },
  { body: "#4fb7e8", belly: "#cdf1ff", fin: "#2b86b8", stripe: "#a5e2fa" },
  { body: "#f26d6d", belly: "#ffd6c9", fin: "#c94a4a", stripe: "#ffb3a6" },
  { body: "#f7d154", belly: "#fff5c2", fin: "#d4a52c", stripe: "#fff0a0" },
];

function ensureCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
): Phaser.Textures.CanvasTexture | null {
  if (scene.textures.exists(key)) {
    return scene.textures.get(key) as Phaser.Textures.CanvasTexture;
  }
  return scene.textures.createCanvas(key, width, height);
}

function makeSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Контур пруда строго сверху: скруглённые верхние углы и прямые бока до низа карты. */
function tracePondPath(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  inset: number,
  radius: number,
): void {
  const r = Math.max(2, radius - (inset - WATER_INSET) * 0.5);
  ctx.beginPath();
  ctx.moveTo(inset, h);
  ctx.lineTo(inset, inset + r);
  ctx.quadraticCurveTo(inset, inset, inset + r, inset);
  ctx.lineTo(w - inset - r, inset);
  ctx.quadraticCurveTo(w - inset, inset, w - inset, inset + r);
  ctx.lineTo(w - inset, h);
  ctx.closePath();
}

function drawTopDownStone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  light: string,
  outline: string,
): void {
  ctx.beginPath();
  ctx.ellipse(x + 1, y + 1.4, rx * 1.05, ry * 1.05, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(20, 40, 50, 0.22)";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = outline;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x - rx * 0.28, y - ry * 0.3, rx * 0.5, ry * 0.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = light;
  ctx.fill();
}

function drawTopDownStoneRow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  items: Array<[number, number, number]>,
  inWater: boolean,
): void {
  items.forEach(([ox, oy, r], i) => {
    drawTopDownStone(
      ctx,
      cx + ox,
      cy + oy,
      r,
      r * 0.78,
      inWater ? "#63b7d4" : "#c9a27e",
      inWater ? "#b9ecf8" : "#ffe6bf",
      inWater ? "#2f7fa0" : "#6b3f26",
    );
    if (i === 0 && !inWater) {
      // Пучок травы-«звёздочки» сверху на берегу.
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#3f8f55";
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + ox - 6, cy + oy + 1);
        ctx.lineTo(cx + ox - 6 + Math.cos(a) * 6, cy + oy + 1 + Math.sin(a) * 6);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx + ox - 6, cy + oy + 1, 2, 0, Math.PI * 2);
      ctx.fillStyle = "#7fe07a";
      ctx.fill();
    }
  });
}

function buildPondTexture(
  scene: Phaser.Scene,
  key: string,
  layer: "bed" | "surface",
  width: number,
  height: number,
): Phaser.GameObjects.Image | null {
  const texture = ensureCanvasTexture(scene, key, width * TEX_SCALE, height * TEX_SCALE);
  if (!texture) return null;
  const ctx = texture.getContext();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width * TEX_SCALE, height * TEX_SCALE);
  ctx.scale(TEX_SCALE, TEX_SCALE);

  const rand = makeSeededRandom(layer === "bed" ? 4242 : 8181);
  const cx = width / 2;
  const cy = height / 2;
  const waterInset = WATER_INSET;

  if (layer === "bed") {
    // Узкий мягкий береговой кант (мох/влажная земля) поверх сплошного зелёного луга
    tracePondPath(ctx, width, height, 4, WATER_RADIUS + 4);
    ctx.fillStyle = "rgba(42, 110, 68, 0.55)";
    ctx.fill();

    tracePondPath(ctx, width, height, 7, WATER_RADIUS + 2);
    ctx.fillStyle = "#5c8c4a";
    ctx.fill();

    // Вода (вид строго сверху): светлая середина, более насыщенные края.
    ctx.save();
    tracePondPath(ctx, width, height, waterInset, WATER_RADIUS);
    ctx.clip();
    const water = ctx.createLinearGradient(0, 0, width, 0);
    water.addColorStop(0, "#2fa9cf");
    water.addColorStop(0.18, "#49c8e6");
    water.addColorStop(0.5, "#6fe2f6");
    water.addColorStop(0.82, "#49c8e6");
    water.addColorStop(1, "#2fa9cf");
    ctx.fillStyle = water;
    ctx.fillRect(0, 0, width, height);

    // Глубинные пятна и мягкие блики на дне.
    for (let i = 0; i < 18; i++) {
      const px = cx + (rand() - 0.5) * (width - 36);
      const py = 20 + rand() * (height - 34);
      ctx.beginPath();
      ctx.ellipse(px, py, 8 + rand() * 18, 5 + rand() * 11, rand() * 0.8, 0, Math.PI * 2);
      ctx.fillStyle =
        rand() > 0.5 ? "rgba(190, 244, 255, 0.14)" : "rgba(20, 102, 140, 0.12)";
      ctx.fill();
    }

    // Подводные камни (лежат на дне, поэтому приглушённо-голубые).
    drawTopDownStoneRow(ctx, cx - 14, 58, [[-8, 0, 7], [6, 4, 5], [14, -5, 4]], true);
    drawTopDownStoneRow(ctx, cx + 12, 142, [[-5, 0, 6], [7, 5, 4.5]], true);
    drawTopDownStoneRow(ctx, cx - 16, 214, [[0, 0, 6.5], [11, 5, 4]], true);
    drawTopDownStoneRow(ctx, cx + 8, 292, [[-4, 0, 6], [9, -3, 4.5]], true);
    ctx.restore();

    // Камни и травяные розетки на кромке берега.
    drawTopDownStoneRow(ctx, 10, 34, [[0, 0, 3.6]], false);
    drawTopDownStoneRow(ctx, width - 9, 76, [[0, 0, 3.2]], false);
    drawTopDownStoneRow(ctx, 8, 150, [[0, 0, 3.4]], false);
    drawTopDownStoneRow(ctx, width - 8, 246, [[0, 0, 3.1]], false);
    drawTopDownStoneRow(ctx, 9, 306, [[0, 0, 3.3]], false);

    // Чёткий контур воды.
    tracePondPath(ctx, width, height, waterInset, WATER_RADIUS);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "#175e75";
    ctx.stroke();

    tracePondPath(ctx, width, height, 6.5, WATER_RADIUS + 2);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "#245c3c";
    ctx.stroke();
  } else {
    // Поверхность воды: полупрозрачная плёнка поверх рыбок + блики, пена, кувшинки.
    ctx.save();
    tracePondPath(ctx, width, height, waterInset, WATER_RADIUS);
    ctx.clip();

    // Голубоватая дымка — рыбки под ней выглядят под водой.
    ctx.fillStyle = "rgba(70, 196, 228, 0.34)";
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, height * 0.55);
    glow.addColorStop(0, "rgba(220, 252, 255, 0.18)");
    glow.addColorStop(0.6, "rgba(160, 236, 250, 0.06)");
    glow.addColorStop(1, "rgba(40, 150, 190, 0.08)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Горизонтальные блики-рябь (плоские, как на виде сверху).
    ctx.lineCap = "round";
    for (let i = 0; i < 34; i++) {
      const px = cx + (rand() - 0.5) * (width - 40);
      const py = 24 + rand() * (height - 42);
      const w = 5 + rand() * 14;
      ctx.beginPath();
      ctx.moveTo(px - w / 2, py);
      ctx.quadraticCurveTo(px, py - 1.6, px + w / 2, py);
      ctx.lineWidth = 1.3 + rand() * 1.3;
      ctx.strokeStyle =
        rand() > 0.4 ? "rgba(235, 253, 255, 0.42)" : "rgba(190, 244, 255, 0.28)";
      ctx.stroke();
    }

    // Пена у кромки.
    tracePondPath(ctx, width, height, waterInset + 1.6, WATER_RADIUS);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "rgba(240, 254, 255, 0.7)";
    ctx.stroke();
    tracePondPath(ctx, width, height, waterInset + 4.5, WATER_RADIUS);
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = "rgba(220, 250, 255, 0.35)";
    ctx.stroke();
    ctx.restore();

    // Кувшинки сверху: плоские круги с вырезом, прожилками и бликом.
    const pads = [
      { x: cx - 30, y: 56, r: 10 },
      { x: cx + 26, y: 104, r: 8 },
      { x: cx + 34, y: 244, r: 9.5 },
      { x: cx - 28, y: 302, r: 8 },
    ];
    for (const pad of pads) {
      const notch = -0.4 - rand() * 0.7;
      ctx.beginPath();
      ctx.moveTo(pad.x, pad.y);
      ctx.arc(pad.x, pad.y, pad.r, notch + 0.32, notch + Math.PI * 2 - 0.12);
      ctx.closePath();
      ctx.fillStyle = "rgba(18, 78, 58, 0.35)";
      ctx.save();
      ctx.translate(1.2, 1.6);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(pad.x, pad.y);
      ctx.arc(pad.x, pad.y, pad.r, notch + 0.32, notch + Math.PI * 2 - 0.12);
      ctx.closePath();
      ctx.fillStyle = "#3fae62";
      ctx.fill();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = "#1c5f43";
      ctx.stroke();
      // Прожилки и световой сектор.
      ctx.strokeStyle = "rgba(190, 246, 164, 0.65)";
      ctx.lineWidth = 0.8;
      for (let v = 0; v < 4; v++) {
        const a = notch + 0.6 + (v / 4) * (Math.PI * 2 - 1.1);
        ctx.beginPath();
        ctx.moveTo(pad.x, pad.y);
        ctx.lineTo(pad.x + Math.cos(a) * pad.r * 0.82, pad.y + Math.sin(a) * pad.r * 0.82);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(pad.x - pad.r * 0.25, pad.y - pad.r * 0.3, pad.r * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(220, 255, 180, 0.45)";
      ctx.fill();
    }
    // Розовый лотос на одной кувшинке.
    const flower = pads[1];
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(
        flower.x + Math.cos(a) * 3.4,
        flower.y + Math.sin(a) * 3.4,
        3.4,
        2,
        a,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = p % 2 === 0 ? "#ffd1e8" : "#ff9fcf";
      ctx.fill();
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = "rgba(120, 40, 80, 0.55)";
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(flower.x, flower.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe36e";
    ctx.fill();
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  texture.refresh();

  return scene.add
    .image(POND_RECT.x, POND_RECT.y, key)
    .setOrigin(0, 0)
    .setDisplaySize(width, height)
    .setDepth(layer === "bed" ? BED_DEPTH : SURFACE_DEPTH);
}

function buildFishTexture(
  scene: Phaser.Scene,
  palette: FishPalette,
  index: number,
): string {
  const key = `fish_${index}`;
  const w = 26;
  const h = 14;
  const texture = ensureCanvasTexture(scene, key, w * TEX_SCALE, h * TEX_SCALE);
  if (!texture) return key;
  const ctx = texture.getContext();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w * TEX_SCALE, h * TEX_SCALE);
  ctx.scale(TEX_SCALE, TEX_SCALE);

  // Вид строго сверху: рыбка смотрит вправо, хвост-вилка слева, плавники по бокам.
  // Хвост.
  ctx.beginPath();
  ctx.moveTo(8.5, 7);
  ctx.lineTo(1.5, 2);
  ctx.quadraticCurveTo(3.4, 7, 1.5, 12);
  ctx.closePath();
  ctx.fillStyle = palette.fin;
  ctx.fill();
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = "rgba(16, 34, 44, 0.65)";
  ctx.stroke();

  // Боковые плавники.
  ctx.fillStyle = palette.fin;
  ctx.beginPath();
  ctx.moveTo(12, 3.6);
  ctx.quadraticCurveTo(14, 0.4, 18.5, 3.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, 10.4);
  ctx.quadraticCurveTo(14, 13.6, 18.5, 10.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Тело.
  const body = ctx.createLinearGradient(0, 2.5, 0, 11.5);
  body.addColorStop(0, palette.fin);
  body.addColorStop(0.3, palette.body);
  body.addColorStop(0.7, palette.body);
  body.addColorStop(1, palette.belly);
  ctx.beginPath();
  ctx.ellipse(15, 7, 7.6, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = "rgba(16, 34, 44, 0.7)";
  ctx.stroke();

  // Полоска вдоль спины (плавник-гребень).
  ctx.beginPath();
  ctx.ellipse(14.5, 7, 4.6, 1.05, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.stripe;
  ctx.globalAlpha = 0.8;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Глазки по бокам головы.
  for (const ey of [4.6, 9.4]) {
    ctx.beginPath();
    ctx.arc(19.4, ey, 1.25, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(19.7, ey, 0.65, 0, Math.PI * 2);
    ctx.fillStyle = "#101820";
    ctx.fill();
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  texture.refresh();
  return key;
}

function buildParticleTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists("p_mote")) return;
  const texture = scene.textures.createCanvas("p_mote", 16, 16);
  if (!texture) return;
  const ctx = texture.getContext();
  const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.65)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 16, 16);
  texture.refresh();
}

export interface PondController {
  update(time: number, delta: number): void;
}

/**
 * Водоём под магазином улучшений: вид строго сверху, размер и позиция точно как
 * на исходной карте. Рыбки плавают ПОД полупрозрачной поверхностью воды.
 */
export function createPond(scene: Phaser.Scene, _cellSize: number): PondController {
  const width = POND_RECT.width;
  const height = POND_RECT.height;
  const originX = POND_RECT.x;
  const originY = POND_RECT.y;
  const worldCx = originX + width / 2;
  const worldCy = originY + height / 2;

  // Дно и берег.
  buildPondTexture(scene, "pond_bed", "bed", width, height);

  // Рыбки — ниже слоя поверхности.
  const fish: FishSpec[] = [];
  const fishShadows: Phaser.GameObjects.Image[] = [];
  const fishRipples: Phaser.GameObjects.Image[] = [];
  const fishCount = 7;
  const innerRx = width / 2 - 24;
  const innerRy = height / 2 - 34;
  for (let i = 0; i < fishCount; i++) {
    const palette = FISH_PALETTES[i % FISH_PALETTES.length];
    const key = buildFishTexture(scene, palette, i % FISH_PALETTES.length);
    const sprite = scene.add.image(worldCx, worldCy, key).setDepth(FISH_DEPTH);
    const baseScale = 0.68 + (i % 3) * 0.12;
    sprite.setScale(baseScale);
    sprite.setTint(0xb4ecff);
    sprite.setAlpha(0.82);

    const sh = scene.add
      .image(worldCx, worldCy, FX_ATLAS_KEY, "pond_shadow")
      .setDepth(SHADOW_DEPTH)
      .setScale(baseScale);
    fishShadows.push(sh);

    const rp = scene.add
      .image(worldCx, worldCy, FX_ATLAS_KEY, "pond_ripple")
      .setDepth(RIPPLE_DEPTH);
    fishRipples.push(rp);

    const factor = 0.42 + ((i * 37) % 45) / 100;
    fish.push({
      sprite,
      phase: (i / fishCount) * Math.PI * 2 + i * 0.7,
      speed: 0.3 + ((i * 13) % 17) / 62,
      dir: i % 2 === 0 ? 1 : -1,
      radiusX: innerRx * factor,
      radiusY: innerRy * factor,
      baseScale,
    });
  }

  // Полупрозрачная вода, блики, пена и кувшинки — поверх рыбок.
  buildPondTexture(scene, "pond_surface", "surface", width, height);

  const glares: Phaser.GameObjects.Image[] = [];
  for (let k = 0; k < 4; k++) {
    glares.push(
      scene.add
        .image(worldCx, worldCy, FX_ATLAS_KEY, "pond_glare")
        .setDepth(RIPPLE_DEPTH),
    );
  }
  const bubbles: Phaser.GameObjects.Image[] = [];
  for (let b = 0; b < 3; b++) {
    bubbles.push(
      scene.add
        .image(worldCx, worldCy, FX_ATLAS_KEY, "pond_bubble")
        .setDepth(RIPPLE_DEPTH),
    );
  }

  // GPU-частицы: пыльца/светлячки над всей картой (облегчённый лимит для мобильных).
  buildParticleTexture(scene);
  const mapW = scene.scale.width;
  const mapH = scene.scale.height;
  const motes = scene.add.particles(0, 0, "p_mote", {
    x: { min: 0, max: mapW },
    y: { min: 0, max: mapH },
    lifespan: { min: 5500, max: 9500 },
    speedX: { min: -14, max: 22 },
    speedY: { min: -22, max: -4 },
    scale: { start: 0.42, end: 0.08 },
    alpha: { start: 0.55, end: 0 },
    quantity: 1,
    frequency: 420,
    blendMode: "ADD",
    tint: [0xfff4c2, 0xd6ecac, 0xb2e8ff],
    maxAliveParticles: 24,
  });
  motes.setDepth(3.85);

  // GPU-частицы: искры и блики на поверхности пруда (над водной плёнкой).
  const sparkles = scene.add.particles(worldCx, worldCy, "p_mote", {
    x: { min: -Math.floor(width / 2 - 26), max: Math.floor(width / 2 - 26) },
    y: { min: -Math.floor(height / 2 - 30), max: Math.floor(height / 2 - 30) },
    lifespan: { min: 900, max: 2200 },
    speedX: { min: -6, max: 6 },
    speedY: { min: -10, max: -2 },
    scale: { start: 0.12, end: 0.62 },
    alpha: { start: 0.85, end: 0 },
    quantity: 1,
    frequency: 280,
    blendMode: "ADD",
    tint: [0xbfefff, 0xffffff, 0x7fd8ee],
    maxAliveParticles: 12,
  });
  sparkles.setDepth(SPARKLE_DEPTH);

  const update = (time: number) => {
    const t = time / 1000;

    // Медленные плоские блики на воде.
    for (let k = 0; k < 4; k++) {
      const px = worldCx + Math.sin(t * 0.35 + k * 1.7) * (width * 0.12);
      const py = worldCy + Math.sin(t * 0.28 + k * 2.1) * (height * 0.16) + (k - 1.5) * 34;
      const w = 22 + k * 5 + Math.sin(t * 1.1 + k) * 5;
      glares[k]
        .setPosition(px, py)
        .setScale(w / 34, 0.85)
        .setAlpha(0.5 + 0.25 * Math.sin(t * 0.9 + k));
    }

    // Плоские пузырьки, поднимающиеся к поверхности.
    for (let b = 0; b < 3; b++) {
      const prog = ((t * 0.18 + b * 0.37) % 1 + 1) % 1;
      const bx = worldCx + Math.sin(t * 0.6 + b * 2.2) * (width * 0.2) + (b - 1) * 18;
      const by = worldCy + (1 - prog * 2) * (height * 0.28);
      const r = 1.6 + prog * 2.4;
      bubbles[b]
        .setPosition(bx, by)
        .setScale(r / 4)
        .setAlpha((1 - prog) * 0.7);
    }

    // Рыбки плавают по эллиптическим траекториям под водой.
    for (let i = 0; i < fish.length; i++) {
      const f = fish[i];
      const theta = f.phase + t * f.speed * f.dir;
      const ax = f.radiusX * (1 + 0.07 * Math.sin(t * 0.43 + f.phase * 2));
      const px = worldCx + Math.cos(theta) * ax;
      const py = worldCy + Math.sin(theta) * f.radiusY + Math.sin(t * 0.8 + f.phase) * 2;
      const vx = -Math.sin(theta) * ax * f.speed * f.dir;
      const vy = Math.cos(theta) * f.radiusY * f.speed * f.dir;
      const angle = Math.atan2(vy, vx);

      f.sprite.setPosition(px, py);
      f.sprite.setRotation(angle);
      f.sprite.setScale(
        f.baseScale * (1 + 0.07 * Math.sin(t * 10 + f.phase * 3)),
        f.baseScale * (1 + 0.02 * Math.sin(t * 10 + f.phase * 3)),
      );

      fishShadows[i].setPosition(px + 2.2, py + 2.8);
      const rippleScale = (20 + 4 * Math.sin(t * 2.2 + f.phase)) / 24;
      fishRipples[i].setPosition(px, py).setScale(rippleScale);
    }
  };

  update(scene.time.now);
  return {
    update: (time: number, _delta: number) => update(time),
  };
}
