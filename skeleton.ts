import * as Phaser from "phaser";
import { Enemy } from "./enemies/enemy";

const BONE = 0xe9e2ce;
const BONE_LIGHT = 0xfff8e6;
const BONE_SHADE = 0xb3a992;
const OUTLINE = 0x241a35;
const ARMOR = 0x3c235c;
const ARMOR_LIGHT = 0x7a4bb0;
const METAL = 0xd8e2ee;

const MOVE_SPEED = 112;
const MELEE_RANGE = 42;
const ATTACK_REACH = 76;
const ATTACK_ANIM_MS = 340;
const ATTACK_HIT_RATIO = 0.42;
const BODY_SCALE = 1.05;

/**
 * Скелет, призываемый Цитаделью тьмы.
 * Полностью нарисован примитивами и анимирован кодом: ходит к ближайшему мобу,
 * рубит его мечом в ближнем бою и наносит реальный урон.
 */
export class Skeleton {
  public isDead: boolean = false;
  public x: number;
  public y: number;

  private scene: Phaser.Scene;
  private damage: number = 249;
  private fireRate: number = 1600;
  private lastAttackTime: number = -Infinity;

  private container: Phaser.GameObjects.Container;
  private root: Phaser.GameObjects.Container;
  private aura: Phaser.GameObjects.Graphics;
  private leftLeg: Phaser.GameObjects.Container;
  private rightLeg: Phaser.GameObjects.Container;
  private backArm: Phaser.GameObjects.Container;
  private swordArm: Phaser.GameObjects.Container;
  private torso: Phaser.GameObjects.Graphics;
  private head: Phaser.GameObjects.Container;
  private eyes: Phaser.GameObjects.Graphics;
  private lifespanTimer: Phaser.Time.TimerEvent;

  private facing: 1 | -1 = 1;
  private walkPhase = 0;
  private clock = 0;
  private attacking = false;
  private attackTimer = 0;
  private attackHitApplied = false;
  private attackTarget: Enemy | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.x = x;
    this.y = y;

