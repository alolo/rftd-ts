import * as Phaser from "phaser";
import { Enemy } from "./enemies/enemy";

export class Mine {
  public isDead: boolean = false;
  public x: number;
  public y: number;

  private scene: Phaser.Scene;
  private damage: number;
  private radius: number;
  private container: Phaser.GameObjects.Container;
  private isExploding: boolean = false;
  private spawnTween: Phaser.Tweens.Tween | null = null;
  private extraTweens: Phaser.Tweens.Tween[] = [];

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

    // Мультяшная рогатая мина: тёмный металлический корпус,
    // вращающиеся шипы, пульсирующее красное кольцо и мигающий фонарь.
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x000000, 0.32);
    shadow.fillEllipse(0, 6, 32, 11);

    const glow = scene.add.graphics();
    glow.fillStyle(0xff3b30, 0.12);
    glow.fillCircle(0, 0, 21);
    glow.fillStyle(0xff6b4a, 0.1);
    glow.fillCircle(0, 0, 16);

    const pulseRing = scene.add.graphics();
    pulseRing.lineStyle(2.2, 0xff3b30, 0.8);
    pulseRing.strokeCircle(0, 0, 17.5);
    pulseRing.lineStyle(1, 0xffb347, 0.65);
    pulseRing.strokeCircle(0, 0, 20);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      pulseRing.fillStyle(0xffb347, 0.85);
      pulseRing.fillCircle(Math.cos(a) * 20, Math.sin(a) * 20, 1.3);
    }

    // Шипы-рога вокруг корпуса; этот слой медленно вращается.
    const spikes = scene.add.graphics();
    const spikeCount = 10;
    for (let i = 0; i < spikeCount; i++) {
      const a = (i / spikeCount) * Math.PI * 2;
      const cx = Math.cos(a);
      const sy = Math.sin(a);
      const px = -sy;
      const py = cx;
      const baseR = 9.2;
      const tipR = 16.6;
      const baseHalf = 2.9;
      const tipX = cx * tipR;
      const tipY = sy * tipR;
      const b1x = cx * baseR + px * baseHalf;
      const b1y = sy * baseR + py * baseHalf;
      const b2x = cx * baseR - px * baseHalf;
      const b2y = sy * baseR - py * baseHalf;

      spikes.fillStyle(0x252938, 1);
      spikes.fillTriangle(tipX, tipY, b1x, b1y, b2x, b2y);
      spikes.lineStyle(1.6, 0x0a0c12, 1);
      spikes.strokeTriangle(tipX, tipY, b1x, b1y, b2x, b2y);
      // Блик на шипе.
      spikes.fillStyle(0x6d7898, 0.55);
      spikes.fillTriangle(
        cx * 11.2,
        sy * 11.2,
        cx * 9.6 + px * 1.1,
        sy * 9.6 + py * 1.1,
        cx * 9.6 - px * 0.4,
        sy * 9.6 - py * 0.4,
      );
    }

    const body = scene.add.graphics();
    body.fillStyle(0x0a0c12, 1);
    body.fillCircle(0, 0, 12.1);
    body.fillStyle(0x2b3042, 1);
    body.fillCircle(0, 0, 10.5);
    body.fillStyle(0x3d455f, 1);
    body.fillCircle(0, 0, 8.2);
    // Верхний левый блик корпуса.
    body.fillStyle(0x6f7c9f, 0.7);
    body.fillEllipse(-3.4, -3.8, 6.8, 4.2);
    body.fillStyle(0xc3cfe8, 0.75);
    body.fillCircle(-4.4, -4.6, 1.15);
    // Заклёпки.
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      const bx = Math.cos(a) * 7.3;
      const by = Math.sin(a) * 7.3;
      body.fillStyle(0x0a0c12, 1);
      body.fillCircle(bx, by, 1.55);
      body.fillStyle(0x8d9ab8, 0.9);
      body.fillCircle(bx - 0.35, by - 0.35, 0.85);
    }
    // Гнездо сигнального фонаря.
    body.fillStyle(0x0a0c12, 1);
    body.fillCircle(0, 0, 5.4);
    body.lineStyle(1, 0x6c7896, 0.9);
    body.strokeCircle(0, 0, 4.8);

    const lamp = scene.add.graphics();
    lamp.fillStyle(0xff3b30, 0.28);
    lamp.fillCircle(0, 0, 6.3);
    lamp.fillStyle(0xff3b30, 1);
    lamp.fillCircle(0, 0, 3.3);
    lamp.fillStyle(0xff8a7a, 0.95);
    lamp.fillCircle(-1, -1, 1.45);
    lamp.fillStyle(0xffe1d6, 1);
    lamp.fillCircle(-1.2, -1.2, 0.65);

    this.container = scene.add.container(x, y, [
      shadow,
      glow,
      pulseRing,
      spikes,
      body,
      lamp,
    ]);
    this.container.setDepth(3); // лежит на земле под башнями и мобами

    // Мина «выпрыгивает» из земли при появлении.
    this.container.setScale(0);
    this.spawnTween = scene.tweens.add({
      targets: this.container,
      scale: 1,
      duration: 300,
      ease: "Back.out",
    });

    // Пульсация кольца и свечения.
    this.extraTweens.push(
      scene.tweens.add({
        targets: pulseRing,
        scale: { from: 0.86, to: 1.2 },
        alpha: { from: 0.95, to: 0.25 },
        duration: 850,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      }),
    );
    this.extraTweens.push(
      scene.tweens.add({
        targets: glow,
        alpha: { from: 1, to: 0.35 },
        duration: 620,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      }),
    );
    // Медленное вращение шипов.
    this.extraTweens.push(
      scene.tweens.add({
        targets: spikes,
        angle: 360,
        duration: 6500,
        repeat: -1,
      }),
    );
    // Мигание красного фонаря.
    this.extraTweens.push(
      scene.tweens.add({
        targets: lamp,
        alpha: { from: 1, to: 0.3 },
        duration: 340,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      }),
    );
  }

  public update(enemies: Enemy[]) {
    if (this.isDead || this.isExploding) return;

    // Проверяем, наступил ли кто-то на мину
    let triggered = false;
    for (const enemy of enemies) {
      if (enemy.isDead) continue;
      const dx = enemy.x - this.x;
      const dy = enemy.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Если моб подошел ближе чем на 30 пикселей - БАБАХ!
      if (dist <= 30) {
        triggered = true;
        break;
      }
    }

    if (triggered) {
      this.explode(enemies);
    }
  }

  private explode(enemies: Enemy[]) {
    this.isExploding = true;

    enemies.forEach((enemy) => {
      if (enemy.isDead) return;
      const dx = enemy.x - this.x;
      const dy = enemy.y - this.y;
      if (Math.sqrt(dx * dx + dy * dy) <= this.radius) {
        enemy.takeDamage(this.damage);
      }
    });

    // Общий визуал с Вратами боли
    const mainScene = this.scene as any;
    if (mainScene.enemyManager?.spawnExplosion) {
      mainScene.enemyManager.spawnExplosion(this.x, this.y, this.radius);
    } else {
      const explosion = this.scene.add.graphics();
      explosion.fillStyle(0xff4500, 0.6);
      explosion.fillCircle(this.x, this.y, this.radius);
      explosion.setDepth(14);
      this.scene.tweens.add({
        targets: explosion,
        alpha: 0,
        duration: 300,
        onComplete: () => explosion.destroy(),
      });
    }

    this.destroy();
  }

  public destroy() {
    this.isDead = true;

    // Останавливаем все твины до уничтожения контейнера.
    if (this.spawnTween) {
      this.spawnTween.stop();
    }
    for (const tw of this.extraTweens) {
      tw.stop();
    }
    this.extraTweens = [];

    this.container.destroy();
  }
}
