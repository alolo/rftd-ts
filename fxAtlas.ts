import * as Phaser from "phaser";

export const FX_ATLAS_KEY = "fx_atlas";
export const HP_FONT_KEY = "hp_digits";
const HP_FONT_TEX_KEY = "hp_digits_tex";

const ATLAS_W = 1024;
const ATLAS_H = 1536;

/**
 * Минимальный адаптер Canvas2D под интерфейс Phaser Graphics,
 * чтобы однократно запекать векторные снаряды/эффекты в общий атлас.
 */
export class CtxGraphics {
  private ctx: CanvasRenderingContext2D;
  private ox: number;
  private oy: number;
  private fillCss = "#ffffff";
  private fillA = 1;
  private strokeCss = "#ffffff";
  private strokeA = 1;
  private lineW = 1;

  constructor(ctx: CanvasRenderingContext2D, ox: number, oy: number) {
    this.ctx = ctx;
    this.ox = ox;
    this.oy = oy;
  }

  private toCss(color: number): string {
    return "#" + (color & 0xffffff).toString(16).padStart(6, "0");
  }

  public fillStyle(color: number, alpha = 1) {
    this.fillCss = this.toCss(color);
    this.fillA = alpha;
    return this;
  }

  public lineStyle(lineWidth: number, color: number, alpha = 1) {
    this.lineW = lineWidth;
    this.strokeCss = this.toCss(color);
    this.strokeA = alpha;
    return this;
  }

  public beginPath() {
    this.ctx.beginPath();
    return this;
  }

  public moveTo(x: number, y: number) {
    this.ctx.moveTo(this.ox + x, this.oy + y);
    return this;
  }

  public lineTo(x: number, y: number) {
    this.ctx.lineTo(this.ox + x, this.oy + y);
    return this;
  }

  public arc(
    x: number,
    y: number,
    radius: number,
    startAngle: number,
    endAngle: number,
    anticlockwise = false,
  ) {
    this.ctx.arc(
      this.ox + x,
      this.oy + y,
      radius,
      startAngle,
      endAngle,
      anticlockwise,
    );
    return this;
  }

  public closePath() {
    this.ctx.closePath();
    return this;
  }

  public fillPath() {
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.fillA;
    c.fillStyle = this.fillCss;
    c.fill();
    c.restore();
    return this;
  }

  public strokePath() {
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.strokeA;
    c.strokeStyle = this.strokeCss;
    c.lineWidth = this.lineW;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.stroke();
    c.restore();
    return this;
  }

  public fillCircle(x: number, y: number, r: number) {
    if (r <= 0) return this;
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.fillA;
    c.fillStyle = this.fillCss;
    c.beginPath();
    c.arc(this.ox + x, this.oy + y, r, 0, Math.PI * 2);
    c.fill();
    c.restore();
    return this;
  }

  public strokeCircle(x: number, y: number, r: number) {
    if (r <= 0) return this;
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.strokeA;
    c.strokeStyle = this.strokeCss;
    c.lineWidth = this.lineW;
    c.beginPath();
    c.arc(this.ox + x, this.oy + y, r, 0, Math.PI * 2);
    c.stroke();
    c.restore();
    return this;
  }

  public fillEllipse(x: number, y: number, w: number, h: number) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.fillA;
    c.fillStyle = this.fillCss;
    c.beginPath();
    c.ellipse(
      this.ox + x,
      this.oy + y,
      Math.abs(w) / 2,
      Math.abs(h) / 2,
      0,
      0,
      Math.PI * 2,
    );
    c.fill();
    c.restore();
    return this;
  }

  public strokeEllipse(x: number, y: number, w: number, h: number) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.strokeA;
    c.strokeStyle = this.strokeCss;
    c.lineWidth = this.lineW;
    c.beginPath();
    c.ellipse(
      this.ox + x,
      this.oy + y,
      Math.abs(w) / 2,
      Math.abs(h) / 2,
      0,
      0,
      Math.PI * 2,
    );
    c.stroke();
    c.restore();
    return this;
  }

  public fillRect(x: number, y: number, w: number, h: number) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.fillA;
    c.fillStyle = this.fillCss;
    c.fillRect(this.ox + x, this.oy + y, w, h);
    c.restore();
    return this;
  }

  public fillRoundedRect(x: number, y: number, w: number, h: number, r: number) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.fillA;
    c.fillStyle = this.fillCss;
    this.traceRoundRect(x, y, w, h, r);
    c.fill();
    c.restore();
    return this;
  }

  public strokeRoundedRect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.strokeA;
    c.strokeStyle = this.strokeCss;
    c.lineWidth = this.lineW;
    this.traceRoundRect(x, y, w, h, r);
    c.stroke();
    c.restore();
    return this;
  }

  private traceRoundRect(x: number, y: number, w: number, h: number, r: number) {
    const c = this.ctx;
    const rx = Math.min(r, w / 2, h / 2);
    const x0 = this.ox + x;
    const y0 = this.oy + y;
    c.beginPath();
    c.moveTo(x0 + rx, y0);
    c.lineTo(x0 + w - rx, y0);
    c.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + rx);
    c.lineTo(x0 + w, y0 + h - rx);
    c.quadraticCurveTo(x0 + w, y0 + h, x0 + w - rx, y0 + h);
    c.lineTo(x0 + rx, y0 + h);
    c.quadraticCurveTo(x0, y0 + h, x0, y0 + h - rx);
    c.lineTo(x0, y0 + rx);
    c.quadraticCurveTo(x0, y0, x0 + rx, y0);
    c.closePath();
  }

  public fillTriangle(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
  ) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.fillA;
    c.fillStyle = this.fillCss;
    c.beginPath();
    c.moveTo(this.ox + x1, this.oy + y1);
    c.lineTo(this.ox + x2, this.oy + y2);
    c.lineTo(this.ox + x3, this.oy + y3);
    c.closePath();
    c.fill();
    c.restore();
    return this;
  }

  public strokeTriangle(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
  ) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.strokeA;
    c.strokeStyle = this.strokeCss;
    c.lineWidth = this.lineW;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(this.ox + x1, this.oy + y1);
    c.lineTo(this.ox + x2, this.oy + y2);
    c.lineTo(this.ox + x3, this.oy + y3);
    c.closePath();
    c.stroke();
    c.restore();
    return this;
  }

  public fillPoints(pts: Array<{ x: number; y: number }>) {
    if (pts.length < 3) return this;
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.fillA;
    c.fillStyle = this.fillCss;
    c.beginPath();
    c.moveTo(this.ox + pts[0].x, this.oy + pts[0].y);
    for (let i = 1; i < pts.length; i++) c.lineTo(this.ox + pts[i].x, this.oy + pts[i].y);
    c.closePath();
    c.fill();
    c.restore();
    return this;
  }

  public strokePoints(pts: Array<{ x: number; y: number }>) {
    if (pts.length < 2) return this;
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.strokeA;
    c.strokeStyle = this.strokeCss;
    c.lineWidth = this.lineW;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(this.ox + pts[0].x, this.oy + pts[0].y);
    for (let i = 1; i < pts.length; i++) c.lineTo(this.ox + pts[i].x, this.oy + pts[i].y);
    c.closePath();
    c.stroke();
    c.restore();
    return this;
  }

  public lineBetween(x1: number, y1: number, x2: number, y2: number) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = this.strokeA;
    c.strokeStyle = this.strokeCss;
    c.lineWidth = this.lineW;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(this.ox + x1, this.oy + y1);
    c.lineTo(this.ox + x2, this.oy + y2);
    c.stroke();
    c.restore();
    return this;
  }

  public clear() {
    return this;
  }
}

export interface FxAtlasPacker {
  alloc(
    name: string,
    w: number,
    h: number,
    draw: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void,
  ): void;
}

const scenePools = new WeakMap<Phaser.Scene, Phaser.GameObjects.Image[]>();
const critTextPools = new WeakMap<Phaser.Scene, Phaser.GameObjects.BitmapText[]>();
const MAX_POOL_SIZE = 320;
const MAX_CRIT_POOL = 64;

function getPool(scene: Phaser.Scene): Phaser.GameObjects.Image[] {
  let pool = scenePools.get(scene);
  if (!pool) {
    pool = [];
    scenePools.set(scene, pool);
    scene.events.once("shutdown", () => {
      pool!.length = 0;
    });
    scene.events.once("destroy", () => {
      pool!.length = 0;
    });
  }
  return pool;
}

function getCritPool(scene: Phaser.Scene): Phaser.GameObjects.BitmapText[] {
  let pool = critTextPools.get(scene);
  if (!pool) {
    pool = [];
    critTextPools.set(scene, pool);
    scene.events.once("shutdown", () => {
      pool!.length = 0;
    });
    scene.events.once("destroy", () => {
      pool!.length = 0;
    });
  }
  return pool;
}

export function acquireCritText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size: number,
  tint: number,
): Phaser.GameObjects.BitmapText {
  const pool = getCritPool(scene);
  let obj: Phaser.GameObjects.BitmapText | undefined;
  while (pool.length > 0) {
    const candidate = pool.pop()!;
    if (candidate.scene && !candidate.scene.sys.isDestroyed) {
      obj = candidate;
      break;
    }
  }
  if (obj) {
    obj
      .setPosition(x, y)
      .setText(text)
      .setFontSize(size)
      .setTint(tint)
      .setOrigin(0.5)
      .setScale(1)
      .setAlpha(1)
      .setDepth(20)
      .setActive(true)
      .setVisible(true);
    return obj;
  }
  return scene.add
    .bitmapText(x, y, HP_FONT_KEY, text, size)
    .setOrigin(0.5)
    .setTint(tint)
    .setDepth(20);
}

export function releaseCritText(
  scene: Phaser.Scene,
  obj: Phaser.GameObjects.BitmapText | null | undefined,
): void {
  if (!obj || !obj.scene) return;
  scene.tweens.killTweensOf(obj);
  const pool = getCritPool(scene);
  if (pool.length < MAX_CRIT_POOL) {
    obj.setVisible(false);
    obj.setActive(false);
    pool.push(obj);
  } else {
    obj.destroy();
  }
}

