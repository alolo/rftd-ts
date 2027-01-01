import * as Phaser from "phaser";
import { Enemy } from "./enemies/enemy";
import { FX_ATLAS_KEY } from "./fxAtlas";

export class Mine {
  public isDead: boolean = false;
  public x: number;
  public y: number;

  private scene: Phaser.Scene;
  private damage: number;
  private radius: number;
  private container: Phaser.GameObjects.Container;
  private pulseRing: Phaser.GameObjects.Image;
  private spikes: Phaser.GameObjects.Image;
  private lamp: Phaser.GameObjects.Image;
  private isExploding: boolean = false;
  private spawnTween: Phaser.Tweens.Tween | null = null;
  private animTime = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    damage: number,
    radius: number,
  ) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.damage = damage;
    this.radius = radius;

    this.pulseRing = scene.add.image(0, 0, FX_ATLAS_KEY, "mine_ring");
    this.spikes = scene.add.image(0, 0, FX_ATLAS_KEY, "mine_spikes");
    const base = scene.add.image(0, 2, FX_ATLAS_KEY, "mine_base");
    this.lamp = scene.add.image(0, 0, FX_ATLAS_KEY, "mine_lamp");

    this.container = scene.add.container(x, y, [
      this.pulseRing,
      this.spikes,
      base,
      this.lamp,
    ]);
    this.container.setDepth(3);

    this.container.setScale(0);
    this.spawnTween = scene.tweens.add({
      targets: this.container,
      scale: 1,
      duration: 300,
      ease: "Back.out",
    });
  }

  public update(enemies: Enemy[], delta = 16) {
    if (this.isDead || this.isExploding) return;

    // Лёгкая анимация без 4 бесконечных твинов на каждую мину
    this.animTime += delta;
    const t = this.animTime * 0.001;
    const ringS = 0.5 + 0.5 * Math.sin(t * 3.7);
    this.pulseRing
      .setScale(0.86 + ringS * 0.34)
      .setAlpha(0.25 + (1 - ringS) * 0.7);
    this.spikes.setRotation((t * 0.96) % (Math.PI * 2));
    this.lamp.setAlpha(0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 9.2)));

    const triggerSq = 30 * 30;
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (enemy.isDead) continue;
      const dx = enemy.x - this.x;
      const dy = enemy.y - this.y;
      if (dx * dx + dy * dy <= triggerSq) {
        this.explode(enemies);
        return;
      }
    }
  }

  private explode(enemies: Enemy[]) {
    this.isExploding = true;
    const rSq = this.radius * this.radius;

    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (enemy.isDead) continue;
      const dx = enemy.x - this.x;
      const dy = enemy.y - this.y;
      if (dx * dx + dy * dy <= rSq) {
        enemy.takeDamage(this.damage);
      }
    }

    const mainScene = this.scene as any;
    if (mainScene.enemyManager?.spawnExplosion) {
      mainScene.enemyManager.spawnExplosion(this.x, this.y, this.radius);
    }

    this.destroy();
  }

  public destroy() {
    this.isDead = true;
    if (this.spawnTween) {
      this.spawnTween.stop();
      this.spawnTween = null;
    }
    this.container.destroy();
  }
}