    this.aura = scene.add.graphics();
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x0b0616, 0.38);
    shadow.fillEllipse(0, 1, 31, 11);

    this.root = scene.add.container(0, 0);

    // Дальняя рука (позади корпуса).
    this.backArm = scene.add.container(-7.5, -25);
    const backArmG = scene.add.graphics();
    backArmG.lineStyle(5.2, OUTLINE, 1);
    backArmG.lineBetween(0, 0, -1.6, 7.5);
    backArmG.lineBetween(-1.6, 7.5, -0.5, 14);
    backArmG.lineStyle(2.8, BONE_SHADE, 1);
    backArmG.lineBetween(0, 0, -1.6, 7.5);
    backArmG.lineBetween(-1.6, 7.5, -0.5, 14);
    backArmG.fillStyle(OUTLINE, 1);
    backArmG.fillCircle(-1.6, 7.5, 2.5);
    backArmG.fillStyle(BONE_SHADE, 1);
    backArmG.fillCircle(-1.6, 7.5, 1.5);
    backArmG.fillStyle(OUTLINE, 1);
    backArmG.fillCircle(-0.5, 14, 2.5);
    backArmG.fillStyle(BONE_SHADE, 1);
    backArmG.fillCircle(-0.5, 14, 1.5);
    this.backArm.add(backArmG);

    this.leftLeg = this.createLeg(-4.4, -1);
    this.rightLeg = this.createLeg(4.4, 1);

    // Таз, позвоночник, рёбра и рваный фиолетовый плащ.
    this.torso = scene.add.graphics();
    this.torso.fillStyle(0x2b1645, 0.95);
    this.torso.fillTriangle(-7, -26, 7, -26, 4, -14);
    this.torso.fillTriangle(-7, -26, 4, -14, 1, -18);
    this.torso.fillTriangle(1, -18, 4, -14, -2, -12);
    this.torso.fillTriangle(-7, -26, 1, -18, -5, -15);
    this.torso.lineStyle(1.2, 0x7a4bb0, 0.55);
    this.torso.lineBetween(-6.5, -25.5, -4.8, -15.5);

    this.torso.fillStyle(OUTLINE, 1);
    this.torso.fillRoundedRect(-5.8, -17.6, 11.6, 6.2, 2.4);
    this.torso.fillStyle(BONE, 1);
    this.torso.fillRoundedRect(-4.7, -16.7, 9.4, 4.4, 1.8);
    this.torso.fillStyle(BONE_SHADE, 0.7);
    this.torso.fillCircle(0, -14.6, 1.6);

    this.torso.lineStyle(5.4, OUTLINE, 1);
    this.torso.lineBetween(0, -15.5, 0, -25.5);
    this.torso.lineStyle(2.8, BONE_SHADE, 1);
    this.torso.lineBetween(0, -15.5, 0, -25.5);

    // Тёмная грудная клетка и рёбра.
    this.torso.fillStyle(0x1d132e, 0.92);
    this.torso.fillEllipse(0, -22, 15.5, 13);
    for (let i = 0; i < 3; i++) {
      const ry = -25.4 + i * 3.1;
      this.torso.lineStyle(4.2, OUTLINE, 1);
      this.torso.lineBetween(-6.2, ry, 6.2, ry);
      this.torso.lineStyle(2.2, i === 1 ? BONE_LIGHT : BONE, 1);
      this.torso.lineBetween(-5.7, ry, 5.7, ry);
    }
    this.torso.lineStyle(3.4, OUTLINE, 1);
    this.torso.lineBetween(0, -26.6, 0, -16.8);
    this.torso.lineStyle(1.9, BONE_LIGHT, 1);
    this.torso.lineBetween(0, -26.2, 0, -17.2);

    // Плечевые суставы и шея.
    this.torso.fillStyle(OUTLINE, 1);
    this.torso.fillCircle(-7.5, -25, 3.7);
    this.torso.fillCircle(7.5, -25, 3.7);
    this.torso.fillStyle(BONE_SHADE, 1);
    this.torso.fillCircle(-7.5, -25, 2.4);
    this.torso.fillCircle(7.5, -25, 2.4);
    this.torso.lineStyle(4.6, OUTLINE, 1);
    this.torso.lineBetween(0, -25.5, 0, -29.5);
    this.torso.lineStyle(2.4, BONE, 1);
    this.torso.lineBetween(0, -25.5, 0, -29.5);

    this.head = this.createHead();
    this.swordArm = this.createSwordArm();

    this.root.add([
      this.backArm,
      this.leftLeg,
      this.rightLeg,
      this.torso,
      this.head,
      this.swordArm,
    ]);

    this.container = scene.add.container(x, y, [this.aura, shadow, this.root]);
    this.container.setDepth(17.7 + y * 0.0004);

    // Появление: скелет вырастает из фиолетового вихря.
    this.root.setScale(0.35);
    scene.tweens.add({
      targets: this.root,
      scale: 1,
      duration: 280,
      ease: "Back.out",
    });
    this.spawnSummonEffect(x, y);

    this.lifespanTimer = scene.time.addEvent({
      delay: 15000,
      callback: () => this.destroy(),
    });

    this.updatePose(0, true);
  }

  private createLeg(offsetX: number, footDir: number): Phaser.GameObjects.Container {
    const leg = this.scene.add.container(offsetX, -13);
    const g = this.scene.add.graphics();
    // Контур.
    g.lineStyle(5.6, OUTLINE, 1);
    g.lineBetween(0, 0, 0, 7);
    g.lineBetween(0, 7, footDir * 3.6, 11);
    // Кость.
    g.lineStyle(3.2, BONE, 1);
    g.lineBetween(0, 0, 0, 7);
    g.lineBetween(0, 7, footDir * 3.6, 11);
    // Коленный сустав.
    g.fillStyle(OUTLINE, 1);
    g.fillCircle(0, 7, 2.7);
    g.fillStyle(BONE_LIGHT, 1);
    g.fillCircle(0, 7, 1.6);
    // Стопа.
    g.fillStyle(OUTLINE, 1);
    g.fillCircle(footDir * 4, 11.2, 2.3);
    g.fillStyle(BONE_LIGHT, 1);
    g.fillCircle(footDir * 4, 11.2, 1.3);
    leg.add(g);
    return leg;
  }

  private createHead(): Phaser.GameObjects.Container {
    const head = this.scene.add.container(0, -32);
    const g = this.scene.add.graphics();

    // Тёмные рога — знак Цитадели тьмы.
    g.fillStyle(OUTLINE, 1);
    g.fillTriangle(-4.3, -4.6, -7.8, -10.4, -2.4, -6.3);
    g.fillTriangle(4.3, -4.6, 7.8, -10.4, 2.4, -6.3);
    g.fillStyle(0x5a3488, 1);
    g.fillTriangle(-4.6, -5.6, -6.9, -9.3, -3.0, -6.5);
    g.fillTriangle(4.6, -5.6, 6.9, -9.3, 3.0, -6.5);

    // Череп.
    g.fillStyle(OUTLINE, 1);
    g.fillCircle(0, 0, 7.4);
    g.fillStyle(BONE, 1);
    g.fillCircle(0, 0, 6.2);
    g.fillStyle(BONE_SHADE, 0.4);
    g.fillEllipse(1.4, 2.4, 6.4, 4);
    g.fillStyle(BONE_LIGHT, 0.65);
    g.fillEllipse(-2.4, -3.1, 4.2, 2.2);

    // Челюсть и зубы.
    g.fillStyle(OUTLINE, 1);
    g.fillRoundedRect(-4.7, 2.6, 9.4, 5.1, 2);
    g.fillStyle(BONE, 1);
    g.fillRoundedRect(-3.7, 3.1, 7.4, 3.9, 1.4);
    g.lineStyle(1, OUTLINE, 0.9);
    g.lineBetween(-1.2, 4.1, -1.2, 6.6);
    g.lineBetween(0, 4.1, 0, 6.9);
    g.lineBetween(1.2, 4.1, 1.2, 6.6);

    // Глазницы и нос.
    g.fillStyle(0x150e23, 1);
    g.fillCircle(-2.6, -0.8, 2.3);
    g.fillCircle(2.6, -0.8, 2.3);
    g.fillTriangle(0, 0.7, -1.1, 2.5, 1.1, 2.5);

    // Трещина на лбу.
    g.lineStyle(1, OUTLINE, 0.7);
    g.lineBetween(3.8, -4.1, 2.4, -2.9);
    g.lineBetween(2.4, -2.9, 3.0, -2.2);

    this.eyes = this.scene.add.graphics();
    this.eyes.fillStyle(0xc98bff, 0.35);
    this.eyes.fillCircle(-2.6, -0.8, 2.05);
    this.eyes.fillCircle(2.6, -0.8, 2.05);
    this.eyes.fillStyle(0xe9d5ff, 1);
    this.eyes.fillCircle(-2.6, -0.8, 1.15);
    this.eyes.fillCircle(2.6, -0.8, 1.15);
    this.eyes.fillStyle(0xffffff, 1);
    this.eyes.fillCircle(-2.9, -1.1, 0.48);
    this.eyes.fillCircle(2.3, -1.1, 0.48);

    head.add([g, this.eyes]);
    return head;
  }

  private createSwordArm(): Phaser.GameObjects.Container {
    const arm = this.scene.add.container(7.5, -25);
    const g = this.scene.add.graphics();

    // Кость руки: плечо -> локоть -> кисть.
    g.lineStyle(5.4, OUTLINE, 1);
    g.lineBetween(0, 0, 3.4, 6.6);
    g.lineBetween(3.4, 6.6, 7.4, 9.4);
    g.lineStyle(2.9, BONE, 1);
    g.lineBetween(0, 0, 3.4, 6.6);
    g.lineBetween(3.4, 6.6, 7.4, 9.4);
    g.fillStyle(OUTLINE, 1);
    g.fillCircle(3.4, 6.6, 2.6);
    g.fillStyle(BONE_LIGHT, 1);
    g.fillCircle(3.4, 6.6, 1.6);

    // Рукоять меча.
    g.lineStyle(4.6, OUTLINE, 1);
    g.lineBetween(6.2, 10.4, 10.4, 8.4);
    g.lineStyle(2.6, 0x7a5230, 1);
    g.lineBetween(6.2, 10.4, 10.4, 8.4);

    // Гарда.
    g.lineStyle(4.2, OUTLINE, 1);
    g.lineBetween(8.2, 4.8, 12.6, 11.2);
    g.lineStyle(2.3, 0xc9a441, 1);
    g.lineBetween(8.2, 4.8, 12.6, 11.2);
    g.fillStyle(0xc9a441, 1);
    g.fillCircle(8.2, 4.8, 1.6);
    g.fillCircle(12.6, 11.2, 1.6);

    // Клинок.
    const blade: Phaser.Math.Vector2[] = [
      new Phaser.Math.Vector2(10.0, 5.5),
      new Phaser.Math.Vector2(29.6, 0.1),
      new Phaser.Math.Vector2(12.4, 10.5),
    ];
    g.fillStyle(METAL, 1);
    g.fillPoints(blade, true);
    g.lineStyle(2.1, OUTLINE, 1);
    g.strokePoints(blade, true);
    g.lineStyle(1, 0xffffff, 0.75);
    g.lineBetween(11.2, 8.0, 27.2, 1.0);
    // Фиолетовая руна на клинке.
    g.lineStyle(1.4, 0xc084fc, 0.95);
    g.lineBetween(15.5, 6.2, 18.8, 4.9);
    g.lineBetween(16.8, 4.8, 18.0, 6.8);

    // Тёмный наплечник с фиолетовым самоцветом.
    g.fillStyle(OUTLINE, 1);
    g.fillCircle(0, 0, 4.8);
    g.fillStyle(ARMOR, 1);
    g.fillCircle(0, 0, 3.7);
    g.fillStyle(ARMOR_LIGHT, 0.95);
    g.fillCircle(-1.1, -1.1, 1.35);
    g.fillStyle(0xe9d5ff, 0.9);
    g.fillCircle(-1.4, -1.4, 0.55);

    arm.add(g);
    return arm;
  }

  private spawnSummonEffect(x: number, y: number) {
    const ring = this.scene.add.graphics().setPosition(x, y).setDepth(17.5);
    ring.fillStyle(0x7a3ab8, 0.2);
    ring.fillEllipse(0, 0, 28, 13);
    ring.lineStyle(2.2, 0xb47cff, 0.85);
    ring.strokeEllipse(0, 0, 28, 13);
    ring.fillStyle(0xe9d5ff, 0.9);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ring.fillCircle(Math.cos(a) * 17, Math.sin(a) * 7, 1.8);
    }
    this.scene.tweens.add({
      targets: ring,
      scaleX: 1.9,
      scaleY: 1.9,
      alpha: 0,
      duration: 420,
      ease: "Quad.easeOut",
      onComplete: () => ring.destroy(),
    });
  }

  private spawnHitEffect(tx: number, ty: number, dir: number) {
    const fx = this.scene.add.graphics().setPosition(tx, ty).setDepth(17.2);
    fx.setRotation(dir < 0 ? Math.PI + 0.35 : -0.35);
    // Дуга удара мечом.
    fx.lineStyle(5, 0x7a3ab8, 0.55);
    fx.beginPath();
    fx.arc(0, 0, 18, -1.05, 0.95);
    fx.strokePath();
    fx.lineStyle(2.4, 0xf3e8ff, 0.95);
    fx.beginPath();
    fx.arc(0, 0, 18, -0.95, 0.85);
    fx.strokePath();
    // Искры.
    fx.fillStyle(0xd8b4fe, 0.95);
    for (let i = 0; i < 5; i++) {
      const a = -0.8 + i * 0.4;
      fx.fillCircle(Math.cos(a) * 21, Math.sin(a) * 21, 1.9);
    }
    // Короткая вспышка в точке попадания.
    fx.fillStyle(0xffffff, 0.65);
    fx.fillCircle(0, 0, 5.5);
    this.scene.tweens.add({
      targets: fx,
      scale: 1.35,
      alpha: 0,
      duration: 190,
      ease: "Quad.easeOut",
      onComplete: () => fx.destroy(),
    });
  }

  public update(time: number, enemies: Enemy[], delta: number = 16) {
    if (this.isDead) return;

    const dt = Math.max(0, Math.min(delta, 50));
    this.clock += dt;

    // Ближайший живой моб — цель преследования.
    let target: Enemy | null = null;
    let minDist = Infinity;
    for (const enemy of enemies) {
      if (enemy.isDead) continue;
      const dx = enemy.x - this.x;
      const dy = enemy.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < minDist) {
        minDist = dist;
        target = enemy;
      }
    }

    let moving = false;
    let distToTarget = Infinity;

    if (target) {
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      distToTarget = Math.sqrt(dx * dx + dy * dy);

      if (Math.abs(dx) > 1.2) {
        this.facing = dx < 0 ? -1 : 1;
      }

      // Подходим к мобу, пока не окажемся на расстоянии удара.
      if (!this.attacking && distToTarget > MELEE_RANGE) {
        const step = Math.min(distToTarget - MELEE_RANGE, (MOVE_SPEED * dt) / 1000);
        if (step > 0 && distToTarget > 0.001) {
          this.x += (dx / distToTarget) * step;
          this.y += (dy / distToTarget) * step;
          moving = true;
        }
      }
    }

    // Начинаем замах, если цель в зоне ближнего боя и умение готово.
    if (
      !this.attacking &&
      target &&
      distToTarget <= MELEE_RANGE + 6 &&
      time >= this.lastAttackTime + this.fireRate
    ) {
      this.attacking = true;
      this.attackTimer = 0;
      this.attackHitApplied = false;
      this.attackTarget = target;
      this.lastAttackTime = time;
      if (Math.abs(target.x - this.x) > 1.2) {
        this.facing = target.x < this.x ? -1 : 1;
      }
      this.walkPhase = 0;
    }

    this.container.setPosition(this.x, this.y);
    this.container.setScale(this.facing * BODY_SCALE, BODY_SCALE);
    this.container.setDepth(17.7 + this.y * 0.0004);

    // Пульсирующая тёмно-магическая аура под ногами.
    const auraPulse = 0.5 + 0.5 * Math.sin(this.clock * 0.005);
    this.aura.clear();
    this.aura.fillStyle(0x7a3ab8, 0.1 + auraPulse * 0.08);
    this.aura.fillEllipse(0, 1, 30, 11);
    this.aura.lineStyle(1.5, 0xb47cff, 0.3 + auraPulse * 0.25);
    this.aura.strokeEllipse(0, 1, 30 + auraPulse * 5, 11 + auraPulse * 2);

    this.updatePose(dt, moving, target, distToTarget);
  }

  private updatePose(
    dt: number,
    moving: boolean,
    target: Enemy | null = null,
    distToTarget: number = Infinity,
  ) {
    const baseSword = -0.45;
    const baseBack = 0.15;
    const t = this.clock;

    if (this.attacking) {
      this.attackTimer += dt;
      const ratio = this.attackTimer / ATTACK_ANIM_MS;

      if (ratio < 0.3) {
        // Замах: меч уходит назад и вверх.
        const p = ratio / 0.3;
        const e = 1 - (1 - p) * (1 - p);
        this.swordArm.rotation = baseSword + (-2.15 - baseSword) * e;
        this.root.x = -4 * e;
        this.root.y = -1.5 * e;
        this.torso.rotation = -0.05 * e;
      } else if (ratio < 0.56) {
        // Удар: резкий рубящий взмах вперёд.
        const p = (ratio - 0.3) / 0.26;
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        this.swordArm.rotation = -2.15 + (1.05 + 2.15) * e;
        this.root.x = -4 + 12 * e;
        this.root.y = -1.5 + 2.2 * e;
        this.torso.rotation = -0.05 + 0.17 * e;
      } else {
        // Возврат в стойку.
        const p = Math.min(1, (ratio - 0.56) / 0.44);
        const e = 1 - (1 - p) * (1 - p);
        this.swordArm.rotation = 1.05 + (baseSword - 1.05) * e;
        this.root.x = 8 * (1 - e);
        this.root.y = 0.7 * (1 - e);
        this.torso.rotation = 0.12 * (1 - e);
      }

      this.backArm.rotation = baseBack + Math.sin(ratio * Math.PI) * 0.6;
      this.leftLeg.rotation = 0.12;
      this.rightLeg.rotation = -0.18;
      this.head.rotation = -0.05 + Math.sin(ratio * Math.PI) * 0.08;

      // В момент прохождения дуги меча наносим реальный урон.
      if (!this.attackHitApplied && ratio >= ATTACK_HIT_RATIO) {
        this.attackHitApplied = true;
        const at = this.attackTarget;
        if (at && !at.isDead) {
          const dx = at.x - this.x;
          const dy = at.y - this.y;
          if (Math.sqrt(dx * dx + dy * dy) <= ATTACK_REACH) {
            at.takeDamage(this.damage);
            this.spawnHitEffect(at.x, at.y, Math.abs(dx) > 1 ? Math.sign(dx) : this.facing);
          }
        }
      }

      if (ratio >= 1) {
        this.attacking = false;
        this.attackTimer = 0;
        this.attackTarget = null;
        this.root.x = 0;
        this.root.y = 0;
        this.torso.rotation = 0;
      }

      this.eyes.setAlpha(0.85 + 0.15 * Math.sin(t * 0.012));
      return;
    }

    if (moving) {
      // Костлявая походка: ноги и руки качаются в противофазе.
      this.walkPhase += dt * 0.0155;
      const s = Math.sin(this.walkPhase);
      const c = Math.cos(this.walkPhase);
      this.leftLeg.rotation = s * 0.6;
      this.rightLeg.rotation = -s * 0.6;
      this.backArm.rotation = baseBack - s * 0.5;
      this.swordArm.rotation = baseSword + s * 0.22;
      this.root.y = -Math.abs(c) * 1.8;
      this.root.x = 0;
      this.torso.rotation = -0.05;
      this.head.rotation = Math.sin(this.walkPhase * 2 + 0.7) * 0.04;
    } else {
      // Стойка: лёгкое дыхание костей и покачивание меча.
      const k = 1 - Math.exp(-dt / 90);
      this.leftLeg.rotation += (0 - this.leftLeg.rotation) * k;
      this.rightLeg.rotation += (0 - this.rightLeg.rotation) * k;
      this.backArm.rotation +=
        (baseBack + Math.sin(t * 0.0022) * 0.06 - this.backArm.rotation) * k;
      this.swordArm.rotation +=
        (baseSword + Math.sin(t * 0.0026) * 0.07 - this.swordArm.rotation) * k;
      this.root.y += (Math.sin(t * 0.0026) * 0.7 - this.root.y) * k;
      this.root.x += (0 - this.root.x) * k;
      this.torso.rotation += (0 - this.torso.rotation) * k;
      this.head.rotation += (Math.sin(t * 0.0018) * 0.03 - this.head.rotation) * k;
    }

    // Свечение глаз в глазницах.
    this.eyes.setAlpha(0.7 + 0.3 * (0.5 + 0.5 * Math.sin(t * 0.006)));
  }

  public destroy() {
    if (this.isDead) return;
    this.isDead = true;
    if (this.lifespanTimer) this.lifespanTimer.destroy();
    if (this.container) this.container.destroy();
  }
}
