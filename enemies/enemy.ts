import * as Phaser from "phaser";

// import type { EnemyType, EnemyStats } from "./EnemyTypes";

import { EnemyRenderer } from "./EnemyRenderer";

import { ENEMY_CONFIG } from "./EnemyConfig";

export class Enemy {
  public readonly variantId: number;
  public readonly studioMobId: number;
  public readonly enemyType: string;
  public readonly spawnWave: number;
  public isDead: boolean = false;
  public hp: number;
  public maxHp: number;
  private baseSpeed: number;
  // Статусы тикают числовыми таймерами в update() — без создания TimerEvent на каждое попадание.
  private slowRemaining: number = 0;
  public activeSlowPct: number = 0;
  private poisonRemaining: number = 0;
  private poisonAccum: number = 0;
  private poisonDps: number = 0;
  private burnRemaining: number = 0;
  public isStunned: boolean = false;
  private stunRemaining: number = 0;
  // Отложенное обновление полоски HP (не чаще раза в ~80 мс).
  private hpDisplayDirty: boolean = false;
  private hpDisplayTimer: number = 0;
  private hpBarLastKey: string = "";
  private hpTextLast: string = "";

  public isImmuneToSlow: boolean;
  public isBoss: boolean;
  public auraSlowPct: number = 0;
  public isInPoisonZone: boolean = false;
  public displayName: string;

  private renderer!: EnemyRenderer;

  private scene: Phaser.Scene;
  private container!: Phaser.GameObjects.Container;
  private hpContainer!: Phaser.GameObjects.Container;
  private path: { col: number; row: number }[];

  public pathIndex: number = 0;
  public get x(): number {
    return this.container ? this.container.x : 0;
  }
  public get y(): number {
    return this.container ? this.container.y : 0;
  }
  public getVisualOffsetY(): number {
    return this.renderer ? this.renderer.yShift : 0;
  }
  public getVisualScale(): number {
    return this.renderer ? this.renderer.scale : 1;
  }

  private static readonly RESISTANCE_MATRIX: Record<
    string,
    Record<number, number>
  > = {
    normal: { 1: 1.0, 2: 1.0, 3: 1.0, 4: 1.0, 5: 1.0, 6: 1.0, 7: 1.0 },
    runner: { 1: 1.0, 2: 1.5, 3: 0.5, 4: 1.2, 5: 1.0, 6: 1.0, 7: 1.0 },
    tank: { 1: 0.5, 2: 0.5, 3: 1.5, 4: 1.5, 5: 1.0, 6: 1.0, 7: 1.0 },
    immune: { 1: 0.2, 2: 0.2, 3: 0.2, 4: 1.0, 5: 1.0, 6: 2.0, 7: 0.5 },
    boss: { 1: 0.8, 2: 0.8, 3: 0.8, 4: 0.8, 5: 1.5, 6: 1.0, 7: 1.2 },
  };

  public static readonly ARCHETYPES: Record<string, string> = {
    normal: "(Обычный)",
    runner: "(Быстрый)",
    tank: "(Танк)",
    immune: "(Иммунный)",
    boss: "(Босс)",
  };

  // --- ЛОГИКА "МЕШКА" ---
  private static usedVariants: Record<string, number[]> = {};

  public static resetUsedVariants() {
    Enemy.usedVariants = {};
  }

  public static getNextVariantForWave(
    archetype: string,
    currentWaveIndex: number,
  ): number {
    const config = ENEMY_CONFIG[archetype];
    if (!config) {
      return Number(Object.keys(ENEMY_CONFIG.normal.variants)[0]);
    }

    // Тир: 1 для волн 0-9, 2 для 10-19, 3 для 20-29, 4 для 30-39
    const tier = Math.floor(currentWaveIndex / 10) + 1;

    // Все ключи вариантов, у которых tier совпадает
    const matchingVariants = Object.entries(config.variants)
      .filter(([_, v]) => (v.tier ?? 1) === tier)
      .map(([k, _]) => Number(k));

    // Если для этого тира вариантов нет — падаем на первый доступный
    const availableVariants =
      matchingVariants.length > 0
        ? matchingVariants
        : Object.keys(config.variants).map(Number);

    // Мешок (без повторов): свой bucket на каждую пару archetype+tier
    const bucketKey = `${archetype}_t${tier}`;
    if (!Enemy.usedVariants[bucketKey]) {
      Enemy.usedVariants[bucketKey] = [];
    }

    let unusedKeys = availableVariants.filter(
      (k) => !Enemy.usedVariants[bucketKey].includes(k),
    );

    if (unusedKeys.length === 0) {
      Enemy.usedVariants[bucketKey] = [];
      unusedKeys = availableVariants;
    }

    const chosen = Phaser.Utils.Array.GetRandom(unusedKeys);
    Enemy.usedVariants[bucketKey].push(chosen);

    return chosen;
  }