export function acquireFxImage(
  scene: Phaser.Scene,
  frame: string,
  x: number,
  y: number,
  depth: number,
): Phaser.GameObjects.Image {
  const pool = getPool(scene);
  let img: Phaser.GameObjects.Image | undefined;
  while (pool.length > 0) {
    const candidate = pool.pop()!;
    if (candidate.scene && !candidate.scene.sys.isDestroyed) {
      img = candidate;
      break;
    }
  }
  if (img) {
    img.setTexture(FX_ATLAS_KEY, frame);
    img.setPosition(x, y);
    img.setDepth(depth);
    img.setOrigin(0.5, 0.5);
    img.setScale(1, 1);
    img.setRotation(0);
    img.setAlpha(1);
    img.clearTint();
    img.setBlendMode(Phaser.BlendModes.NORMAL);
    img.setActive(true);
    img.setVisible(true);
    return img;
  }
  return scene.add.image(x, y, FX_ATLAS_KEY, frame).setDepth(depth);
}

export function releaseFxImage(
  scene: Phaser.Scene,
  img: Phaser.GameObjects.Image | null | undefined,
): void {
  if (!img || !img.scene) return;
  scene.tweens.killTweensOf(img);
  const pool = getPool(scene);
  if (pool.length < MAX_POOL_SIZE) {
    img.setVisible(false);
    img.setActive(false);
    pool.push(img);
  } else {
    img.destroy();
  }
}

