import * as Phaser from "phaser";

// import type { EnemyType, EnemyStats } from "./EnemyTypes";

import { EnemyRenderer } from "./EnemyRenderer";

import { ENEMY_CONFIG } from "./EnemyConfig";
import { type MotionProfile, resolveMotionProfile } from "./EnemyMotion";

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
  public isMiniBoss: boolean;
  public seedReward: number = 0;
  public auraSlowPct: number = 0;
  public isInPoisonZone: boolean = false;
  public displayName: string;
  public readonly motion: MotionProfile;

  // Примитивные поля физики и инерции (0 аллокаций в игровом цикле)
  private gaitPhase: number = 0;
  public physZ: number = 0;
  public physSquash: number = 0;
  private physSquashVel: number = 0;
  public physTilt: number = 0;
  private physTiltVel: number = 0;
  public physSurgeX: number = 0;
  public physSurgeY: number = 0;
  private prevSpeed: number = 0;
  private prevHeading: number = 0;
  private hasHeading: boolean = false;
  private wasAirborne: boolean = false;
  private waddleSign: number = 1;
  private facingSign: number = 1;
  private lastDirX: number = 1;
  private lastDirY: number = 0;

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
    miniboss: { 1: 0.9, 2: 0.9, 3: 0.9, 4: 0.9, 5: 1.3, 6: 1.0, 7: 1.1 },
  };

  public static readonly ARCHETYPES: Record<string, string> = {
    normal: "(Обычный)",
    runner: "(Быстрый)",
    tank: "(Танк)",
    immune: "(Иммунный)",
    boss: "(Босс)",
    miniboss: "(Мини-босс)",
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
    if (mainScene.economy?.seedEnemySlowLevel > 0) {
      totalSlowPct += mainScene.economy.seedEnemySlowLevel * 5;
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
    seedReward: number = 0,
  ) {
    this.scene = scene;
    this.path = path;
    this.onReachEnd = onReachEnd;
    this.onKilled = onKilled;
    this.cellSize = cellSize;
    this.enemyType = enemyType;
    this.variantId = variantId;
    this.spawnWave = spawnWave;
    this.seedReward = seedReward;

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
    this.isMiniBoss = enemyType === "miniboss";
    this.motion = resolveMotionProfile(enemyType, this.studioMobId);
    // Сдвигаем стартовую фазу походки, чтобы толпа не шагала синхронно
    this.gaitPhase = this.motion.gait === "hopper" ? 0 : Math.random();
    this.physZ = this.motion.hoverBaseZ;
    this.prevSpeed = this.baseSpeed;

    const startX = this.path[0].col * cellSize + cellSize / 2;
    const startY = this.path[0].row * cellSize + cellSize / 2;

    this.renderer = new EnemyRenderer(
      scene,
      stats,
      cellSize,
      this.motion.gait === "hopper",
      this.motion.shadowScaleX,
    );

    const children: Phaser.GameObjects.GameObject[] = this.renderer.shadowImg
      ? [this.renderer.shadowImg, this.renderer.sprite]
      : [this.renderer.sprite];
    this.container = scene.add.container(startX, startY, children);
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

    // Лёгкая физическая отдача от существенного удара обратно пропорционально массе
    if (finalDamage > 0 && this.maxHp > 0 && finalDamage >= this.maxHp * 0.015) {
      const invMass = 1 / Math.max(0.5, this.motion.mass);
      const jolt = Math.min(1.6, 0.9 * invMass);
      if (this.physSquashVel > -2.2) {
        this.physSquashVel -= jolt;
      }
      this.physTiltVel -= this.facingSign * jolt * 0.55;
    }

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

    if (this.isStunned) {
      this.updatePhysics(delta * 0.001, this.lastDirX, this.lastDirY, 0);
      this.renderer.applyPhysics(
        this.physZ,
        this.physSquash,
        this.physTilt,
        this.physSurgeX,
        this.physSurgeY,
        this.gaitPhase,
        0,
        this.motion.gait,
      );
      this.hpContainer.setPosition(
        this.container.x + this.physSurgeX,
        this.container.y + this.physSurgeY - this.physZ * 0.85,
      );
      return;
    }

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

    if (absDx >= absDy * 1.05 && absDx > MOVING_THRESHOLD) {
      // Горизонтальное движение — боковой ракурс
      this.renderer.setDirection("side", dx < 0);
    } else if (absDy > MOVING_THRESHOLD) {
      // Вертикальное движение — вверх спиной, вниз лицом
      this.renderer.setDirection(dy < 0 ? "back" : "front", false);
    }

    const distance = Math.sqrt(dx * dx + dy * dy);
    const dirX = distance > 0.001 ? dx / distance : this.lastDirX;
    const dirY = distance > 0.001 ? dy / distance : this.lastDirY;
    this.lastDirX = dirX;
    this.lastDirY = dirY;
    if (Math.abs(dirX) > 0.15) {
      this.facingSign = dirX < 0 ? -1 : 1;
    }

    const finalSpeed = this.getEffectiveSpeed();
    const step = (finalSpeed * delta) / 1000;

    if (distance <= step) {
      this.container.setPosition(targetX, targetY);
      this.container.setDepth(18 + targetY * 0.001);
      this.hpContainer.setDepth(18.92 + targetY * 0.00001);
      this.pathIndex++;

      if (this.pathIndex >= this.path.length) {
        this.onReachEnd(this);
        this.destroy();
        return;
      }
    } else {
      const ratio = step / distance;
      this.container.x += dx * ratio;
      this.container.y += dy * ratio;
      this.container.setDepth(18 + this.container.y * 0.001);
      this.hpContainer.setDepth(18.92 + this.container.y * 0.00001);
    }

    this.updatePhysics(delta * 0.001, dirX, dirY, finalSpeed);
    const speedRatio = this.baseSpeed > 0 ? finalSpeed / this.baseSpeed : 1;
    this.renderer.applyPhysics(
      this.physZ,
      this.physSquash,
      this.physTilt,
      this.physSurgeX,
      this.physSurgeY,
      this.gaitPhase,
      speedRatio,
      this.motion.gait,
    );
    this.hpContainer.setPosition(
      this.container.x + this.physSurgeX,
      this.container.y + this.physSurgeY - this.physZ * 0.85,
    );
  }

  /**
   * Скалярная физика веса, прыжка, пружинного squash & stretch и инерции поворотов/торможения.
   */
  private updatePhysics(
    dtRaw: number,
    dirX: number,
    dirY: number,
    currentSpeed: number,
  ) {
    if (dtRaw <= 0) return;
    const subSteps = dtRaw > 0.025 ? 2 : 1;
    const dt = Math.min(0.05, dtRaw) / subSteps;
    const profile = this.motion;
    const speedRatio =
      this.baseSpeed > 0 ? Math.max(0, currentSpeed / this.baseSpeed) : 0;

    // Инерционный импульс от поворота пути и резкого изменения скорости (замедление/стан)
    if (currentSpeed > 1) {
      const heading = Math.atan2(dirY, dirX);
      if (this.hasHeading) {
        let dAngle = heading - this.prevHeading;
        if (dAngle > Math.PI) dAngle -= Math.PI * 2;
        else if (dAngle < -Math.PI) dAngle += Math.PI * 2;
        this.physTiltVel += dAngle * profile.turnBankFactor * 1.35;
      }
      this.prevHeading = heading;
      this.hasHeading = true;
    }

    const dvNorm = (currentSpeed - this.prevSpeed) / Math.max(1, this.baseSpeed);
    if (Math.abs(dvNorm) > 0.02) {
      this.physTiltVel -=
        dvNorm * 1.05 * this.facingSign * Math.min(1.6, profile.mass * 0.7);
      this.physSquashVel -= Math.abs(dvNorm) * 0.45 * Math.min(1.5, profile.mass * 0.5);
    }
    this.prevSpeed = currentSpeed;

    let surgeMag = 0;
    let targetSquash = 0;
    let targetTilt = profile.forwardLean * speedRatio * dirX;

    for (let s = 0; s < subSteps; s++) {
      const prevPhase = this.gaitPhase;

      if (profile.gait === "hopper") {
        // Если лягушка в воздухе (0.28..0.84), не зависаем при замедлении/стане — завершаем дугу до приземления
        const inAirArc = prevPhase >= 0.28 && prevPhase < 0.84;
        const hopRate = inAirArc
          ? profile.stepFreqBase * Math.max(0.75, speedRatio)
          : profile.stepFreqBase * speedRatio;
        this.gaitPhase = (prevPhase + hopRate * dt) % 1;
        const p = this.gaitPhase;

        if (p < 0.28) {
          // Зарядка перед толчком: просадка и лёгкий откат веса назад
          const cu = p / 0.28;
          this.physZ = 0;
          targetSquash = -0.16 * cu;
          surgeMag = -4.2 * cu;
          targetTilt = 0.07 * dirX * cu;
        } else if (p < 0.84) {
          // Баллистический полёт
          const u = (p - 0.28) / 0.56;
          this.physZ = profile.jumpHeight * 4 * u * (1 - u);
          surgeMag = -4.2 + 9.4 * u;
          if (!this.wasAirborne) {
            this.wasAirborne = true;
            this.physSquashVel += 2.8;
          }
          targetSquash = 0.11 * (1 - 2 * u);
          targetTilt = -0.22 * (1 - 2 * u) * dirX;
        } else {
          // Приземление: шлепок об землю и мягкая инерция тяжёлого тела
          const lu = (p - 0.84) / 0.16;
          this.physZ = 0;
          if (this.wasAirborne) {
            this.wasAirborne = false;
            this.physSquashVel -= profile.squashAmp * 19;
            this.physTiltVel += 2.2 * dirX;
          }
          surgeMag = 5.2 * (1 - lu);
          targetSquash = 0;
          targetTilt = profile.forwardLean * speedRatio * dirX;
        }
      } else if (profile.gait === "hover") {
        const hoverRate = profile.stepFreqBase * Math.max(0.55, speedRatio);
        this.gaitPhase = (prevPhase + hoverRate * dt) % 1;
        const w = this.gaitPhase * Math.PI * 2;
        this.physZ = profile.hoverBaseZ + Math.sin(w) * profile.hoverAmp;
        targetSquash = Math.sin(w) * profile.squashAmp * 0.6;
        surgeMag = Math.sin(w) * 1.1 * speedRatio;
      } else if (profile.gait === "slither") {
        this.gaitPhase = (prevPhase + profile.stepFreqBase * speedRatio * dt) % 1;
        const w = this.gaitPhase * Math.PI * 2;
        const wave = Math.sin(w);
        this.physZ = Math.max(0, wave) * profile.stepBounce * speedRatio;
        targetSquash = -wave * profile.squashAmp * speedRatio;
        surgeMag = Math.cos(w) * 2.1 * speedRatio;
        targetTilt += wave * profile.waddleAmp;
      } else {
        // stride / runner / stomp
        this.gaitPhase = (prevPhase + profile.stepFreqBase * speedRatio * dt) % 1;
        const p = this.gaitPhase;
        const stepped =
          speedRatio > 0.05 &&
          ((prevPhase < 0.5 && p >= 0.5) || p < prevPhase);
        if (stepped) {
          this.waddleSign = -this.waddleSign;
          this.physSquashVel -= profile.squashAmp * 10.5 * Math.min(1.3, speedRatio);
          this.physTiltVel += this.waddleSign * profile.waddleAmp * 6.5;
        }
        const rawStep = Math.abs(Math.sin(p * Math.PI * 2));
        const shaped =
          profile.gait === "stomp"
            ? Math.pow(rawStep, 1.35)
            : profile.gait === "runner"
              ? Math.pow(rawStep, 0.8)
              : rawStep;
        this.physZ = shaped * profile.stepBounce * Math.min(1.2, speedRatio);
        targetTilt += Math.sin(p * Math.PI * 2) * profile.waddleAmp * Math.min(1, speedRatio);
        surgeMag =
          Math.sin(p * Math.PI * 4) *
          (profile.gait === "runner" ? 1.5 : 0.65) *
          speedRatio;
      }

      // Пружина squash & stretch
      const sqAccel =
        -profile.stiffness * (this.physSquash - targetSquash) -
        profile.damping * this.physSquashVel;
      this.physSquashVel += sqAccel * dt;
      this.physSquash += this.physSquashVel * dt;
      if (this.physSquash < -0.28) {
        this.physSquash = -0.28;
        if (this.physSquashVel < 0) this.physSquashVel *= -0.2;
      } else if (this.physSquash > 0.28) {
        this.physSquash = 0.28;
        if (this.physSquashVel > 0) this.physSquashVel *= -0.2;
      }

      // Пружина крена / тангажа (tilt)
      const tlAccel =
        -165 * (this.physTilt - targetTilt) - 18 * this.physTiltVel;
      this.physTiltVel += tlAccel * dt;
      this.physTilt += this.physTiltVel * dt;
      if (this.physTilt < -0.45) this.physTilt = -0.45;
      else if (this.physTilt > 0.45) this.physTilt = 0.45;
    }

    this.physSurgeX = dirX * surgeMag;
    this.physSurgeY = dirY * surgeMag;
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