  public isSlowed(): boolean {
    return this.activeSlowPct > 0 || this.auraSlowPct > 0;
  }

  public isPoisoned(): boolean {
    return this.poisonRemaining > 0;
  }

  public isBurning(): boolean {
    return this.burnRemaining > 0;
  }

  public getBaseSpeed(): number {
    return this.baseSpeed;
  }

  public getEffectiveSpeed(): number {
    if (this.isImmuneToSlow) return this.baseSpeed;

    let totalSlowPct = this.auraSlowPct + this.activeSlowPct;
    const mainScene = this.scene as any;
    if (mainScene.metaProgress) {
      totalSlowPct += mainScene.metaProgress.currentTitleId * 1;
    }
    const cappedSlowPct = Math.min(totalSlowPct, 50);
    return this.baseSpeed * (1 - cappedSlowPct / 100);
  }

  public getResistances() {
    return (
      Enemy.RESISTANCE_MATRIX[this.enemyType] ||
      Enemy.RESISTANCE_MATRIX["normal"]
    );
  }

  private onReachEnd: (enemy: Enemy) => void;
  private onKilled?: (enemy: Enemy, x: number, y: number) => void;
  private cellSize: number;

  constructor(
    scene: Phaser.Scene,
    path: { col: number; row: number }[],
    cellSize: number,
    enemyType: string,
    variantId: number,
    hpMultiplier: number,
    onReachEnd: (enemy: Enemy) => void,
    spawnWave: number = 1,
    onKilled?: (enemy: Enemy, x: number, y: number) => void,
  ) {
    this.scene = scene;
    this.path = path;
    this.onReachEnd = onReachEnd;
    this.onKilled = onKilled;
    this.cellSize = cellSize;
    this.enemyType = enemyType;
    this.variantId = variantId;
    this.spawnWave = spawnWave;

    const availableVariants =
      ENEMY_CONFIG[enemyType]?.variants || ENEMY_CONFIG.normal.variants;
    const fallbackKey = Number(Object.keys(availableVariants)[0]);
    const stats =
      availableVariants[variantId] || availableVariants[fallbackKey];

    const suffix = Enemy.ARCHETYPES[enemyType] || "";
    this.displayName = `${stats.name} ${suffix}`;
    this.studioMobId = stats.studioMobId;

    this.maxHp = Math.floor(stats.baseHp * hpMultiplier);
    this.hp = this.maxHp;
    this.baseSpeed = stats.speed;
    // ИСПРАВЛЕНО: убрано мёртвое поле this.speed

    this.isImmuneToSlow = stats.immuneToSlow || false;
    this.isBoss = enemyType === "boss";

    const startX = this.path[0].col * cellSize + cellSize / 2;
    const startY = this.path[0].row * cellSize + cellSize / 2;

    this.renderer = new EnemyRenderer(scene, stats, cellSize);

    this.container = scene.add.container(startX, startY, [
      this.renderer.sprite,
    ]);
    this.renderer.container = this.container;
    this.hpContainer = scene.add
      .container(startX, startY, [
        this.renderer.hpBarBg,
        this.renderer.hpBarFill,
        this.renderer.hpText,
      ])
      .setDepth(18.92 + startY * 0.00001);
    this.updateHpDisplay(this.cellSize);
    this.container.setDepth(18 + startY * 0.001);
    this.container.setSize(cellSize, cellSize);
    this.container.setInteractive({ useHandCursor: true });
    this.container.on(
      "pointerdown",
      (
        pointer: Phaser.Input.Pointer,
        localX: number,
        localY: number,
        event: Phaser.Types.Input.EventData,
      ) => {
        event.stopPropagation();
        const inp = (this.scene as any).input;
        if (inp?.pointer1?.isDown && inp?.pointer2?.isDown) return;
        (this.scene as any).showEnemyInfo(this);
      },
    );
  }

