import * as Phaser from "phaser";
import { Enemy } from "./enemies/enemy";
import { FX_ATLAS_KEY, acquireFxImage, releaseFxImage } from "./fxAtlas";

const MOVE_SPEED = 112;
const MELEE_RANGE = 42;
const ATTACK_REACH = 76;
const ATTACK_ANIM_MS = 340;
const ATTACK_HIT_RATIO = 0.42;
const BODY_SCALE = 1.05;

/**
 * Скелет, призываемый Цитаделью тьмы.
 * Части тела запечены в fx_atlas (без Graphics-тесселяции каждый кадр).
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
  private aura: Phaser.GameObjects.Image;
  private leftLeg: Phaser.GameObjects.Image;
  private rightLeg: Phaser.GameObjects.Image;
  private backArm: Phaser.GameObjects.Image;
  private swordArm: Phaser.GameObjects.Image;
  private torso: Phaser.GameObjects.Image;
  private head: Phaser.GameObjects.Container;
  private eyes: Phaser.GameObjects.Image;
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

    this.aura = scene.add.image(0, 1, FX_ATLAS_KEY, "skel_aura");
    const shadow = scene.add.image(0, 1, FX_ATLAS_KEY, "skel_shadow");

    this.root = scene.add.container(0, 0);

    this.backArm = scene.add
      .image(-7.5, -25, FX_ATLAS_KEY, "skel_back_arm")
      .setOrigin(0.5, 6 / 26);

    this.leftLeg = scene.add
      .image(-4.4, -13, FX_ATLAS_KEY, "skel_leg_l")
      .setOrigin(0.5, 5 / 22);
    this.rightLeg = scene.add
      .image(4.4, -13, FX_ATLAS_KEY, "skel_leg_r")
      .setOrigin(0.5, 5 / 22);

    this.torso = scene.add
      .image(0, 0, FX_ATLAS_KEY, "skel_torso")
      .setOrigin(0.5, 32 / 34);

    const headImg = scene.add
      .image(0, 0, FX_ATLAS_KEY, "skel_head")
      .setOrigin(0.5, 14 / 24);
    this.eyes = scene.add.image(0, -0.8, FX_ATLAS_KEY, "skel_eyes");
    this.head = scene.add.container(0, -32, [headImg, this.eyes]);

    this.swordArm = scene.add
      .image(7.5, -25, FX_ATLAS_KEY, "skel_sword_arm")
      .setOrigin(8 / 42, 10 / 24);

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

  private spawnSummonEffect(x: number, y: number) {
    const ring = acquireFxImage(this.scene, "fx_ring", x, y, 17.5);
    ring.setTint(0xb47cff).setScale(0.5, 0.25);
    this.scene.tweens.add({
      targets: ring,
      scaleX: 1.0,
      scaleY: 0.5,
      alpha: 0,
      duration: 420,
      ease: "Quad.easeOut",
      onComplete: () => releaseFxImage(this.scene, ring),
    });
  }

  private spawnHitEffect(tx: number, ty: number, dir: number) {
    const fx = acquireFxImage(this.scene, "fx_spark", tx, ty, 17.2);
    fx.setTint(0xd8b4fe).setScale(2.0).setRotation(dir < 0 ? Math.PI : 0);
    this.scene.tweens.add({
      targets: fx,
      scale: 3.0,
      alpha: 0,
      duration: 190,
      ease: "Quad.easeOut",
      onComplete: () => releaseFxImage(this.scene, fx),
    });
  }

  public update(time: number, enemies: Enemy[], delta: number = 16) {
    if (this.isDead) return;

    const dt = Math.max(0, Math.min(delta, 50));
    this.clock += dt;

    let target: Enemy | null = null;
    let minDistSq = Infinity;
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (enemy.isDead) continue;
      const dx = enemy.x - this.x;
      const dy = enemy.y - this.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < minDistSq) {
        minDistSq = distSq;
        target = enemy;
      }
    }

    let moving = false;
    let distToTarget = Infinity;

    if (target) {
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      distToTarget = Math.sqrt(minDistSq);

      if (Math.abs(dx) > 1.2) {
        this.facing = dx < 0 ? -1 : 1;
      }

      if (!this.attacking && distToTarget > MELEE_RANGE) {
        const step = Math.min(distToTarget - MELEE_RANGE, (MOVE_SPEED * dt) / 1000);
        if (step > 0 && distToTarget > 0.001) {
          this.x += (dx / distToTarget) * step;
          this.y += (dy / distToTarget) * step;
          moving = true;
        }
      }
    }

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

    const auraPulse = 0.5 + 0.5 * Math.sin(this.clock * 0.005);
    this.aura.setScale(0.95 + auraPulse * 0.14).setAlpha(0.6 + auraPulse * 0.35);

    this.updatePose(dt, moving);
  }

  private updatePose(dt: number, moving: boolean) {
    const baseSword = -0.45;
    const baseBack = 0.15;
    const t = this.clock;

    if (this.attacking) {
      this.attackTimer += dt;
      const ratio = this.attackTimer / ATTACK_ANIM_MS;

      if (ratio < 0.3) {
        const p = ratio / 0.3;
        const e = 1 - (1 - p) * (1 - p);
        this.swordArm.rotation = baseSword + (-2.15 - baseSword) * e;
        this.root.x = -4 * e;
        this.root.y = -1.5 * e;
        this.torso.rotation = -0.05 * e;
      } else if (ratio < 0.56) {
        const p = (ratio - 0.3) / 0.26;
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        this.swordArm.rotation = -2.15 + (1.05 + 2.15) * e;
        this.root.x = -4 + 12 * e;
        this.root.y = -1.5 + 2.2 * e;
        this.torso.rotation = -0.05 + 0.17 * e;
      } else {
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

      if (!this.attackHitApplied && ratio >= ATTACK_HIT_RATIO) {
        this.attackHitApplied = true;
        const at = this.attackTarget;
        if (at && !at.isDead) {
          const dx = at.x - this.x;
          const dy = at.y - this.y;
          if (dx * dx + dy * dy <= ATTACK_REACH * ATTACK_REACH) {
            at.takeDamage(this.damage);
            this.spawnHitEffect(
              at.x,
              at.y,
              Math.abs(dx) > 1 ? Math.sign(dx) : this.facing,
            );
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

    this.eyes.setAlpha(0.7 + 0.3 * (0.5 + 0.5 * Math.sin(t * 0.006)));
  }

  public destroy() {
    if (this.isDead) return;
    this.isDead = true;
    if (this.lifespanTimer) this.lifespanTimer.destroy();
    if (this.container) this.container.destroy();
  }
}