export function initFxAtlas(
  scene: Phaser.Scene,
  drawExtra?: (packer: FxAtlasPacker, ctx: CanvasRenderingContext2D) => void,
): void {
  registerHpBitmapFont(scene);

  if (scene.textures.exists(FX_ATLAS_KEY)) return;

  const canvasTex = scene.textures.createCanvas(FX_ATLAS_KEY, ATLAS_W, ATLAS_H);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, ATLAS_W, ATLAS_H);

  let cursorX = 1;
  let cursorY = 1;
  let rowH = 0;

  const packer: FxAtlasPacker = {
    alloc(name, w, h, draw) {
      if (canvasTex.has(name)) return;
      if (cursorX + w + 2 > ATLAS_W) {
        cursorX = 1;
        cursorY += rowH + 2;
        rowH = 0;
      }
      if (cursorY + h + 2 > ATLAS_H) {
        console.warn(`[fxAtlas] Overflow skipping ${name}`);
        return;
      }
      const ax = cursorX;
      const ay = cursorY;
      cursorX += w + 2;
      if (h > rowH) rowH = h;

      ctx.save();
      ctx.beginPath();
      ctx.rect(ax, ay, w, h);
      ctx.clip();
      draw(ctx, ax, ay, w, h);
      ctx.restore();

      canvasTex.add(name, 0, ax, ay, w, h);
    },
  };

  // 1. Базовый белый пиксель для HP-баров, вспышек, лучей, полос
  packer.alloc("white_px", 8, 8, (c, x, y, w, h) => {
    c.fillStyle = "#ffffff";
    c.fillRect(x, y, w, h);
  });

  // 1б. Общая тень моба на земле (динамически сжимается при прыжках/парении)
  packer.alloc("mob_shadow", 56, 20, (c, x, y) => {
    const cx = x + 28;
    const cy = y + 10;
    c.save();
    c.translate(cx, cy);
    c.scale(1, 10 / 26);
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 26);
    g.addColorStop(0, "rgba(8, 6, 4, 0.56)");
    g.addColorStop(0.55, "rgba(8, 6, 4, 0.32)");
    g.addColorStop(1, "rgba(8, 6, 4, 0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 26, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });

  // 2. Мягкий/чёткий круг, кольцо, искра, снежинка, пузырь, пламя, звезда
  packer.alloc("fx_circle", 64, 64, (c, x, y) => {
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(x + 32, y + 32, 30, 0, Math.PI * 2);
    c.fill();
  });

  packer.alloc("fx_soft_circle", 64, 64, (c, x, y) => {
    const cx = x + 32;
    const cy = y + 32;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, 31);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.55, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(x, y, 64, 64);
  });

  packer.alloc("fx_ring", 64, 64, (c, x, y) => {
    c.strokeStyle = "#ffffff";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(x + 32, y + 32, 28, 0, Math.PI * 2);
    c.stroke();
  });

  packer.alloc("fx_spark", 16, 16, (c, x, y) => {
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(x + 8, y + 8, 6, 0, Math.PI * 2);
    c.fill();
  });

  // 3. Ауры башен (6 цветов уровней × 2 состояния) и грядок
  const levelColors = [0xbbbbbd, 0x8aff8a, 0x4db2ff, 0xa3648f, 0xf1ff52, 0xace5ee];
  const cellSize = 64;
  for (let i = 0; i < levelColors.length; i++) {
    const col = levelColors[i];
    packer.alloc(`tower_aura_0_${i}`, 80, 32, (c, x, y) => {
      const g = new CtxGraphics(c, x + 40, y + 16);
      g.fillStyle(col, 0.75).fillEllipse(0, 0, cellSize * 0.6, cellSize * 0.3);
      g.fillStyle(col, 0.55).fillEllipse(0, 0, cellSize * 1.1, cellSize * 0.3);
    });
    packer.alloc(`tower_aura_1_${i}`, 80, 32, (c, x, y) => {
      const g = new CtxGraphics(c, x + 40, y + 16);
      g.fillStyle(col, 0.95).fillEllipse(0, 0, cellSize * 0.8, cellSize * 0.3);
      g.fillStyle(col, 0.8).fillEllipse(0, 0, cellSize * 1.1, cellSize * 0.3);
      g.lineStyle(2, 0xffff00, 1).strokeEllipse(0, 0, cellSize, cellSize * 0.3);
    });
  }

  packer.alloc("crop_aura_sel", 76, 36, (c, x, y) => {
    const g = new CtxGraphics(c, x + 38, y + 18);
    g.lineStyle(2, 0xffff00, 1).strokeEllipse(0, 0, cellSize, cellSize * 0.4);
  });

  // 4. Самобафф и баффы башни (состояние башен)
  packer.alloc("self_buff_aura", 136, 144, (c, x, y) => {
    const rx = cellSize * 0.82;
    const ry = cellSize * 0.96;
    const cx = x + 68;
    const cy = y + 72;
    const grad = c.createRadialGradient(cx, cy, 4, cx, cy, ry);
    grad.addColorStop(0, "rgba(255, 220, 255, 0.48)");
    grad.addColorStop(0.55, "rgba(200, 90, 255, 0.36)");
    grad.addColorStop(1, "rgba(170, 50, 255, 0)");
    c.fillStyle = grad;
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c.fill();

    const g = new CtxGraphics(c, cx, cy);
    g.lineStyle(2.6, 0xf3c6ff, 0.92).strokeEllipse(0, 0, rx * 1.55, ry * 1.55);
    g.lineStyle(1.6, 0xffffff, 0.85).strokeEllipse(0, 0, rx * 1.1, ry * 1.1);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      g.fillStyle(0xffffff, 0.95).fillCircle(
        Math.cos(a) * rx * 0.78,
        Math.sin(a) * ry * 0.78,
        2.3,
      );
    }
  });

  packer.alloc("owl_buff_icon", 36, 36, (c, x, y) => {
    const cx = x + 18;
    const cy = y + 18;
    const grad = c.createRadialGradient(cx, cy, 2, cx, cy, 17);
    grad.addColorStop(0, "rgba(255, 230, 80, 0.95)");
    grad.addColorStop(0.65, "rgba(255, 170, 20, 0.55)");
    grad.addColorStop(1, "rgba(255, 140, 0, 0)");
    c.fillStyle = grad;
    c.beginPath();
    c.arc(cx, cy, 17, 0, Math.PI * 2);
    c.fill();

    const g = new CtxGraphics(c, cx, cy);
    g.fillStyle(0x2a1600, 0.82).fillCircle(0, 0, 12.5);
    g.lineStyle(1.6, 0xffea70, 0.95).strokeCircle(0, 0, 12.5);
    g.fillStyle(0xffe042, 1);
    g.beginPath();
    g.moveTo(2.5, -10.5);
    g.lineTo(-7, 1.5);
    g.lineTo(-1, 1.5);
    g.lineTo(-3.5, 10.5);
    g.lineTo(7, -1.5);
    g.lineTo(1, -1.5);
    g.closePath();
    g.fillPath();
    g.lineStyle(1.5, 0xffffff, 0.95).strokePath();
  });

  packer.alloc("owl_buff_ring", 92, 42, (c, x, y) => {
    const g = new CtxGraphics(c, x + 46, y + 21);
    g.fillStyle(0xffc107, 0.16).fillEllipse(0, 0, 78, 30);
    g.lineStyle(2.4, 0xffe042, 0.92).strokeEllipse(0, 0, 78, 30);
    g.lineStyle(1.4, 0xffffff, 0.7).strokeEllipse(0, 0, 62, 23);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.fillStyle(0xfff59d, 0.95).fillCircle(
        Math.cos(a) * 39,
        Math.sin(a) * 15,
        2.1,
      );
    }
  });

  packer.alloc("ally_buff_aura", 88, 38, (c, x, y) => {
    const g = new CtxGraphics(c, x + 44, y + 19);
    g.fillStyle(0x00e5ff, 0.14).fillEllipse(0, 0, 74, 28);
    g.lineStyle(2.2, 0x4effc9, 0.88).strokeEllipse(0, 0, 74, 28);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.fillStyle(0xb9fff0, 0.95).fillCircle(
        Math.cos(a) * 37,
        Math.sin(a) * 14,
        1.7,
      );
    }
  });

  packer.alloc("next_attack_aura", 96, 96, (c, x, y) => {
    const cx = x + 48;
    const cy = y + 48;
    const grad = c.createRadialGradient(cx, cy, 12, cx, cy, 44);
    grad.addColorStop(0, "rgba(255, 80, 30, 0)");
    grad.addColorStop(0.65, "rgba(255, 110, 20, 0.38)");
    grad.addColorStop(1, "rgba(255, 220, 80, 0)");
    c.fillStyle = grad;
    c.beginPath();
    c.arc(cx, cy, 44, 0, Math.PI * 2);
    c.fill();

    const g = new CtxGraphics(c, cx, cy);
    g.lineStyle(2.6, 0xff6b35, 0.95).strokeCircle(0, 0, 32);
    g.lineStyle(1.6, 0xffe066, 0.9).strokeCircle(0, 0, 26);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      g.fillStyle(0xfff199, 1).fillCircle(
        Math.cos(a) * 32,
        Math.sin(a) * 32,
        3.0,
      );
    }
  });

  // 5. Ауры и частицы статусов врагов (более яркие и читаемые)
  const auraW = cellSize * 0.98;
  const auraH = cellSize * 0.36;
  packer.alloc("aura_slow", 76, 36, (c, x, y) => {
    const g = new CtxGraphics(c, x + 38, y + 18);
    g.fillStyle(0x28aaff, 0.52).fillEllipse(0, 0, auraW, auraH);
    g.lineStyle(2.2, 0xd8f6ff, 0.95).strokeEllipse(0, 0, auraW * 0.95, auraH * 0.95);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.fillStyle(0xffffff, 0.95).fillCircle(
        Math.cos(a) * auraW * 0.47,
        Math.sin(a) * auraH * 0.47,
        1.8,
      );
    }
  });
  packer.alloc("aura_poison", 76, 36, (c, x, y) => {
    const g = new CtxGraphics(c, x + 38, y + 18);
    g.fillStyle(0x22e844, 0.52).fillEllipse(0, 0, auraW * 0.92, auraH * 0.92);
    g.lineStyle(2.2, 0x9bff7a, 0.95).strokeEllipse(0, 0, auraW * 0.9, auraH * 0.9);
  });
  packer.alloc("aura_burn", 76, 36, (c, x, y) => {
    const g = new CtxGraphics(c, x + 38, y + 18);
    g.fillStyle(0xff6a00, 0.58).fillEllipse(0, 0, auraW * 0.95, auraH * 0.95);
    g.lineStyle(2.2, 0xffdd55, 0.95).strokeEllipse(0, 0, auraW * 0.92, auraH * 0.92);
  });
  packer.alloc("aura_stun", 76, 36, (c, x, y) => {
    const g = new CtxGraphics(c, x + 38, y + 18);
    g.fillStyle(0xffd34d, 0.34).fillEllipse(0, 0, auraW * 0.88, auraH * 0.82);
    g.lineStyle(2.5, 0xffe45e, 0.95);
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2;
      const a1 = a0 + 0.32;
      g.beginPath();
      for (let k = 0; k <= 4; k++) {
        const a = a0 + ((a1 - a0) * k) / 4;
        const px = Math.cos(a) * auraW * 0.46;
        const py = Math.sin(a) * auraH * 0.46;
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    }
  });

  packer.alloc("fx_bubble", 18, 18, (c, x, y) => {
    const g = new CtxGraphics(c, x + 9, y + 9);
    g.fillStyle(0x4eff66, 0.95).fillCircle(0, 0, 5.2);
    g.lineStyle(1.4, 0x0d5c16, 0.95).strokeCircle(0, 0, 5.4);
    g.fillStyle(0xe8ffe8, 0.95).fillCircle(-1.8, -1.8, 1.6);
  });

  packer.alloc("fx_flame", 20, 26, (c, x, y) => {
    const g = new CtxGraphics(c, x + 10, y + 17);
    g.fillStyle(0xff4400, 0.92).fillTriangle(0, -14, -6.2, 3, 6.2, 3);
    g.fillCircle(0, 2, 4.8);
    g.fillStyle(0xffa500, 0.95).fillTriangle(0, -10, -4, 2, 4, 2);
    g.fillStyle(0xfff176, 1).fillTriangle(0, -5.5, -2.2, 2, 2.2, 2);
    g.fillCircle(0, 2, 2.1);
  });

  packer.alloc("fx_snowflake", 22, 22, (c, x, y) => {
    const g = new CtxGraphics(c, x + 11, y + 11);
    const r = 7.5;
    g.lineStyle(3.0, 0x0f4d7a, 0.75);
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 4;
      g.lineBetween(-Math.cos(a) * r, -Math.sin(a) * r, Math.cos(a) * r, Math.sin(a) * r);
    }
    g.lineStyle(1.8, 0xe8fbff, 1);
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 4;
      g.lineBetween(-Math.cos(a) * r, -Math.sin(a) * r, Math.cos(a) * r, Math.sin(a) * r);
    }
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 2.2);
  });

  packer.alloc("fx_stun_orbit", 46, 22, (c, x, y) => {
    const g = new CtxGraphics(c, x + 23, y + 11);
    g.lineStyle(2.2, 0xffe042, 0.9).strokeEllipse(0, 0, 34, 11);
    g.fillStyle(0xfff59d, 1).fillCircle(0, 0, 2.6);
  });

  packer.alloc("fx_star", 18, 18, (c, x, y) => {
    const g = new CtxGraphics(c, x + 9, y + 9);
    g.fillStyle(0xffeb3b, 1);
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 === 0 ? 6.6 : 2.8;
      const ang = (k * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(ang) * rr;
      const py = Math.sin(ang) * rr;
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fillPath();
    g.lineStyle(1.2, 0xffffff, 0.95).strokePath();
  });

  // 6. Пруд: тени рыбок, рябь, блики, пузырьки
  packer.alloc("pond_shadow", 32, 20, (c, x, y) => {
    const g = new CtxGraphics(c, x + 16, y + 10);
    g.fillStyle(0x0d3b52, 0.28).fillEllipse(0, 0, 24, 12);
  });
  packer.alloc("pond_ripple", 40, 20, (c, x, y) => {
    const g = new CtxGraphics(c, x + 20, y + 10);
    g.lineStyle(1.3, 0xe0f8ff, 0.45).strokeEllipse(0, 0, 24, 9);
    g.lineStyle(1, 0xcff2ff, 0.25).strokeEllipse(0, 0, 32, 12);
  });
  packer.alloc("pond_glare", 44, 14, (c, x, y) => {
    const g = new CtxGraphics(c, x + 22, y + 7);
    g.lineStyle(1.6, 0xd8f6ff, 0.35).strokeEllipse(0, 0, 34, 6);
  });
  packer.alloc("pond_bubble", 12, 12, (c, x, y) => {
    const g = new CtxGraphics(c, x + 6, y + 6);
    g.lineStyle(1.2, 0xe8fbff, 0.7).strokeCircle(0, 0, 4);
  });

  // 7. Скелет: аура
  packer.alloc("skel_aura", 42, 20, (c, x, y) => {
    const g = new CtxGraphics(c, x + 21, y + 10);
    g.fillStyle(0x7a3ab8, 0.18).fillEllipse(0, 0, 32, 12);
    g.lineStyle(1.6, 0xb47cff, 0.6).strokeEllipse(0, 0, 33, 12);
  });

  // 8. Мина: слои
  packer.alloc("mine_base", 36, 28, (c, x, y) => {
    const g = new CtxGraphics(c, x + 18, y + 12);
    g.fillStyle(0x000000, 0.32).fillEllipse(0, 6, 32, 11);
    g.fillStyle(0x0a0c12, 1).fillCircle(0, 0, 12.1);
    g.fillStyle(0x2b3042, 1).fillCircle(0, 0, 10.5);
    g.fillStyle(0x3d455f, 1).fillCircle(0, 0, 8.2);
    g.fillStyle(0x6f7c9f, 0.7).fillEllipse(-3.4, -3.8, 6.8, 4.2);
    g.fillStyle(0xc3cfe8, 0.75).fillCircle(-4.4, -4.6, 1.15);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      const bx = Math.cos(a) * 7.3;
      const by = Math.sin(a) * 7.3;
      g.fillStyle(0x0a0c12, 1).fillCircle(bx, by, 1.55);
      g.fillStyle(0x8d9ab8, 0.9).fillCircle(bx - 0.35, by - 0.35, 0.85);
    }
    g.fillStyle(0x0a0c12, 1).fillCircle(0, 0, 5.4);
    g.lineStyle(1, 0x6c7896, 0.9).strokeCircle(0, 0, 4.8);
  });

  packer.alloc("mine_spikes", 40, 40, (c, x, y) => {
    const g = new CtxGraphics(c, x + 20, y + 20);
    const spikeCount = 10;
    for (let i = 0; i < spikeCount; i++) {
      const a = (i / spikeCount) * Math.PI * 2;
      const cx = Math.cos(a);
      const sy = Math.sin(a);
      const px = -sy;
      const py = cx;
      const tipX = cx * 16.6;
      const tipY = sy * 16.6;
      const b1x = cx * 9.2 + px * 2.9;
      const b1y = sy * 9.2 + py * 2.9;
      const b2x = cx * 9.2 - px * 2.9;
      const b2y = sy * 9.2 - py * 2.9;
      g.fillStyle(0x252938, 1).fillTriangle(tipX, tipY, b1x, b1y, b2x, b2y);
      g.lineStyle(1.4, 0x0a0c12, 1);
      g.beginPath().moveTo(tipX, tipY).lineTo(b1x, b1y).lineTo(b2x, b2y).closePath().strokePath();
    }
  });

  packer.alloc("mine_ring", 48, 48, (c, x, y) => {
    const g = new CtxGraphics(c, x + 24, y + 24);
    g.fillStyle(0xff3b30, 0.14).fillCircle(0, 0, 21);
    g.lineStyle(2.2, 0xff3b30, 0.85).strokeCircle(0, 0, 17.5);
    g.lineStyle(1, 0xffb347, 0.7).strokeCircle(0, 0, 20);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.fillStyle(0xffb347, 0.85).fillCircle(Math.cos(a) * 20, Math.sin(a) * 20, 1.3);
    }
  });

  packer.alloc("mine_lamp", 18, 18, (c, x, y) => {
    const g = new CtxGraphics(c, x + 9, y + 9);
    g.fillStyle(0xff3b30, 0.35).fillCircle(0, 0, 7);
    g.fillStyle(0xff3b30, 1).fillCircle(0, 0, 3.4);
    g.fillStyle(0xff8a7a, 0.95).fillCircle(-1, -1, 1.5);
    g.fillStyle(0xffe1d6, 1).fillCircle(-1.2, -1.2, 0.7);
  });

  // 9. Чёрная дыра (центр + вращающаяся спираль — ярче и контрастнее)
  packer.alloc("bh_core", 108, 108, (c, x, y) => {
    const cx = x + 54;
    const cy = y + 54;
    const halo = c.createRadialGradient(cx, cy, 12, cx, cy, 50);
    halo.addColorStop(0, "rgba(0, 0, 0, 0.98)");
    halo.addColorStop(0.45, "rgba(120, 40, 220, 0.78)");
    halo.addColorStop(0.72, "rgba(210, 120, 255, 0.45)");
    halo.addColorStop(1, "rgba(100, 0, 180, 0)");
    c.fillStyle = halo;
    c.beginPath();
    c.arc(cx, cy, 50, 0, Math.PI * 2);
    c.fill();

    const g = new CtxGraphics(c, cx, cy);
    g.fillStyle(0x05000c, 0.96).fillCircle(0, 0, 25);
    g.lineStyle(3.2, 0xe099ff, 0.95).strokeCircle(0, 0, 27);
    g.lineStyle(1.4, 0xffffff, 0.85).strokeCircle(0, 0, 29);
    g.fillStyle(0xbb66ff, 0.42).fillCircle(0, 0, 12);
    g.fillStyle(0x000000, 1).fillCircle(0, 0, 18);
  });

  packer.alloc("bh_spiral", 168, 168, (c, x, y) => {
    const g = new CtxGraphics(c, x + 84, y + 84);
    const ARMS = 5;
    const STEPS = 16;
    const vr = 78;
    for (let arm = 0; arm < ARMS; arm++) {
      const armOffset = (arm / ARMS) * Math.PI * 2;
      for (let i = 0; i < STEPS; i++) {
        const phase = i / STEPS;
        const dist = vr * (1 - Math.pow(phase, 1.45)) * 0.94;
        const angle = armOffset + phase * 3.8;
        const px = Math.cos(angle) * dist;
        const py = Math.sin(angle) * dist;
        const size = 5.0 - phase * 2.5;
        const color = phase < 0.45 ? 0x8b44ff : 0xde9eff;
        const alpha = 0.5 + phase * 0.5;
        g.fillStyle(color, alpha * 0.55).fillCircle(px, py, size * 1.45);
        g.fillStyle(color, alpha).fillCircle(px, py, size * 0.78);
        g.fillStyle(0xffffff, alpha).fillCircle(px, py, size * 0.36);
      }
    }
  });

  // 9b. Процедурные слои зон (кольцо границы + ядовитый дым)
  packer.alloc("fx_zone_ring", 128, 128, (c, x, y) => {
    const cx = x + 64;
    const cy = y + 64;
    const grad = c.createRadialGradient(cx, cy, 18, cx, cy, 60);
    grad.addColorStop(0, "rgba(255,255,255,0.22)");
    grad.addColorStop(0.72, "rgba(255,255,255,0.34)");
    grad.addColorStop(0.92, "rgba(255,255,255,0.88)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = grad;
    c.beginPath();
    c.arc(cx, cy, 60, 0, Math.PI * 2);
    c.fill();

    const g = new CtxGraphics(c, cx, cy);
    g.lineStyle(2.6, 0xffffff, 0.92).strokeCircle(0, 0, 56);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      g.fillStyle(0xffffff, 0.95).fillCircle(Math.cos(a) * 56, Math.sin(a) * 56, 2.2);
    }
  });

  packer.alloc("fx_poison_wisp", 64, 64, (c, x, y) => {
    const puffs = [
      [0, 0, 18, 0.55],
      [-12, -5, 13, 0.45],
      [13, 4, 14, 0.45],
      [4, -12, 11, 0.4],
      [-8, 10, 12, 0.4],
    ];
    for (const [px, py, r, a] of puffs) {
      const g = c.createRadialGradient(x + 32 + px, y + 32 + py, 1, x + 32 + px, y + 32 + py, r);
      g.addColorStop(0, `rgba(255,255,255,${a})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x + 32 + px, y + 32 + py, r, 0, Math.PI * 2);
      c.fill();
    }
  });

  // 10. Скелет (части тела в атласе, без Graphics-тесселяции каждый кадр)
  const BONE = 0xe9e2ce;
  const BONE_LIGHT = 0xfff8e6;
  const BONE_SHADE = 0xb3a992;
  const SKEL_OUTLINE = 0x241a35;
  const ARMOR = 0x3c235c;
  const ARMOR_LIGHT = 0x7a4bb0;
  const METAL = 0xd8e2ee;

  packer.alloc("skel_shadow", 38, 18, (c, x, y) => {
    new CtxGraphics(c, x + 19, y + 8).fillStyle(0x0b0616, 0.38).fillEllipse(0, 1, 31, 11);
  });

  packer.alloc("skel_back_arm", 20, 26, (c, x, y) => {
    const g = new CtxGraphics(c, x + 10, y + 6);
    g.lineStyle(5.2, SKEL_OUTLINE, 1).lineBetween(0, 0, -1.6, 7.5).lineBetween(-1.6, 7.5, -0.5, 14);
    g.lineStyle(2.8, BONE_SHADE, 1).lineBetween(0, 0, -1.6, 7.5).lineBetween(-1.6, 7.5, -0.5, 14);
    g.fillStyle(SKEL_OUTLINE, 1).fillCircle(-1.6, 7.5, 2.5).fillCircle(-0.5, 14, 2.5);
    g.fillStyle(BONE_SHADE, 1).fillCircle(-1.6, 7.5, 1.5).fillCircle(-0.5, 14, 1.5);
  });

  for (const [name, footDir] of [["skel_leg_l", -1], ["skel_leg_r", 1]] as const) {
    packer.alloc(name, 20, 22, (c, x, y) => {
      const g = new CtxGraphics(c, x + 10, y + 5);
      g.lineStyle(5.6, SKEL_OUTLINE, 1).lineBetween(0, 0, 0, 7).lineBetween(0, 7, footDir * 3.6, 11);
      g.lineStyle(3.2, BONE, 1).lineBetween(0, 0, 0, 7).lineBetween(0, 7, footDir * 3.6, 11);
      g.fillStyle(SKEL_OUTLINE, 1).fillCircle(0, 7, 2.7).fillCircle(footDir * 4, 11.2, 2.3);
      g.fillStyle(BONE_LIGHT, 1).fillCircle(0, 7, 1.6).fillCircle(footDir * 4, 11.2, 1.3);
    });
  }

  packer.alloc("skel_torso", 28, 34, (c, x, y) => {
    const g = new CtxGraphics(c, x + 14, y + 32);
    g.fillStyle(0x2b1645, 0.95).fillTriangle(-7, -26, 7, -26, 4, -14);
    g.fillTriangle(-7, -26, 4, -14, 1, -18).fillTriangle(1, -18, 4, -14, -2, -12).fillTriangle(-7, -26, 1, -18, -5, -15);
    g.lineStyle(1.2, 0x7a4bb0, 0.55).lineBetween(-6.5, -25.5, -4.8, -15.5);
    g.fillStyle(SKEL_OUTLINE, 1).fillRoundedRect(-5.8, -17.6, 11.6, 6.2, 2.4);
    g.fillStyle(BONE, 1).fillRoundedRect(-4.7, -16.7, 9.4, 4.4, 1.8);
    g.fillStyle(BONE_SHADE, 0.7).fillCircle(0, -14.6, 1.6);
    g.lineStyle(5.4, SKEL_OUTLINE, 1).lineBetween(0, -15.5, 0, -25.5);
    g.lineStyle(2.8, BONE_SHADE, 1).lineBetween(0, -15.5, 0, -25.5);
    g.fillStyle(0x1d132e, 0.92).fillEllipse(0, -22, 15.5, 13);
    for (let i = 0; i < 3; i++) {
      const ry = -25.4 + i * 3.1;
      g.lineStyle(4.2, SKEL_OUTLINE, 1).lineBetween(-6.2, ry, 6.2, ry);
      g.lineStyle(2.2, i === 1 ? BONE_LIGHT : BONE, 1).lineBetween(-5.7, ry, 5.7, ry);
    }
    g.lineStyle(3.4, SKEL_OUTLINE, 1).lineBetween(0, -26.6, 0, -16.8);
    g.lineStyle(1.9, BONE_LIGHT, 1).lineBetween(0, -26.2, 0, -17.2);
    g.fillStyle(SKEL_OUTLINE, 1).fillCircle(-7.5, -25, 3.7).fillCircle(7.5, -25, 3.7);
    g.fillStyle(BONE_SHADE, 1).fillCircle(-7.5, -25, 2.4).fillCircle(7.5, -25, 2.4);
    g.lineStyle(4.6, SKEL_OUTLINE, 1).lineBetween(0, -25.5, 0, -29.5);
    g.lineStyle(2.4, BONE, 1).lineBetween(0, -25.5, 0, -29.5);
  });

  packer.alloc("skel_head", 24, 24, (c, x, y) => {
    const g = new CtxGraphics(c, x + 12, y + 14);
    g.fillStyle(SKEL_OUTLINE, 1).fillTriangle(-4.3, -4.6, -7.8, -10.4, -2.4, -6.3).fillTriangle(4.3, -4.6, 7.8, -10.4, 2.4, -6.3);
    g.fillStyle(0x5a3488, 1).fillTriangle(-4.6, -5.6, -6.9, -9.3, -3.0, -6.5).fillTriangle(4.6, -5.6, 6.9, -9.3, 3.0, -6.5);
    g.fillStyle(SKEL_OUTLINE, 1).fillCircle(0, 0, 7.4);
    g.fillStyle(BONE, 1).fillCircle(0, 0, 6.2);
    g.fillStyle(BONE_SHADE, 0.4).fillEllipse(1.4, 2.4, 6.4, 4);
    g.fillStyle(BONE_LIGHT, 0.65).fillEllipse(-2.4, -3.1, 4.2, 2.2);
    g.fillStyle(SKEL_OUTLINE, 1).fillRoundedRect(-4.7, 2.6, 9.4, 5.1, 2);
    g.fillStyle(BONE, 1).fillRoundedRect(-3.7, 3.1, 7.4, 3.9, 1.4);
    g.lineStyle(1, SKEL_OUTLINE, 0.9).lineBetween(-1.2, 4.1, -1.2, 6.6).lineBetween(0, 4.1, 0, 6.9).lineBetween(1.2, 4.1, 1.2, 6.6);
    g.fillStyle(0x150e23, 1).fillCircle(-2.6, -0.8, 2.3).fillCircle(2.6, -0.8, 2.3).fillTriangle(0, 0.7, -1.1, 2.5, 1.1, 2.5);
    g.lineStyle(1, SKEL_OUTLINE, 0.7).lineBetween(3.8, -4.1, 2.4, -2.9).lineBetween(2.4, -2.9, 3.0, -2.2);
  });

  packer.alloc("skel_eyes", 16, 10, (c, x, y) => {
    const g = new CtxGraphics(c, x + 8, y + 5);
    g.fillStyle(0xc98bff, 0.35).fillCircle(-2.6, -0.8, 2.05).fillCircle(2.6, -0.8, 2.05);
    g.fillStyle(0xe9d5ff, 1).fillCircle(-2.6, -0.8, 1.15).fillCircle(2.6, -0.8, 1.15);
    g.fillStyle(0xffffff, 1).fillCircle(-2.9, -1.1, 0.48).fillCircle(2.3, -1.1, 0.48);
  });

  packer.alloc("skel_sword_arm", 42, 24, (c, x, y) => {
    const g = new CtxGraphics(c, x + 8, y + 10);
    g.lineStyle(5.4, SKEL_OUTLINE, 1).lineBetween(0, 0, 3.4, 6.6).lineBetween(3.4, 6.6, 7.4, 9.4);
    g.lineStyle(2.9, BONE, 1).lineBetween(0, 0, 3.4, 6.6).lineBetween(3.4, 6.6, 7.4, 9.4);
    g.fillStyle(SKEL_OUTLINE, 1).fillCircle(3.4, 6.6, 2.6);
    g.fillStyle(BONE_LIGHT, 1).fillCircle(3.4, 6.6, 1.6);
    g.lineStyle(4.6, SKEL_OUTLINE, 1).lineBetween(6.2, 10.4, 10.4, 8.4);
    g.lineStyle(2.6, 0x7a5230, 1).lineBetween(6.2, 10.4, 10.4, 8.4);
    g.lineStyle(4.2, SKEL_OUTLINE, 1).lineBetween(8.2, 4.8, 12.6, 11.2);
    g.lineStyle(2.3, 0xc9a441, 1).lineBetween(8.2, 4.8, 12.6, 11.2);
    g.fillStyle(0xc9a441, 1).fillCircle(8.2, 4.8, 1.6).fillCircle(12.6, 11.2, 1.6);
    const blade = [{ x: 10.0, y: 5.5 }, { x: 29.6, y: 0.1 }, { x: 12.4, y: 10.5 }];
    g.fillStyle(METAL, 1).fillPoints(blade);
    g.lineStyle(2.1, SKEL_OUTLINE, 1).strokePoints(blade);
    g.lineStyle(1, 0xffffff, 0.75).lineBetween(11.2, 8.0, 27.2, 1.0);
    g.lineStyle(1.4, 0xc084fc, 0.95).lineBetween(15.5, 6.2, 18.8, 4.9).lineBetween(16.8, 4.8, 18.0, 6.8);
    g.fillStyle(SKEL_OUTLINE, 1).fillCircle(0, 0, 4.8);
    g.fillStyle(ARMOR, 1).fillCircle(0, 0, 3.7);
    g.fillStyle(ARMOR_LIGHT, 0.95).fillCircle(-1.1, -1.1, 1.35);
    g.fillStyle(0xe9d5ff, 0.9).fillCircle(-1.4, -1.4, 0.55);
  });

  // 11. Аура зданий (магазин / энциклопедия)
  packer.alloc("bld_aura_0", 140, 48, (c, x, y) => {
    const g = new CtxGraphics(c, x + 70, y + 24);
    g.fillStyle(0x0a0a0a, 0.3).fillEllipse(0, 0, 128, 38.4);
    g.fillStyle(0x0a0a0a, 0.55).fillEllipse(0, 0, 96, 38.4);
  });
  packer.alloc("bld_aura_1", 140, 48, (c, x, y) => {
    const g = new CtxGraphics(c, x + 70, y + 24);
    g.fillStyle(0x0a0a0a, 0.4).fillEllipse(0, 0, 128, 38.4);
    g.fillStyle(0x0a0a0a, 0.7).fillEllipse(0, 0, 108.8, 38.4);
    g.lineStyle(2, 0xffff00, 1).strokeEllipse(0, 0, 128, 38.4);
  });

  // 12. Гребень волны и светящийся шлейф волны (вода / лава — тонируются при рендере)
  packer.alloc("fx_wave_crest", 72, 128, (c, x, y) => {
    const cx = x + 42;
    const cy = y + 64;
    const glow = c.createRadialGradient(cx - 6, cy, 4, cx - 6, cy, 56);
    glow.addColorStop(0, "rgba(255,255,255,0.65)");
    glow.addColorStop(0.55, "rgba(255,255,255,0.28)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = glow;
    c.fillRect(x, y, 72, 128);

    const g = new CtxGraphics(c, cx, cy);
    g.fillStyle(0xffffff, 0.48).fillEllipse(-12, 0, 38, 114);
    g.fillStyle(0xffffff, 0.82).fillEllipse(-2, 0, 24, 104);
    g.fillStyle(0xffffff, 1).fillEllipse(7, 0, 12, 92);
    for (let i = -5; i <= 5; i++) {
      const py = i * 9;
      const px = 11 - Math.abs(i) * 1.5;
      g.fillStyle(0xffffff, 0.98).fillCircle(px, py, 4.2 - Math.abs(i) * 0.28);
    }
  });

  packer.alloc("fx_wave_trail", 96, 96, (c, x, y) => {
    const grad = c.createLinearGradient(x + 4, y, x + 92, y);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.45, "rgba(255,255,255,0.45)");
    grad.addColorStop(0.88, "rgba(255,255,255,0.85)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = grad;
    c.beginPath();
    c.ellipse(x + 48, y + 48, 44, 40, 0, 0, Math.PI * 2);
    c.fill();
  });

  // 13. Разломы-трещины от удара (Молот / Король гномов)
  packer.alloc("fx_cracks", 128, 128, (c, x, y) => {
    const g = new CtxGraphics(c, x + 64, y + 64);
    const rays = 8;
    for (let i = 0; i < rays; i++) {
      const baseA = (i / rays) * Math.PI * 2 + 0.15;
      let cx = Math.cos(baseA) * 6;
      let cy = Math.sin(baseA) * 4;
      let a = baseA;
      for (let s = 0; s < 5; s++) {
        a += (baseA - a) * 0.2 + ((i + s) % 2 === 0 ? 0.35 : -0.35);
        const len = 10 + (s % 2) * 3;
        const nx = cx + Math.cos(a) * len;
        const ny = cy + Math.sin(a) * len * 0.65;
        g.lineStyle(Math.max(1.2, 3.6 - s * 0.5), 0xffffff, 0.95).lineBetween(cx, cy, nx, ny);
        if (s === 1 || s === 3) {
          const ba = a + (s === 1 ? 0.85 : -0.85);
          g.lineStyle(1.4, 0xffffff, 0.8).lineBetween(
            nx,
            ny,
            nx + Math.cos(ba) * 10,
            ny + Math.sin(ba) * 6.5,
          );
        }
        cx = nx;
        cy = ny;
      }
    }
  });

  // 14. Корни Мирового древа (процедурные 3D-полудуги с контактной тенью, лапы из земли, побег и листья)
  const drawHalfArc = (
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    variant: number,
    isFront: boolean,
  ) => {
    const cx = ox + 64;
    const cy = oy + 32;
    const a = 48;
    const b = isFront ? 13 : 11;
    const dy = 14;
    const steps = 28;

    const ptAt = (t: number) => {
      const baseX = isFront ? cx - a * Math.cos(Math.PI * t) : cx + a * Math.cos(Math.PI * t);
      const baseY =
        (isFront ? cy + b * Math.sin(Math.PI * t) : cy - b * Math.sin(Math.PI * t)) +
        dy * (0.5 - t);
      const wiggle = Math.sin(t * Math.PI * 5 + variant * 1.9) * (isFront ? 1.5 : 1.0);
      return { x: baseX, y: baseY + wiggle };
    };

    const traceStroke = (
      offsetY: number,
      strokeStyle: string,
      width: number,
      shadowBlur: number = 0,
      shadowColor: string = "transparent",
    ) => {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = width;
      ctx.shadowBlur = shadowBlur;
      ctx.shadowColor = shadowColor;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const p = ptAt(i / steps);
        if (i === 0) ctx.moveTo(p.x, p.y + offsetY);
        else ctx.lineTo(p.x, p.y + offsetY);
      }
      ctx.stroke();
      ctx.restore();
    };

    if (isFront) {
      // Падающая контактная тень на тело моба — главный источник объёма
      traceStroke(3.8, "rgba(12, 7, 4, 0.48)", 9.5, 4, "rgba(0, 0, 0, 0.52)");
      // Тёмный AO-контур
      traceStroke(0, "#241309", 9.6);
      // Основная кора
      traceStroke(-0.3, variant === 0 ? "#6e4422" : "#7a4c27", 6.2);
      // Волокно коры и тёплый верхний блик
      traceStroke(0.9, "#422510", 2.0);
      traceStroke(-1.8, "#c29258", 1.8);

      // Штрихи мха вдоль переднего витка
      ctx.save();
      ctx.strokeStyle = "#5aa83c";
      ctx.lineCap = "round";
      ctx.lineWidth = 2.0;
      for (const mt of [0.28, 0.66]) {
        const p1 = ptAt(mt);
        const p2 = ptAt(mt + 0.09);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y - 1.4);
        ctx.lineTo(p2.x, p2.y - 1.4);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Задний виток темнее и тоньше, без тени — визуально уходит за спину моба
      traceStroke(0, "#170c05", 8.2);
      traceStroke(0, variant === 0 ? "#3b2312" : "#442815", 5.0);
      traceStroke(-1.0, "#59361e", 1.2);
    }
  };

  for (let v = 0; v < 2; v++) {
    packer.alloc(`root_arc_front_${v}`, 128, 64, (c, x, y) => drawHalfArc(c, x, y, v, true));
    packer.alloc(`root_arc_back_${v}`, 128, 64, (c, x, y) => drawHalfArc(c, x, y, v, false));
  }

  packer.alloc("root_ground", 128, 48, (c, x, y) => {
    const cx = x + 64;
    const cy = y + 30;
    const grad = c.createRadialGradient(cx, cy, 4, cx, cy, 52);
    grad.addColorStop(0, "rgba(18, 10, 5, 0.65)");
    grad.addColorStop(0.6, "rgba(35, 22, 10, 0.35)");
    grad.addColorStop(1, "rgba(18, 10, 5, 0)");
    c.fillStyle = grad;
    c.beginPath();
    c.ellipse(cx, cy, 52, 15, 0, 0, Math.PI * 2);
    c.fill();

    const g = new CtxGraphics(c, cx, cy);
    for (const [dx1, dy1, dx2, dy2] of [
      [-34, 4, -18, -12],
      [-14, 7, -6, -15],
      [14, 7, 7, -15],
      [34, 4, 18, -12],
    ]) {
      g.lineStyle(6.8, 0x241309, 0.96).lineBetween(dx1, dy1, dx2, dy2);
      g.lineStyle(4.2, 0x6b4221, 0.98).lineBetween(dx1, dy1, dx2, dy2);
      g.lineStyle(1.4, 0x87cc5a, 0.78).lineBetween(dx1 * 0.88, dy1 - 1, dx2, dy2);
    }
  });

  packer.alloc("root_tip", 32, 32, (c, x, y) => {
    const g = new CtxGraphics(c, x + 16, y + 16);
    const pts = [
      { x: -11, y: -4 },
      { x: 12, y: 0 },
      { x: -11, y: 4 },
    ];
    g.fillStyle(0x6e4423, 1).fillPoints(pts);
    g.lineStyle(2.2, 0x241309, 1).strokePoints(pts);
    g.fillStyle(0x7be053, 0.95).fillTriangle(-2, -2.5, 11, 0, -2, 2.5);
    g.fillStyle(0xd4ff9c, 0.95).fillCircle(8, 0, 1.8);
  });

  for (let v = 0; v < 2; v++) {
    packer.alloc(`root_leaf_${v}`, 24, 24, (c, x, y) => {
      const g = new CtxGraphics(c, x + 12, y + 12);
      const tilt = v === 0 ? -0.3 : 0.35;
      const cos = Math.cos(tilt);
      const sin = Math.sin(tilt);
      const rot = (px: number, py: number) => ({
        x: px * cos - py * sin,
        y: px * sin + py * cos,
      });
      const poly = [rot(-7, 0), rot(-1, -5), rot(8, 0), rot(-1, 5)];
      g.fillStyle(0x56c238, 1).fillPoints(poly);
      g.lineStyle(2.0, 0x1b3b10, 1).strokePoints(poly);
      const v1 = rot(-5, 0);
      const v2 = rot(6, 0);
      g.lineStyle(1.4, 0xb8ff7d, 0.95).lineBetween(v1.x, v1.y, v2.x, v2.y);
    });
  }

  // 15. Золотая монетка для анимации награды за убийство врагов и босса
  packer.alloc("fx_coin", 24, 24, (c, x, y) => {
    const cx = x + 12;
    const cy = y + 12;

    c.fillStyle = "#6e3d00";
    c.beginPath();
    c.arc(cx, cy, 10.5, 0, Math.PI * 2);
    c.fill();

    const grad = c.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 9.5);
    grad.addColorStop(0, "#fff6b0");
    grad.addColorStop(0.45, "#ffd54f");
    grad.addColorStop(1, "#e69500");
    c.fillStyle = grad;
    c.beginPath();
    c.arc(cx, cy, 9.2, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = "#b86b00";
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(cx, cy, 6.4, 0, Math.PI * 2);
    c.stroke();

    c.fillStyle = "#a65900";
    c.fillRect(cx - 1.3, cy - 4.2, 2.6, 8.4);
    c.fillStyle = "#fff8cc";
    c.fillRect(cx - 1.0, cy - 4.2, 1.0, 8.0);

    c.fillStyle = "rgba(255,255,255,0.85)";
    c.beginPath();
    c.arc(cx - 3.6, cy - 3.8, 1.8, 0, Math.PI * 2);
    c.fill();
  });

  // 16. Семя (награда за убийство мини-боссов)
  packer.alloc("fx_seed", 24, 24, (c, x, y) => {
    const cx = x + 12;
    const cy = y + 12;

    c.save();
    c.translate(cx, cy);
    c.rotate(-0.35);

    c.fillStyle = "#163d12";
    c.beginPath();
    c.ellipse(0, 0, 7.2, 10.2, 0, 0, Math.PI * 2);
    c.fill();

    const grad = c.createRadialGradient(-2, -3, 1, 0, 0, 9.5);
    grad.addColorStop(0, "#d9ffb3");
    grad.addColorStop(0.45, "#59d941");
    grad.addColorStop(1, "#1e8222");
    c.fillStyle = grad;
    c.beginPath();
    c.ellipse(0, 0, 5.6, 8.6, 0, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = "#b8ff7d";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(0, -6);
    c.lineTo(0, 6);
    c.stroke();

    c.fillStyle = "rgba(255,255,255,0.85)";
    c.beginPath();
    c.ellipse(-2, -3.5, 1.4, 2.2, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });

  // 17. Портретные иконки мини-боссов для 5-го ряда Магазина улучшений (в стиле icon)
  const drawIconMedalBase = (
    c: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    glowRgb: string,
    rimColor: string,
  ) => {
    const cx = ox + 48;
    const cy = oy + 48;
    const bgGrad = c.createRadialGradient(cx, cy - 6, 4, cx, cy, 42);
    bgGrad.addColorStop(0, glowRgb);
    bgGrad.addColorStop(0.72, "rgba(24, 15, 8, 0.92)");
    bgGrad.addColorStop(1, "rgba(18, 10, 4, 0.98)");
    c.fillStyle = bgGrad;
    c.beginPath();
    c.arc(cx, cy, 42, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = "#2b180a";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(cx, cy, 41, 0, Math.PI * 2);
    c.stroke();

    c.strokeStyle = rimColor;
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(cx, cy, 39.5, 0, Math.PI * 2);
    c.stroke();
  };

  // mb_icon_1: Пингвин
  packer.alloc("mb_icon_1", 96, 96, (c, x, y) => {
    drawIconMedalBase(c, x, y, "rgba(56, 189, 248, 0.55)", "#7dd3fc");
    const cx = x + 48;
    const cy = y + 52;
    c.save();
    // Тень
    c.fillStyle = "rgba(0,0,0,0.45)";
    c.beginPath();
    c.ellipse(cx + 2, cy + 12, 26, 24, 0, 0, Math.PI * 2);
    c.fill();
    // Плечи/голова пингвина
    c.fillStyle = "#0f172a";
    c.beginPath();
    c.arc(cx, cy + 12, 25, Math.PI, 0);
    c.arc(cx, cy - 6, 22, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#1e293b";
    c.beginPath();
    c.arc(cx, cy - 6, 19.5, 0, Math.PI * 2);
    c.fill();
    // Белые щёчки и грудь
    c.fillStyle = "#f8fafc";
    c.beginPath();
    c.ellipse(cx - 8, cy - 4, 8.5, 10, -0.15, 0, Math.PI * 2);
    c.ellipse(cx + 8, cy - 4, 8.5, 10, 0.15, 0, Math.PI * 2);
    c.ellipse(cx, cy + 18, 15, 14, 0, 0, Math.PI * 2);
    c.fill();
    // Ледяной хохолок
    c.fillStyle = "#38bdf8";
    c.beginPath();
    c.moveTo(cx - 9, cy - 22);
    c.lineTo(cx - 3, cy - 34);
    c.lineTo(cx + 1, cy - 26);
    c.lineTo(cx + 6, cy - 35);
    c.lineTo(cx + 10, cy - 22);
    c.closePath();
    c.fill();
    c.strokeStyle = "#e0f2fe";
    c.lineWidth = 1.5;
    c.stroke();
    // Глаза
    for (const sx of [-8, 8]) {
      c.fillStyle = "#090a0f";
      c.beginPath();
      c.arc(cx + sx, cy - 7, 3.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(cx + sx - 1.2, cy - 8.2, 1.4, 0, Math.PI * 2);
      c.fill();
    }
    // Клюв
    c.fillStyle = "#7c2d12";
    c.beginPath();
    c.moveTo(cx - 9, cy - 2);
    c.lineTo(cx + 9, cy - 2);
    c.lineTo(cx, cy + 10);
    c.closePath();
    c.fill();
    c.fillStyle = "#fb923c";
    c.beginPath();
    c.moveTo(cx - 7.5, cy - 1);
    c.lineTo(cx + 7.5, cy - 1);
    c.lineTo(cx, cy + 8);
    c.closePath();
    c.fill();
    c.fillStyle = "#fde047";
    c.fillRect(cx - 3.5, cy, 7, 2);
    c.restore();
  });

  // mb_icon_2: Пони
  packer.alloc("mb_icon_2", 96, 96, (c, x, y) => {
    drawIconMedalBase(c, x, y, "rgba(245, 158, 11, 0.58)", "#fbbf24");
    const cx = x + 48;
    const cy = y + 50;
    c.save();
    // Уши
    c.fillStyle = "#451a03";
    c.beginPath();
    c.moveTo(cx - 17, cy - 14);
    c.lineTo(cx - 21, cy - 31);
    c.lineTo(cx - 6, cy - 22);
    c.moveTo(cx + 17, cy - 14);
    c.lineTo(cx + 21, cy - 31);
    c.lineTo(cx + 6, cy - 22);
    c.fill();
    c.fillStyle = "#b45309";
    c.beginPath();
    c.moveTo(cx - 15, cy - 15);
    c.lineTo(cx - 18, cy - 28);
    c.lineTo(cx - 8, cy - 21);
    c.moveTo(cx + 15, cy - 15);
    c.lineTo(cx + 18, cy - 28);
    c.lineTo(cx + 8, cy - 21);
    c.fill();
    // Шея/плечи + попона
    c.fillStyle = "#7f1d1d";
    c.beginPath();
    c.ellipse(cx, cy + 20, 24, 14, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#fde047";
    c.lineWidth = 2;
    c.stroke();
    // Голова
    c.fillStyle = "#451a03";
    c.beginPath();
    c.ellipse(cx, cy - 2, 20, 22, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#d97706";
    c.beginPath();
    c.ellipse(cx, cy - 2, 17.5, 19.5, 0, 0, Math.PI * 2);
    c.fill();
    // Морда
    c.fillStyle = "#fbbf24";
    c.beginPath();
    c.ellipse(cx, cy + 9, 13, 10, 0, 0, Math.PI * 2);
    c.fill();
    // Золотая чёлка-грива
    c.fillStyle = "#f59e0b";
    c.beginPath();
    c.moveTo(cx - 12, cy - 18);
    c.quadraticCurveTo(cx, cy - 32, cx + 13, cy - 16);
    c.quadraticCurveTo(cx + 4, cy - 8, cx - 1, cy - 13);
    c.quadraticCurveTo(cx - 7, cy - 9, cx - 12, cy - 18);
    c.fill();
    c.strokeStyle = "#fde047";
    c.lineWidth = 1.6;
    c.stroke();
    // Глаза и уздечка
    for (const sx of [-8.5, 8.5]) {
      c.fillStyle = "#090a0f";
      c.beginPath();
      c.arc(cx + sx, cy - 4, 3.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(cx + sx - 1, cy - 5, 1.2, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#78350f";
    c.fillRect(cx - 5, cy + 9, 3, 2.5);
    c.fillRect(cx + 2, cy + 9, 3, 2.5);
    c.restore();
  });

  // mb_icon_3: Гигантская лягушка
  packer.alloc("mb_icon_3", 96, 96, (c, x, y) => {
    drawIconMedalBase(c, x, y, "rgba(34, 197, 94, 0.56)", "#4ade80");
    const cx = x + 48;
    const cy = y + 54;
    c.save();
    // Глаза на макушке
    for (const sx of [-15, 15]) {
      c.fillStyle = "#052e16";
      c.beginPath();
      c.arc(cx + sx, cy - 20, 10.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#eab308";
      c.beginPath();
      c.arc(cx + sx, cy - 20, 8.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#090a0f";
      c.fillRect(cx + sx - 2, cy - 23, 4, 6);
      c.fillStyle = "#ffffff";
      c.fillRect(cx + sx - 3, cy - 24, 2.2, 2.2);
    }
    // Широкая голова/тело
    c.fillStyle = "#052e16";
    c.beginPath();
    c.ellipse(cx, cy - 1, 30, 21, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#16a34a";
    c.beginPath();
    c.ellipse(cx, cy - 1, 27.5, 18.5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#22c55e";
    c.beginPath();
    c.ellipse(cx, cy - 7, 21, 10, 0, 0, Math.PI * 2);
    c.fill();
    // Раздутое светлое горло
    c.fillStyle = "#fef08a";
    c.beginPath();
    c.ellipse(cx, cy + 11, 20, 10, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#fef9c3";
    c.beginPath();
    c.ellipse(cx - 2, cy + 9, 13, 5.5, 0, 0, Math.PI * 2);
    c.fill();
    // Широкий рот и пятна
    c.strokeStyle = "#14532d";
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(cx - 22, cy - 1);
    c.quadraticCurveTo(cx, cy + 4, cx + 22, cy - 1);
    c.stroke();
    c.fillStyle = "#14532d";
    c.beginPath();
    c.arc(cx - 12, cy - 10, 3.2, 0, Math.PI * 2);
    c.arc(cx + 10, cy - 9, 2.8, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });

  // mb_icon_4: Блуждающий дух (Wisp из WC3)
  packer.alloc("mb_icon_4", 96, 96, (c, x, y) => {
    drawIconMedalBase(c, x, y, "rgba(34, 211, 238, 0.65)", "#67e8f9");
    const cx = x + 48;
    const cy = y + 48;
    c.save();
    const aura = c.createRadialGradient(cx, cy, 4, cx, cy, 34);
    aura.addColorStop(0, "rgba(255,255,255,0.98)");
    aura.addColorStop(0.35, "rgba(103,232,249,0.85)");
    aura.addColorStop(0.75, "rgba(6,182,212,0.35)");
    aura.addColorStop(1, "rgba(6,182,212,0)");
    c.fillStyle = aura;
    c.beginPath();
    c.arc(cx, cy, 34, 0, Math.PI * 2);
    c.fill();

    // Вращающиеся рунические дуги
    c.strokeStyle = "#a5f3fc";
    c.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI / 2) + 0.25;
      c.beginPath();
      c.arc(cx, cy, 25, a0, a0 + 0.95);
      c.stroke();
    }
    // Орбитальные огоньки
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) + 0.7;
      const mx = cx + Math.cos(a) * 25;
      const my = cy + Math.sin(a) * 25;
      c.fillStyle = i % 2 === 0 ? "#86efac" : "#67e8f9";
      c.beginPath();
      c.arc(mx, my, 4.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(mx, my, 2.0, 0, Math.PI * 2);
      c.fill();
    }
    // Яркое ядро
    c.fillStyle = "#0891b2";
    c.beginPath();
    c.arc(cx, cy, 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#67e8f9";
    c.beginPath();
    c.arc(cx, cy, 11.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(cx - 1.5, cy - 1.5, 7, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });

  // 18. Иконки улучшений за семена для 2-го ряда Магазина улучшений (слоты 9..11)
  // seed_icon_speed: скорость атаки всех башен +10%
  packer.alloc("seed_icon_speed", 96, 96, (c, x, y) => {
    drawIconMedalBase(c, x, y, "rgba(251, 191, 36, 0.58)", "#fde047");
    const cx = x + 48;
    const cy = y + 48;
    c.save();
    // Круговые стрелки ускорения
    c.strokeStyle = "#fef08a";
    c.lineWidth = 4;
    c.lineCap = "round";
    c.beginPath();
    c.arc(cx, cy, 27, -2.5, -0.35);
    c.stroke();
    c.beginPath();
    c.arc(cx, cy, 27, 0.65, 2.8);
    c.stroke();

    // Центральная молния скорости
    c.fillStyle = "#7c2d12";
    c.beginPath();
    c.moveTo(cx + 5, cy - 26);
    c.lineTo(cx - 17, cy + 3);
    c.lineTo(cx - 2, cy + 3);
    c.lineTo(cx - 7, cy + 26);
    c.lineTo(cx + 18, cy - 3);
    c.lineTo(cx + 3, cy - 3);
    c.closePath();
    c.fill();

    const grad = c.createLinearGradient(cx, cy - 24, cx, cy + 24);
    grad.addColorStop(0, "#fffbeb");
    grad.addColorStop(0.5, "#fde047");
    grad.addColorStop(1, "#f97316");
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(cx + 4, cy - 23);
    c.lineTo(cx - 14, cy + 2);
    c.lineTo(cx - 1, cy + 2);
    c.lineTo(cx - 6, cy + 23);
    c.lineTo(cx + 15, cy - 2);
    c.lineTo(cx + 2, cy - 2);
    c.closePath();
    c.fill();
    c.strokeStyle = "#ffffff";
    c.lineWidth = 1.6;
    c.stroke();
    c.restore();
  });

  // seed_icon_dmg: сила атаки всех башен +10%
  packer.alloc("seed_icon_dmg", 96, 96, (c, x, y) => {
    drawIconMedalBase(c, x, y, "rgba(239, 68, 68, 0.6)", "#fca5a5");
    const cx = x + 48;
    const cy = y + 48;
    c.save();
    for (const dir of [-1, 1]) {
      c.save();
      c.translate(cx, cy);
      c.rotate(dir * 0.72);
      // Клинок меча
      c.fillStyle = "#0f172a";
      c.beginPath();
      c.moveTo(0, -30);
      c.lineTo(6.5, -14);
      c.lineTo(5.5, 13);
      c.lineTo(-5.5, 13);
      c.lineTo(-6.5, -14);
      c.closePath();
      c.fill();

      c.fillStyle = "#e2e8f0";
      c.beginPath();
      c.moveTo(0, -27);
      c.lineTo(4.5, -14);
      c.lineTo(4, 12);
      c.lineTo(-4, 12);
      c.lineTo(-4.5, -14);
      c.closePath();
      c.fill();

      c.fillStyle = "#ffffff";
      c.fillRect(-1.6, -22, 1.8, 32);

      // Золотая гарда и рукоять
      c.fillStyle = "#b45309";
      c.fillRect(-10, 11, 20, 4.5);
      c.fillStyle = "#fde047";
      c.fillRect(-9, 12, 18, 2.5);
      c.fillStyle = "#78350f";
      c.fillRect(-2.5, 15.5, 5, 9);
      c.fillStyle = "#fbbf24";
      c.beginPath();
      c.arc(0, 26, 3.6, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    // Вспышка силы в центре пересечения
    c.fillStyle = "rgba(255, 220, 120, 0.85)";
    c.beginPath();
    c.arc(cx, cy - 2, 5.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });

  // seed_icon_slow: замедление мобов -5%
  packer.alloc("seed_icon_slow", 96, 96, (c, x, y) => {
    drawIconMedalBase(c, x, y, "rgba(56, 189, 248, 0.62)", "#7dd3fc");
    const cx = x + 48;
    const cy = y + 48;
    c.save();
    // Крупная ледяная снежинка
    c.strokeStyle = "#0c4a6e";
    c.lineWidth = 6.5;
    c.lineCap = "round";
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      c.beginPath();
      c.moveTo(cx - Math.cos(a) * 26, cy - Math.sin(a) * 26);
      c.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
      c.stroke();
    }
    c.strokeStyle = "#bae6fd";
    c.lineWidth = 3.6;
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const ex = cx + Math.cos(a) * 25;
      const ey = cy + Math.sin(a) * 25;
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(ex, ey);
      c.stroke();
      const bx = cx + Math.cos(a) * 15;
      const by = cy + Math.sin(a) * 15;
      c.beginPath();
      c.moveTo(bx, by);
      c.lineTo(bx + Math.cos(a + 0.7) * 8, by + Math.sin(a + 0.7) * 8);
      c.moveTo(bx, by);
      c.lineTo(bx + Math.cos(a - 0.7) * 8, by + Math.sin(a - 0.7) * 8);
      c.stroke();
    }
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(cx, cy, 5.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });

  // 10. Доп. кастомные текстуры (снаряды и эффекты попаданий из towerAttacks)
  if (drawExtra) {
    drawExtra(packer, ctx);
  }

  canvasTex.refresh();
}

const COIN_LABEL_CACHE: string[] = [];
function getCoinLabel(amount: number): string {
  const n = Math.max(0, Math.floor(amount));
  let s = COIN_LABEL_CACHE[n];
  if (s === undefined) {
    s = `+${n}`;
    if (n <= 5000) COIN_LABEL_CACHE[n] = s;
  }
  return s;
}

interface CoinSlot {
  img: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.BitmapText;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  floorY: number;
  bouncesLeft: number;
  elapsed: number;
  duration: number;
  spinSpeed: number;
  baseScale: number;
  amount: number;
  lastAmount: number;
  hasLabel: boolean;
  isBurst: boolean;
  active: boolean;
}

/**
 * Предварительно выделенный пул спрайтов монет и BitmapText из fx_atlas без Tween и Graphics.
 */
export class CoinFxPool {
  private slots: CoinSlot[] = [];
  private freeIndices: number[] = [];
  private activeIndices: number[] = [];

  constructor(scene: Phaser.Scene, capacity: number = 96) {
    for (let i = 0; i < capacity; i++) {
      const img = scene.add
        .image(0, 0, FX_ATLAS_KEY, "fx_coin")
        .setDepth(20.5)
        .setVisible(false)
        .setActive(false);

      const label = scene.add
        .bitmapText(0, 0, HP_FONT_KEY, "+1", 15)
        .setOrigin(1, 0.5)
        .setTint(0xffea70)
        .setDepth(20.51)
        .setVisible(false)
        .setActive(false);

      this.slots.push({
        img,
        label,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        gravity: 0,
        floorY: 0,
        bouncesLeft: 0,
        elapsed: 0,
        duration: 600,
        spinSpeed: 0.012,
        baseScale: 1,
        amount: 1,
        lastAmount: 1,
        hasLabel: true,
        isBurst: false,
        active: false,
      });
      this.freeIndices.push(capacity - 1 - i);
    }

    const cleanup = () => this.clear();
    scene.events.once("shutdown", cleanup);
    scene.events.once("destroy", cleanup);
  }

  private allocSlot(): number {
    if (this.freeIndices.length > 0) {
      return this.freeIndices.pop()!;
    }
    // Переиспользуем самый старый активный слот при переполнении
    if (this.activeIndices.length > 0) {
      return this.activeIndices.shift()!;
    }
    return -1;
  }

  private applyLabelAmount(s: CoinSlot, amount: number) {
    s.amount = amount;
    if (s.lastAmount !== amount) {
      s.lastAmount = amount;
      s.label.setText(getCoinLabel(amount));
    }
  }

  public spawnSingle(x: number, y: number, amount: number = 1) {
    // Агрегируем AoE-убийства в малом радиусе, чтобы не плодить перекрывающиеся подписи
    if (amount > 0) {
      for (let i = this.activeIndices.length - 1; i >= 0; i--) {
        const s = this.slots[this.activeIndices[i]];
        if (!s.isBurst && s.hasLabel && s.elapsed < 90) {
          const dx = s.x - x;
          const dy = s.y - y;
          if (dx * dx + dy * dy <= 28 * 28) {
            this.applyLabelAmount(s, s.amount + amount);
            return;
          }
        }
      }
    }

    const idx = this.allocSlot();
    if (idx < 0) return;

    const s = this.slots[idx];
    if (!s.img.scene || s.img.scene.sys.isDestroyed) return;

    s.x = x + (Math.random() - 0.5) * 10;
    s.y = y;
    s.vx = (Math.random() - 0.5) * 18;
    s.vy = -(64 + Math.random() * 18);
    s.gravity = 24;
    s.floorY = 1e9;
    s.bouncesLeft = 0;
    s.elapsed = 0;
    s.duration = 620;
    s.spinSpeed = 0.012;
    s.baseScale = 0.92;
    s.hasLabel = amount > 0;
    s.isBurst = false;
    s.active = true;

    s.img
      .setFrame("fx_coin")
      .setPosition(s.x, s.y)
      .setAlpha(1)
      .setScale(s.baseScale)
      .setActive(true)
      .setVisible(true);

    if (s.hasLabel) {
      s.label.setTint(0xffea70);
      this.applyLabelAmount(s, amount);
      s.label
        .setPosition(s.x - 13 * s.baseScale, s.y)
        .setAlpha(1)
        .setScale(s.baseScale)
        .setActive(true)
        .setVisible(true);
    } else {
      s.label.setVisible(false).setActive(false);
    }

    this.activeIndices.push(idx);
  }

  public spawnBossBurst(
    x: number,
    y: number,
    totalAmount: number = 0,
    count: number = 13,
  ) {
    const labelIdx = Math.floor(count / 2);
    for (let i = 0; i < count; i++) {
      const idx = this.allocSlot();
      if (idx < 0) break;

      const s = this.slots[idx];
      if (!s.img.scene || s.img.scene.sys.isDestroyed) continue;

      const spread = (i / Math.max(1, count - 1)) * 2 - 1;
      s.x = x + spread * 8 + (Math.random() - 0.5) * 8;
      s.y = y - 6 + (Math.random() - 0.5) * 8;
      s.vx = spread * 95 + (Math.random() - 0.5) * 35;
      s.vy = -(135 + Math.random() * 105);
      s.gravity = 430;
      s.floorY = y + 12 + Math.random() * 18;
      s.bouncesLeft = 2;
      s.elapsed = 0;
      s.duration = 950 + Math.random() * 250;
      s.spinSpeed = 0.014 + Math.random() * 0.008;
      s.baseScale = 0.9 + Math.random() * 0.2;
      s.hasLabel = i === labelIdx && totalAmount > 0;
      s.isBurst = true;
      s.active = true;

      s.img
        .setFrame("fx_coin")
        .setPosition(s.x, s.y)
        .setAlpha(1)
        .setScale(s.baseScale)
        .setActive(true)
        .setVisible(true);

      if (s.hasLabel) {
        s.label.setTint(0xffea70);
        this.applyLabelAmount(s, totalAmount);
        s.label
          .setPosition(s.x - 13 * s.baseScale, s.y)
          .setAlpha(1)
          .setScale(s.baseScale)
          .setActive(true)
          .setVisible(true);
      } else {
        s.label.setVisible(false).setActive(false);
      }

      this.activeIndices.push(idx);
    }
  }

  public spawnSeedBurst(
    x: number,
    y: number,
    totalSeeds: number,
    count: number = 9,
  ) {
    const labelIdx = Math.floor(count / 2);
    for (let i = 0; i < count; i++) {
      const idx = this.allocSlot();
      if (idx < 0) break;

      const s = this.slots[idx];
      if (!s.img.scene || s.img.scene.sys.isDestroyed) continue;

      const spread = (i / Math.max(1, count - 1)) * 2 - 1;
      s.x = x + spread * 8 + (Math.random() - 0.5) * 8;
      s.y = y - 6 + (Math.random() - 0.5) * 8;
      s.vx = spread * 85 + (Math.random() - 0.5) * 30;
      s.vy = -(130 + Math.random() * 95);
      s.gravity = 410;
      s.floorY = y + 12 + Math.random() * 16;
      s.bouncesLeft = 2;
      s.elapsed = 0;
      s.duration = 950 + Math.random() * 220;
      s.spinSpeed = 0.011 + Math.random() * 0.007;
      s.baseScale = 0.92 + Math.random() * 0.18;
      s.hasLabel = i === labelIdx && totalSeeds > 0;
      s.isBurst = true;
      s.active = true;

      s.img
        .setFrame("fx_seed")
        .setPosition(s.x, s.y)
        .setAlpha(1)
        .setScale(s.baseScale)
        .setActive(true)
        .setVisible(true);

      if (s.hasLabel) {
        s.label.setTint(0x8aff8a);
        this.applyLabelAmount(s, totalSeeds);
        s.label
          .setPosition(s.x - 13 * s.baseScale, s.y)
          .setAlpha(1)
          .setScale(s.baseScale)
          .setActive(true)
          .setVisible(true);
      } else {
        s.label.setVisible(false).setActive(false);
      }

      this.activeIndices.push(idx);
    }
  }

  public update(deltaMs: number) {
    const active = this.activeIndices;
    if (active.length === 0) return;

    const dt = deltaMs * 0.001;
    for (let i = active.length - 1; i >= 0; i--) {
      const idx = active[i];
      const s = this.slots[idx];
      s.elapsed += deltaMs;

      if (s.elapsed >= s.duration || !s.img.scene || s.img.scene.sys.isDestroyed) {
        s.active = false;
        s.img.setVisible(false).setActive(false);
        if (s.hasLabel) {
          s.label.setVisible(false).setActive(false);
        }
        active[i] = active[active.length - 1];
        active.pop();
        this.freeIndices.push(idx);
        continue;
      }

      s.vy += s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (s.bouncesLeft > 0 && s.y >= s.floorY && s.vy > 0) {
        s.y = s.floorY;
        s.vy = -Math.abs(s.vy) * 0.52;
        s.vx *= 0.8;
        s.bouncesLeft--;
      }

      const fadeStart = s.duration * 0.65;
      const alpha =
        s.elapsed > fadeStart
          ? Math.max(0, 1 - (s.elapsed - fadeStart) / (s.duration - fadeStart))
          : 1;

      const spinX = Math.cos(s.elapsed * s.spinSpeed) * s.baseScale;
      s.img.setPosition(s.x, s.y).setScale(spinX, s.baseScale).setAlpha(alpha);
      if (s.hasLabel) {
        s.label
          .setPosition(s.x - 13 * s.baseScale, s.y)
          .setScale(s.baseScale)
          .setAlpha(alpha);
      }
    }
  }

  public clear() {
    for (let i = 0; i < this.activeIndices.length; i++) {
      const idx = this.activeIndices[i];
      const s = this.slots[idx];
      s.active = false;
      if (s.img.scene && !s.img.scene.sys.isDestroyed) {
        s.img.setVisible(false).setActive(false);
        s.label.setVisible(false).setActive(false);
      }
      this.freeIndices.push(idx);
    }
    this.activeIndices.length = 0;
  }
}

function registerHpBitmapFont(scene: Phaser.Scene): void {
  if (scene.cache.bitmapFont.exists(HP_FONT_KEY)) return;

  const charsStr = "0123456789/+-!%";
  const fontSize = 22; // рендерим в 2x, рисуем на scale 0.5 (или size 11) для чёткости
  const cellH = 32;
  const texW = 512;
  const texH = 32;

  const canvasTex = scene.textures.createCanvas(HP_FONT_TEX_KEY, texW, texH);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, texW, texH);
  ctx.font = `bold ${fontSize}px GameFont, "Trebuchet MS", sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.lineJoin = "round";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#000000";
  ctx.fillStyle = "#ffffff";

  const charsData: Record<number, any> = {};
  let cursorX = 2;

  for (let i = 0; i < charsStr.length; i++) {
    const ch = charsStr[i];
    const code = ch.charCodeAt(0);
    const metrics = ctx.measureText(ch);
    const advance = Math.ceil(metrics.width);
    const w = advance + 6;
    const drawX = cursorX + 3;
    const drawY = cellH / 2 + 1;

    ctx.strokeText(ch, drawX, drawY);
    ctx.fillText(ch, drawX, drawY);

    charsData[code] = {
      x: cursorX,
      y: 0,
      width: w,
      height: cellH,
      centerX: Math.floor(w / 2),
      centerY: Math.floor(cellH / 2),
      xOffset: 0,
      yOffset: 0,
      xAdvance: advance + 1,
      data: {},
      kerning: {},
      u0: cursorX / texW,
      v0: 1,
      u1: (cursorX + w) / texW,
      v1: 0,
    };

    cursorX += w + 2;
  }

  canvasTex.refresh();

  scene.cache.bitmapFont.add(HP_FONT_KEY, {
    data: {
      retroFont: false,
      font: HP_FONT_TEX_KEY,
      size: fontSize,
      lineHeight: cellH,
      chars: charsData,
    },
    texture: HP_FONT_TEX_KEY,
    frame: null,
  });
}