  public takeDamage(amount: number, damageType: number = 1) {
    if (this.isDead) return;

    const typeMultipliers =
      Enemy.RESISTANCE_MATRIX[this.enemyType] ||
      Enemy.RESISTANCE_MATRIX["normal"];
    const multiplier = typeMultipliers[damageType] || 1.0;

    const finalDamage = amount * multiplier;

    this.hp -= finalDamage;
    if (this.hp <= 0) {
      this.hp = 0;
      const killX = this.x;
      const killY = this.y;
      const killedCb = this.onKilled;
      this.destroy();
      killedCb?.(this, killX, killY);
    } else {
      this.hpDisplayDirty = true;
    }
  }

  private hpBarSized: boolean = false;

  public updateHpDisplay(cellSize: number) {
    const width = cellSize * this.renderer.scale * 0.8;
    const height = Math.max(4, Math.round(3 * this.renderer.scale));
    const x = -width / 2;
    const y = this.renderer.topY - 6;

    if (!this.hpBarSized) {
      this.hpBarSized = true;
      this.renderer.hpBarBg.setPosition(x, y).setDisplaySize(width, height);
      this.renderer.hpBarFill.setPosition(x, y);
    }

    const hpPct = Math.max(0, this.hp / this.maxHp);

    let barColor = 0x00ff00;
    if (hpPct <= 0.5 && hpPct > 0.25) barColor = 0xffff00;
    else if (hpPct <= 0.25) barColor = 0xff0000;

    // Перерисовываем полоску только если изменилась ширина в целых пикселях или цвет.
    const fillW = Math.round(width * hpPct);
    const barKey = `${fillW}_${barColor}`;
    if (barKey !== this.hpBarLastKey) {
      this.hpBarLastKey = barKey;
      if (fillW <= 0) {
        this.renderer.hpBarFill.setVisible(false);
      } else {
        this.renderer.hpBarFill
          .setVisible(true)
          .setDisplaySize(fillW, height)
          .setTint(barColor);
      }
    }

    const text = `${Math.ceil(this.hp)}/${this.maxHp}`;
    if (text !== this.hpTextLast) {
      this.hpTextLast = text;
      this.renderer.hpText.setText(text);
    }
  }

  private updateStatusTimers(delta: number) {
    if (this.slowRemaining > 0) {
      this.slowRemaining -= delta;
      if (this.slowRemaining <= 0) {
        this.slowRemaining = 0;
        this.activeSlowPct = 0;
      }
    }
    if (this.poisonRemaining > 0) {
      this.poisonRemaining -= delta;
      this.poisonAccum += delta;
      while (this.poisonAccum >= 1000 && !this.isDead) {
        this.poisonAccum -= 1000;
        this.takeDamage(this.poisonDps);
      }
      if (this.poisonRemaining <= 0) {
        this.poisonRemaining = 0;
        this.poisonAccum = 0;
      }
    }
    if (this.burnRemaining > 0) {
      this.burnRemaining -= delta;
      if (this.burnRemaining < 0) this.burnRemaining = 0;
    }
    if (this.stunRemaining > 0) {
      this.stunRemaining -= delta;
      if (this.stunRemaining <= 0) {
        this.stunRemaining = 0;
        this.isStunned = false;
      }
    }
  }

