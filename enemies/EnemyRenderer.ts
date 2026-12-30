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

  private baseKey: string;
  private currentDirection: "front" | "side" | "back" | null = null;

  constructor(scene: Phaser.Scene, stats: EnemyStats, cellSize: number) {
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
    this.sprite.setFlipX(direction === "side" ? flipX : false);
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
      const colors: number[] = [];
      if (status.slow) colors.push(0x88bbff);
      if (status.poison) colors.push(0x88ff88);
      if (status.burn) colors.push(0xffaa66);

      let r = 0;
      let g = 0;
      let b = 0;
      for (const c of colors) {
        r += (c >> 16) & 0xff;
        g += (c >> 8) & 0xff;
        b += c & 0xff;
      }
      const n = colors.length;
      const tint = ((Math.floor(r / n) << 16) | (Math.floor(g / n) << 8) | Math.floor(b / n)) >>> 0;

      if (tint !== this.currentTint) {
        this.sprite.setTint(tint);
        this.currentTint = tint;
      }
    } else if (this.currentTint !== null) {
      this.sprite.clearTint();
      this.currentTint = null;
    }

    // ---------- 2. Аура + частицы статусов ----------
    this.statusAura.clear();
    this.statusParticles.clear();
    this.stunIcon.clear();

    if (!any) {
      this.stunIcon.setVisible(false);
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

    // ---------- 3. Оглушение: кружащиеся золотые звёзды над головой ----------
    if (status.stun) {
      this.stunIcon.setVisible(true);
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
        const pts: Phaser.Math.Vector2[] = [];
        for (let k = 0; k < 10; k++) {
          const rr = k % 2 === 0 ? outer : inner;
          const ang = rot + (k * Math.PI) / 5 - Math.PI / 2;
          pts.push(new Phaser.Math.Vector2(sx + Math.cos(ang) * rr, sy + Math.sin(ang) * rr));
        }
        this.stunIcon.fillStyle(0x4a2c00, 0.55);
        this.stunIcon.fillPoints(pts.map((p) => new Phaser.Math.Vector2(p.x + 0.8, p.y + 1)), true);
        this.stunIcon.fillStyle(0xfff29a, 0.95);
        this.stunIcon.fillPoints(pts, true);
        this.stunIcon.lineStyle(1, 0xffffff, 0.75);
        this.stunIcon.strokePoints(pts, true);
      }
      // Центральная вспышка, пульсирующая при оглушении.
      this.stunIcon.fillStyle(0xffe27a, 0.85);
      this.stunIcon.fillCircle(0, 0, 2 + Math.sin(t * 10) * 0.6);
    } else {
      this.stunIcon.setVisible(false);
    }
  }
}
