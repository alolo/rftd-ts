import * as Phaser from "phaser";
import type { EnemyStats } from "./EnemyTypes";

export class EnemyRenderer {
  public sprite: Phaser.GameObjects.Sprite;
  public hpBar: Phaser.GameObjects.Graphics;
  public hpText: Phaser.GameObjects.Text;
  public stunIcon: Phaser.GameObjects.Graphics;
  public statusAura: Phaser.GameObjects.Graphics;
  public statusParticles: Phaser.GameObjects.Graphics;
  public readonly scale: number;
  public readonly topY: number;

  private particleTime = 0;
  private currentTint: number | null = null;
  private auraDrawn = false;
  private particlesDrawn = false;
  private stunDrawn = false;
  private stunVisible = false;
  private lastFlipX: boolean | null = null;
  // Переиспользуемые точки звёзд оглушения (без аллокаций каждый кадр).
  private readonly starPts: Phaser.Math.Vector2[] = [];
  private readonly starShadowPts: Phaser.Math.Vector2[] = [];

  private baseKey: string;
  private currentDirection: "front" | "side" | "back" | null = null;

  constructor(scene: Phaser.Scene, stats: EnemyStats, cellSize: number) {
    for (let i = 0; i < 10; i++) {
      this.starPts.push(new Phaser.Math.Vector2());
      this.starShadowPts.push(new Phaser.Math.Vector2());
    }
    this.baseKey = `mob_${stats.studioMobId}`;
    const sideKey = `${this.baseKey}_side`;
    const sideFrame = `${sideKey}_0`;
    const sideAnim = `${sideKey}_walk`;

if (!scene.textures.exists(sideKey)) {
  console.error(`[EnemyRenderer] Missing texture: ${sideKey}, using fallback`);
  // Fallback: используем красный квадрат Phaser по умолчанию.
  // Игра не крашится, моб выглядит как красный маркер — сразу видно, кого не хватает.
  this.baseKey = "__DEFAULT";
  // ↓ продолжаем инициализацию с фолбэком
  this.scale = stats.radius ? stats.radius / 18 : 1;
  this.topY = 0;
  this.sprite = scene.add.sprite(0, 0, "__DEFAULT");
  this.sprite.setTint(0xff0000);
  this.hpBar = scene.add.graphics();
  this.hpText = scene.add.text(0, -20, "", {
    fontSize: "11px",
    color: "#ffffff",
    fontStyle: "bold",
    stroke: "#000000",
    strokeThickness: 3,
  }).setOrigin(0.5);
    this.stunIcon = scene.add.graphics();
    this.stunIcon.setPosition(0, -34);
    this.stunIcon.setVisible(false);
  this.statusAura = scene.add.graphics();
  this.statusParticles = scene.add.graphics();
  this.sprite.setDisplaySize(cellSize * 0.5, cellSize * 0.5);
  return;
}

    const baseRadius = 18;
    const scale = stats.radius ? stats.radius / baseRadius : 1;
    const feetLocalY = 24;
    const yShift = -feetLocalY * (scale - 1);

    this.scale = scale;
    this.topY = yShift - (cellSize * scale) / 2; // локальный Y верхней грани кадра спрайта

    this.sprite = scene.add.sprite(0, 0, sideKey, sideFrame);
    this.sprite.setDisplaySize(cellSize * scale, cellSize * scale);
    this.sprite.setOrigin(0.5, 0.5);
    this.sprite.setY(yShift);

    if (scene.anims.exists(sideAnim)) {
      this.sprite.play(sideAnim);
      this.currentDirection = "side";
    }

    this.hpBar = scene.add.graphics();

    this.hpText = scene.add
      .text(0, this.topY - 22, "", {
        fontSize: "11px",
        color: "#ffffff",
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.stunIcon = scene.add.graphics();
    this.stunIcon.setVisible(false);

    this.statusAura = scene.add.graphics();
    this.statusParticles = scene.add.graphics();

    this.hpBar.setY(yShift);
    this.hpText.setY(this.hpText.y + yShift);
    this.stunIcon.setY(this.topY - 34 + yShift);
  }

  public setDirection(
    direction: "front" | "side" | "back",
    flipX: boolean,
  ): void {
    if (this.currentDirection !== direction) {
      const animKey = `${this.baseKey}_${direction}_walk`;
      if (this.sprite.scene.anims.exists(animKey)) {
        this.sprite.play(animKey);
        this.currentDirection = direction;
      }
    }

    // Только боковой ракурс флипается. Фронт и спина симметричны.
    const flip = direction === "side" ? flipX : false;
    if (flip !== this.lastFlipX) {
      this.lastFlipX = flip;
      this.sprite.setFlipX(flip);
    }
  }
    public updateStatusEffects(
    delta: number,
    cellSize: number,
    status: { slow: boolean; poison: boolean; burn: boolean; stun: boolean },
  ) {
    const tinted = status.slow || status.poison || status.burn;
    const any = tinted || status.stun;

    // ---------- 1. Tint спрайта ----------
    if (tinted) {
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      if (status.slow) {
        r += 0x88;
        g += 0xbb;
        b += 0xff;
        n++;
      }
      if (status.poison) {
        r += 0x88;
        g += 0xff;
        b += 0x88;
        n++;
      }
      if (status.burn) {
        r += 0xff;
        g += 0xaa;
        b += 0x66;
        n++;
      }
      const tint = (((r / n) | 0) << 16) | (((g / n) | 0) << 8) | ((b / n) | 0);

      if (tint !== this.currentTint) {
        this.sprite.setTint(tint);
        this.currentTint = tint;
      }
    } else if (this.currentTint !== null) {
      this.sprite.clearTint();
      this.currentTint = null;
    }

    // ---------- 2. Аура + частицы статусов ----------
    // Чистим только те Graphics, в которых что-то было нарисовано в прошлом кадре.
    if (this.auraDrawn) {
      this.statusAura.clear();
      this.auraDrawn = false;
    }
    if (this.particlesDrawn) {
      this.statusParticles.clear();
      this.particlesDrawn = false;
    }
    if (this.stunDrawn) {
      this.stunIcon.clear();
      this.stunDrawn = false;
    }

    if (!any) {
      if (this.stunVisible) {
        this.stunIcon.setVisible(false);
        this.stunVisible = false;
      }
      return;
    }

    this.particleTime += delta;

    const t = this.particleTime * 0.001;
    const pulse = 0.6 + Math.sin(this.particleTime * 0.008) * 0.4;
    const spriteBaseY = this.sprite.y;
    const spriteHalfH = (cellSize * this.scale) / 2;
    const feetY = spriteBaseY + spriteHalfH - 4;
    const bodyY = spriteBaseY;

    // Аура: эллипс под мобом
    const auraW = cellSize * 0.9;
    const auraH = cellSize * 0.32;
    if (status.slow) {
      this.statusAura.fillStyle(0x66aaff, 0.25 + pulse * 0.2);
      this.statusAura.fillEllipse(0, feetY, auraW, auraH);
      // Бегущий морозный ободок вокруг ауры.
      this.statusAura.lineStyle(1.5, 0xcdeaff, 0.55 + pulse * 0.25);
      this.statusAura.strokeEllipse(0, feetY, auraW * (0.86 + pulse * 0.08), auraH * (0.86 + pulse * 0.08));
    }
    if (status.poison) {
      this.statusAura.fillStyle(0x44ff44, 0.25 + pulse * 0.2);
      this.statusAura.fillEllipse(0, feetY, auraW * 0.85, auraH * 0.85);
    }
    if (status.burn) {
      this.statusAura.fillStyle(0xff8822, 0.3 + pulse * 0.25);
      this.statusAura.fillEllipse(0, feetY, auraW * 0.9, auraH * 0.9);
    }
    if (status.stun) {
      // Золотое кольцо и кружащиеся искры у ног оглушённого моба.
      this.statusAura.fillStyle(0xffd34d, 0.12 + pulse * 0.1);
      this.statusAura.fillEllipse(0, feetY, auraW * 0.8, auraH * 0.7);
      this.statusAura.lineStyle(2, 0xffd34d, 0.55 + pulse * 0.25);
      const DASHES = 8;
      for (let i = 0; i < DASHES; i++) {
        const a0 = t * 1.8 + (i / DASHES) * Math.PI * 2;
        const a1 = a0 + 0.24;
        this.statusAura.beginPath();
        for (let k = 0; k <= 4; k++) {
          const a = a0 + ((a1 - a0) * k) / 4;
          const px = Math.cos(a) * auraW * 0.48;
          const py = feetY + Math.sin(a) * auraH * 0.48;
          if (k === 0) this.statusAura.moveTo(px, py);
          else this.statusAura.lineTo(px, py);
        }
        this.statusAura.strokePath();
      }
    }

    // Частицы
    const PARTICLE_COUNT = 3;
    if (status.slow || status.poison || status.burn) this.auraDrawn = true;
    if (status.stun) {
      this.auraDrawn = true;
      this.stunDrawn = true;
    }

    // Яд — зелёные пузырьки, поднимаются
    if (status.poison) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const phase = (t * 0.8 + i / PARTICLE_COUNT) % 1;
        const px = (i - 1) * 10 + Math.sin(t * 4 + i * 1.7) * 3;
        const py = bodyY - phase * 30;
        const alpha = 1 - phase;
        this.statusParticles.fillStyle(0x66ff66, alpha * 0.9);
        this.statusParticles.fillCircle(px, py, 2 + (1 - phase) * 1.5);
        // Блик и контур пузырька.
        this.statusParticles.lineStyle(1, 0x1f7a1f, alpha * 0.7);
        this.statusParticles.strokeCircle(px, py, 2.4 + (1 - phase) * 1.5);
        this.statusParticles.fillStyle(0xd8ffd8, alpha * 0.85);
        this.statusParticles.fillCircle(px - 1, py - 1, 0.9);
      }
    }

    // Горение — язычки пламени, поднимаются и колеблются
    if (status.burn) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const phase = (t * 1.3 + i / PARTICLE_COUNT) % 1;
        const wobble = Math.sin(t * 9 + i * 2.3) * 3;
        const px = (i - 1) * 10 + wobble;
        const py = bodyY - 4 - phase * 35;
        const alpha = 1 - phase;
        const h = 7 + Math.sin(t * 12 + i) * 1.5;
        // Внешний ореол пламени (остроконечный).
        this.statusParticles.fillStyle(0xff5500, alpha * 0.75);
        this.statusParticles.fillTriangle(px, py - h, px - 4, py + 2, px + 4, py + 2);
        this.statusParticles.fillCircle(px, py + 1.5, 3.2);
        // Ядро пламени.
        this.statusParticles.fillStyle(0xffdd44, alpha);
        this.statusParticles.fillTriangle(px, py - h * 0.55, px - 2, py + 1.5, px + 2, py + 1.5);
        this.statusParticles.fillCircle(px, py + 1.5, 1.6);
      }
    }

    // Замедление — вращающиеся снежинки и морозные искры
    if (status.slow) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const phase = (t * 0.9 + i / PARTICLE_COUNT) % 1;
        const angle = t * 3 + i * 2.1;
        const radius = 15 + Math.sin(phase * Math.PI) * 5;
        const px = Math.cos(angle) * radius;
        const py = bodyY + Math.sin(phase * Math.PI * 2) * 8 - 5;
        const alpha = 0.45 + Math.sin(phase * Math.PI) * 0.55;
        const spin = t * 2.2 + i;
        const flakeR = 3.2 + (1 - Math.abs(phase - 0.5) * 2) * 1.2;
        // Лучи снежинки.
        this.statusParticles.lineStyle(1.3, 0xdff4ff, alpha);
        for (let k = 0; k < 3; k++) {
          const a = spin + (k * Math.PI) / 3;
          this.statusParticles.lineBetween(
            px - Math.cos(a) * flakeR,
            py - Math.sin(a) * flakeR,
            px + Math.cos(a) * flakeR,
            py + Math.sin(a) * flakeR,
          );
        }
        this.statusParticles.fillStyle(0xffffff, alpha);
        this.statusParticles.fillCircle(px, py, 1.1);
      }
    }

    if (status.poison || status.burn || status.slow) this.particlesDrawn = true;

    // ---------- 3. Оглушение: кружащиеся золотые звёзды над головой ----------
    if (status.stun) {
      if (!this.stunVisible) {
        this.stunIcon.setVisible(true);
        this.stunVisible = true;
      }
      const glow = 0.55 + Math.sin(t * 6) * 0.25;
      // Орбита и дуги.
      this.stunIcon.lineStyle(1.4, 0xffd34d, 0.45 + glow * 0.25);
      this.stunIcon.strokeEllipse(0, 0, 30, 10);
      this.stunIcon.lineStyle(1, 0xfff3b0, 0.45);
      const DASHES = 6;
      for (let i = 0; i < DASHES; i++) {
        const a = t * 3 + (i / DASHES) * Math.PI * 2;
        const x1 = Math.cos(a) * 15;
        const y1 = Math.sin(a) * 5;
        this.stunIcon.fillStyle(0xfff3b0, 0.75);
        this.stunIcon.fillCircle(x1, y1, 1.1);
      }
      // Три звезды на орбите (за звёздами лёгкая тень).
      for (let i = 0; i < 3; i++) {
        const a = t * 4.2 + (i / 3) * Math.PI * 2;
        const sx = Math.cos(a) * 13;
        const sy = Math.sin(a) * 4.2;
        const depth = 0.7 + 0.3 * Math.sin(a);
        const outer = 5 * depth;
        const inner = 2.2 * depth;
        const rot = t * 4 + i * 1.4;
        const pts = this.starPts;
        const shadowPts = this.starShadowPts;
        for (let k = 0; k < 10; k++) {
          const rr = k % 2 === 0 ? outer : inner;
          const ang = rot + (k * Math.PI) / 5 - Math.PI / 2;
          const px = sx + Math.cos(ang) * rr;
          const py = sy + Math.sin(ang) * rr;
          pts[k].x = px;
          pts[k].y = py;
          shadowPts[k].x = px + 0.8;
          shadowPts[k].y = py + 1;
        }
        this.stunIcon.fillStyle(0x4a2c00, 0.55);
        this.stunIcon.fillPoints(shadowPts, true);
        this.stunIcon.fillStyle(0xfff29a, 0.95);
        this.stunIcon.fillPoints(pts, true);
        this.stunIcon.lineStyle(1, 0xffffff, 0.75);
        this.stunIcon.strokePoints(pts, true);
      }
      // Центральная вспышка, пульсирующая при оглушении.
      this.stunIcon.fillStyle(0xffe27a, 0.85);
      this.stunIcon.fillCircle(0, 0, 2 + Math.sin(t * 10) * 0.6);
    } else if (this.stunVisible) {
      this.stunIcon.setVisible(false);
      this.stunVisible = false;
    }
  }
}