  public update(delta: number, cellSize: number) {
    if (this.isDead) return;

    this.updateStatusTimers(delta);
    if (this.isDead) return;

    if (this.hpDisplayDirty) {
      this.hpDisplayTimer -= delta;
      if (this.hpDisplayTimer <= 0) {
        this.hpDisplayDirty = false;
        this.hpDisplayTimer = 80;
        this.updateHpDisplay(cellSize);
      }
    }

    if (this.pathIndex >= this.path.length) return;

    // Визуальные эффекты статусов и 3D-пут — рисуем ДО проверки isStunned,
    // чтобы пузырьки/огоньки и анимация корней работали даже в стане.
    this.renderer.updateStatusEffects(delta, cellSize, {
      slow: this.isSlowed(),
      poison: this.isPoisoned() || this.isInPoisonZone,
      burn: this.isBurning(),
      stun: this.isStunned,
    });
    this.renderer.updateRootEntangle(delta, this.stunRemaining, this.isStunned);

    if (this.isStunned) return;

    const targetCol = this.path[this.pathIndex].col;
    const targetRow = this.path[this.pathIndex].row;
    const targetX = targetCol * cellSize + cellSize / 2;
    const targetY = targetRow * cellSize + cellSize / 2;

    const currentX = this.container.x;
    const currentY = this.container.y;

    const dx = targetX - currentX;
    const dy = targetY - currentY;

    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const MOVING_THRESHOLD = 0.5;

    if (absDx >= absDy && absDx > MOVING_THRESHOLD) {
      // Горизонтальное движение — боковой ракурс
      this.renderer.setDirection("side", dx < 0);
    } else if (absDy > MOVING_THRESHOLD) {
      // Вертикальное движение — вверх спиной, вниз лицом
      this.renderer.setDirection(dy < 0 ? "back" : "front", false);
    }

    const distance = Math.sqrt(dx * dx + dy * dy);

    const finalSpeed = this.getEffectiveSpeed();
    const step = (finalSpeed * delta) / 1000;

    if (distance <= step) {
      this.container.setPosition(targetX, targetY);
      this.hpContainer.setPosition(targetX, targetY);
      this.container.setDepth(18 + targetY * 0.001);
      this.hpContainer.setDepth(18.92 + targetY * 0.00001);
      this.pathIndex++;

      if (this.pathIndex >= this.path.length) {
        this.onReachEnd(this);
        this.destroy();
      }
    } else {
      const ratio = step / distance;
      this.container.x += dx * ratio;
      this.container.y += dy * ratio;
      this.hpContainer.setPosition(this.container.x, this.container.y);
      this.container.setDepth(18 + this.container.y * 0.001);
      this.hpContainer.setDepth(18.92 + this.container.y * 0.00001);
    }
  }

  public destroy() {
    if (this.isDead) return; // защита от повторного вызова
    this.isDead = true;

    this.slowRemaining = 0;
    this.poisonRemaining = 0;
    this.burnRemaining = 0;
    this.stunRemaining = 0;

    if (this.container) {
      this.container.destroy();
    }
    if (this.hpContainer) {
      this.hpContainer.destroy();
    }
  }

  public applySlow(slowPct: number, durationMs: number) {
    if (this.isImmuneToSlow || this.isDead) return;

    // Слабый slow не должен перебивать сильный. Равный или сильный — обновляем
    // таймер, чтобы slow не «мигал» при повторных попаданиях.
    if (this.activeSlowPct > slowPct) {
      return;
    }

    this.activeSlowPct = slowPct;
    this.slowRemaining = durationMs;
  }

  public applyPoison(damagePerSec: number, durationSec: number) {
    if (this.isDead) return;

    // ИСПРАВЛЕНО: защита от durationSec <= 0
    // (раньше repeat: -1 давал бесконечный яд)
    if (durationSec <= 0) return;

    this.poisonDps = damagePerSec;
    this.poisonRemaining = durationSec * 1000;
    this.poisonAccum = 0;
  }

  public applyBurn(durationMs: number) {
    if (this.isDead) return;

    // Как и с slow — повторный burn продлевает таймер,
    // а не создаёт второй параллельный.
    this.burnRemaining = durationMs;
  }

  public applyStun(durationMs: number) {
    if (this.isDead) return;

    this.isStunned = true;
    this.stunRemaining = Math.max(this.stunRemaining, durationMs);
  }

  public applyRootEntangle(durationMs: number) {
    if (this.isDead) return;
    this.renderer.startRootEntangle(durationMs);
  }
}
