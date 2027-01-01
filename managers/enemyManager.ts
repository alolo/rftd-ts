import * as Phaser from "phaser";
import type { MainScene } from "../main";
import { Enemy } from "../enemies/enemy";
import { MINI_BOSS_SPECS } from "../enemies/EnemyConfig";
import { WAVES_CONFIG } from "../waves";
import { Skeleton } from "../skeleton";
import { Mine } from "../mine";
import {
  CoinFxPool,
  acquireCritText,
  acquireFxImage,
  releaseCritText,
  releaseFxImage,
} from "../fxAtlas";

interface GroundZone {
  x: number;
  y: number;
  radius: number;
  visualRadius: number;
  baseBgScale: number;
  duration: number;
  dmgPerSec: number;
  slowPct: number;
  visual: Phaser.GameObjects.Image;
  ringVisual: Phaser.GameObjects.Image;
  mistSprites: Phaser.GameObjects.Image[];
  sprites: Phaser.GameObjects.Image[];
  damageType: number;
  isBlackHole: boolean;
  color: number;
  zoneType: "fire" | "poison" | "slow" | "other";
  particleTime: number;
}

interface WaveDrop {
  img: Phaser.GameObjects.Image;
  tStart: number;
  lateralDir: number;
  speedMult: number;
  arcAmp: number;
}

interface ActiveWaveVisual {
  x: number;
  y: number;
  cos: number;
  sin: number;
  perpX: number;
  perpY: number;
  length: number;
  width: number;
  angle: number;
  isLava: boolean;
  elapsed: number;
  duration: number;
  trail: Phaser.GameObjects.Image;
  crests: Phaser.GameObjects.Image[];
  drops: WaveDrop[];
}

export class EnemyManager {
  private scene: MainScene;

  private readonly VISUAL_BG_SCALE = 0.8;
  private readonly VISUAL_PARTICLES_SCALE = 1;

  public enemies: Enemy[] = [];
  public skeletons: Skeleton[] = [];
  public mines: Mine[] = [];
  public groundZones: GroundZone[] = [];
  public miniBossCooldowns: number[] = [0, 0, 0, 0];
  public miniBossKills: number[] = [0, 0, 0, 0];
  private miniBossWasReady: boolean[] = [false, false, false, false];
  private activeWaves: ActiveWaveVisual[] = [];
  private coinPool: CoinFxPool;
  private goldDirtyThisFrame: boolean = false;
  private woodDirtyThisFrame: boolean = false;

  constructor(scene: MainScene) {
    this.scene = scene;
    this.coinPool = new CoinFxPool(this.scene, 96);
    const cleanup = () => this.clearActiveWaves();
    scene.events.once("shutdown", cleanup);
    scene.events.once("destroy", cleanup);
  }

  public resetMiniBosses() {
    this.miniBossCooldowns = [0, 0, 0, 0];
    this.miniBossKills = [0, 0, 0, 0];
    this.miniBossWasReady = [false, false, false, false];
  }

  public checkMiniBossReadiness(notify: boolean = true) {
    if (this.scene.isGameOver || this.scene.waveManager.state === "menu") {
      return;
    }
    const currentWave = this.getCurrentUnlockWave();
    for (let i = 0; i < MINI_BOSS_SPECS.length; i++) {
      const spec = MINI_BOSS_SPECS[i];
      const isReady =
        currentWave >= spec.unlockWave && this.miniBossCooldowns[i] <= 0;
      if (isReady && !this.miniBossWasReady[i]) {
        this.miniBossWasReady[i] = true;
        if (notify) {
          this.scene.showNotification(
            `Мини босс ${spec.name} готов к призыву`,
          );
        }
      } else if (!isReady) {
        this.miniBossWasReady[i] = false;
      }
    }
  }

  public getCurrentUnlockWave(): number {
    return this.scene.waveManager.currentWaveIndex + 1;
  }

  public getMiniBossMaxHp(index: number): number {
    const spec = MINI_BOSS_SPECS[index];
    if (!spec) return 0;
    const bossCfg = WAVES_CONFIG[spec.bossWave - 1];
    const hpMult =
      (bossCfg?.hpMultiplier ?? 10) *
      this.scene.difficultyMultiplier *
      spec.hpRatio;
    return Math.floor(1000 * hpMult);
  }

  public hasActiveWaveEnemies(): boolean {
    for (let i = 0; i < this.enemies.length; i++) {
      if (!this.enemies[i].isDead && !this.enemies[i].isMiniBoss) {
        return true;
      }
    }
    return false;
  }

  public trySpawnMiniBoss(index: number): boolean {
    if (
      this.scene.isGameOver ||
      this.scene.isPaused ||
      this.scene.waveManager.state === "menu"
    ) {
      return false;
    }

    const spec = MINI_BOSS_SPECS[index];
    if (!spec) return false;

    const currentWave = this.getCurrentUnlockWave();
    if (currentWave < spec.unlockWave) {
      this.scene.showNotification(
        `${spec.name} доступен с ${spec.unlockWave}-й волны!`,
      );
      return false;
    }

    if (this.miniBossCooldowns[index] > 0) {
      const remSec = Math.ceil(this.miniBossCooldowns[index] / 1000);
      this.scene.showNotification(
        `${spec.name} на перезарядке (${remSec} сек)!`,
      );
      return false;
    }

    const bossCfg = WAVES_CONFIG[spec.bossWave - 1];
    const hpMultiplier =
      (bossCfg?.hpMultiplier ?? 10) *
      this.scene.difficultyMultiplier *
      spec.hpRatio;

    const mb = new Enemy(
      this.scene,
      this.scene.enemyPath,
      this.scene.CELL_SIZE,
      "miniboss",
      spec.variantId,
      hpMultiplier,
      (e: Enemy) => this.handleEnemyReachedEnd(e),
      currentWave,
      (e: Enemy, x: number, y: number) => this.handleEnemyKilled(e, x, y),
      spec.seedReward,
    );
    this.enemies.push(mb);
    this.miniBossCooldowns[index] = spec.cooldownSec * 1000;
    this.miniBossWasReady[index] = false;
    this.scene.market?.updateMiniBossUI();
    this.scene.showNotification(`Призван мини-босс: ${spec.name}!`);
    return true;
  }

  public spawnEnemy(
    enemyType: string,
    variantId: number,
    hpMultiplier: number,
    spawnWave: number = 1,
  ) {
    const newEnemy = new Enemy(
      this.scene,
      this.scene.enemyPath,
      this.scene.CELL_SIZE,
      enemyType,
      variantId,
      hpMultiplier,
      (e: Enemy) => this.handleEnemyReachedEnd(e),
      spawnWave,
      (e: Enemy, x: number, y: number) => this.handleEnemyKilled(e, x, y),
    );
    this.enemies.push(newEnemy);
  }

  private handleEnemyKilled(enemy: Enemy, x: number, y: number) {
    if (this.scene.isGameOver) return;

    if (enemy.isMiniBoss) {
      const mbIdx = enemy.variantId - 1;
      if (mbIdx >= 0 && mbIdx < this.miniBossKills.length) {
        this.miniBossKills[mbIdx]++;
      }
      if (enemy.seedReward > 0) {
        this.scene.economy.addWood(enemy.seedReward);
        this.woodDirtyThisFrame = true;
        this.coinPool.spawnSeedBurst(x, y, enemy.seedReward, 9);
      }
      return;
    }

    const reward = this.scene.economy.rollKillGold(
      enemy.spawnWave,
      this.scene.currentDifficultyLevel,
      enemy.isBoss,
      this.scene.isMadnessMode,
    );
    if (reward > 0) {
      this.scene.economy.addGold(reward);
      this.goldDirtyThisFrame = true;
    }

    if (enemy.isBoss) {
      this.coinPool.spawnBossBurst(x, y, reward, 13);
    } else {
      this.coinPool.spawnSingle(x, y - 10, reward);
    }
  }

  public spawnSkeleton(x: number, y: number) {
    this.skeletons.push(new Skeleton(this.scene, x, y));
  }

  public spawnMine(
    spawnX: number,
    spawnY: number,
    dmg: number,
    radius: number,
  ) {
    this.mines.push(new Mine(this.scene, spawnX, spawnY, dmg, radius));
  }

  public createGroundZone(
    x: number,
    y: number,
    radius: number,
    duration: number,
    dmgPerSec: number,
    slowPct: number,
    color: number,
    damageType: number = 1,
    isBlackHole: boolean = false,
  ) {
    // Без enableFilters/FBO-масок: обрезка по траве идёт за счёт слоя terrain_grass_overlay на depth 3.65.
    const zoneType = this.classifyZoneColor(color, isBlackHole);
    const visualRadius = radius * this.VISUAL_PARTICLES_SCALE;
    const baseBgScale = (radius * 0.92) / 30;

    const bgColor =
      zoneType === "fire"
        ? color === 0x8b0000
          ? 0xc62828
          : 0xff5500
        : zoneType === "poison"
          ? 0x22ee44
          : isBlackHole
            ? 0x5511aa
            : color;

    const visual = acquireFxImage(this.scene, "fx_circle", x, y, 3.4);
    visual
      .setTint(bgColor)
      .setAlpha(isBlackHole ? 0.34 : 0.32)
      .setScale(baseBgScale, baseBgScale * 0.68);

    const ringScale = (radius * 0.96) / 56;
    const ringColor =
      zoneType === "fire"
        ? 0xff9e2c
        : zoneType === "poison"
          ? 0x6dff6d
          : isBlackHole
            ? 0xcc77ff
            : 0x88ddff;
    const ringVisual = acquireFxImage(this.scene, "fx_zone_ring", x, y, 3.45);
    ringVisual
      .setTint(ringColor)
      .setAlpha(0.76)
      .setScale(ringScale, ringScale * 0.68);

    const mistSprites: Phaser.GameObjects.Image[] = [];
    const sprites: Phaser.GameObjects.Image[] = [];

    if (isBlackHole) {
      const spiral = acquireFxImage(this.scene, "bh_spiral", x, y, 3.5);
      spiral.setScale(visualRadius / 78, (visualRadius / 78) * 0.68);
      const core = acquireFxImage(this.scene, "bh_core", x, y, 3.54);
      core.setScale((visualRadius * 0.5) / 28, ((visualRadius * 0.5) / 28) * 0.68);
      sprites.push(spiral, core);
      for (let i = 0; i < 8; i++) {
        const p = acquireFxImage(this.scene, "fx_spark", x, y, 3.52);
        p.setTint(i % 2 === 0 ? 0xe5a8ff : 0xffffff);
        mistSprites.push(p);
      }
    } else if (zoneType === "fire") {
      for (let i = 0; i < 4; i++) {
        const glow = acquireFxImage(this.scene, "fx_soft_circle", x, y, 3.47);
        glow.setTint(i % 2 === 0 ? 0xff4400 : 0xffaa00);
        mistSprites.push(glow);
      }
      for (let i = 0; i < 14; i++) {
        const s = acquireFxImage(this.scene, "fx_flame", x, y, 3.52);
        sprites.push(s);
      }
    } else if (zoneType === "poison") {
      for (let i = 0; i < 4; i++) {
        const wisp = acquireFxImage(this.scene, "fx_poison_wisp", x, y, 3.47);
        wisp.setTint(i % 2 === 0 ? 0x33ff55 : 0x99ff44);
        mistSprites.push(wisp);
      }
      for (let i = 0; i < 14; i++) {
        const s = acquireFxImage(this.scene, "fx_bubble", x, y, 3.52);
        sprites.push(s);
      }
    } else if (zoneType === "slow") {
      for (let i = 0; i < 8; i++) {
        const s = acquireFxImage(this.scene, "fx_snowflake", x, y, 3.52);
        sprites.push(s);
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const s = acquireFxImage(this.scene, "fx_soft_circle", x, y, 3.5);
        s.setTint(color);
        sprites.push(s);
      }
    }

    // Врата боли (6-3): единоразовый взрыв при создании + последующее горение
    if (color === 0x8b0000) {
      this.spawnExplosion(x, y, radius);
    }

    this.groundZones.push({
      x,
      y,
      radius,
      visualRadius,
      baseBgScale,
      duration,
      dmgPerSec,
      slowPct,
      visual,
      ringVisual,
      mistSprites,
      sprites,
      damageType,
      isBlackHole,
      color,
      zoneType,
      particleTime: 0,
    });
  }

  public spawnExplosion(x: number, y: number, radius: number) {
    // 1. Яркая вспышка
    const flash = acquireFxImage(this.scene, "fx_circle", x, y, 14);
    flash.setAlpha(0.9).setScale((radius * 0.3) / 30);
    this.scene.tweens.add({
      targets: flash,
      alpha: 0,
      scale: ((radius * 0.3) / 30) * 2.5,
      duration: 200,
      ease: "Quad.easeOut",
      onComplete: () => releaseFxImage(this.scene, flash),
    });

    // 2. Огненный шар (два слоя)
    const ballOuter = acquireFxImage(this.scene, "fx_circle", x, y, 14);
    ballOuter.setTint(0xff4400).setAlpha(0.6).setScale((radius * 0.55) / 30);
    const ballInner = acquireFxImage(this.scene, "fx_circle", x, y, 14);
    ballInner.setTint(0xffaa00).setAlpha(0.85).setScale((radius * 0.35) / 30);
    this.scene.tweens.add({
      targets: [ballOuter, ballInner],
      alpha: 0,
      scale: "+=0.7",
      duration: 420,
      ease: "Quad.easeOut",
      onComplete: () => {
        releaseFxImage(this.scene, ballOuter);
        releaseFxImage(this.scene, ballInner);
      },
    });

    // 3. Ударная волна — расходящееся кольцо
    const shockwave = acquireFxImage(this.scene, "fx_ring", x, y, 15);
    const swScale = (radius * 0.3) / 28;
    shockwave.setTint(0xffcc33).setScale(swScale);
    this.scene.tweens.add({
      targets: shockwave,
      scale: swScale * 3.5,
      alpha: 0,
      duration: 380,
      ease: "Quad.easeOut",
      onComplete: () => releaseFxImage(this.scene, shockwave),
    });

    // 4. Искры разлетаются радиально (пул Image вместо Graphics)
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.3;
      const dist = radius * (0.6 + Math.random() * 0.4);
      const spark = acquireFxImage(this.scene, "fx_spark", x, y, 15);
      spark
        .setTint(i % 2 ? 0xffdd44 : 0xff6600)
        .setScale(0.45 + Math.random() * 0.35);
      this.scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist * 0.6,
        alpha: 0,
        duration: 350 + Math.random() * 200,
        ease: "Quad.easeOut",
        onComplete: () => releaseFxImage(this.scene, spark),
      });
    }

    // 5. Лёгкая тряска камеры — «вес» взрыва
    this.scene.cameras.main.shake(180, 0.004);
  }

  private classifyZoneColor(
    color: number,
    isBlackHole: boolean,
  ): "fire" | "poison" | "slow" | "other" {
    // Ифрит (6-14) и Врата боли (6-3)
    if (color === 0xff4400 || color === 0x8b0000) return "fire";
    // Статуя бога Яда (6-21)
    if (color === 0x00ff33) return "poison";
    // Чёрная дыра (6-17)
    if (isBlackHole || color === 0x220033) return "slow";
    return "other";
  }

  private handleEnemyReachedEnd(enemy: Enemy) {
    if (this.scene.isGameOver) return;

    const damage = enemy.isBoss ? 10 : enemy.isMiniBoss ? 5 : 1;
    this.scene.playerLives -= damage;
    if (this.scene.playerLives < 0) this.scene.playerLives = 0;

    this.scene.updatePlayerLivesText();

    this.scene.achievements.baseHasTakenDamage = true;
    this.scene.achievements.hasEverLostLife = true;

    // ИСПРАВЛЕНО: раньше требовалось РОВНО 3 жизни.
    // Теперь срабатывает, если игрок ещё жив и у него <= 3 жизней.
    if (this.scene.playerLives > 0 && this.scene.playerLives <= 3) {
      this.scene.achievements.unlock("near_death");
    }

    const damageFlash = acquireFxImage(
      this.scene,
      "white_px",
      this.scene.scale.width / 2,
      this.scene.scale.height / 2,
      500,
    );
    damageFlash
      .setTint(0xfa8072)
      .setAlpha(0.5)
      .setDisplaySize(this.scene.scale.width, this.scene.scale.height);

    this.scene.tweens.add({
      targets: damageFlash,
      alpha: 0,
      duration: 300,
      onComplete: () => releaseFxImage(this.scene, damageFlash),
    });

    if (this.scene.playerLives <= 0) {
      this.scene.triggerGameOver(false);
    }
  }

  public update(time: number, delta: number) {
    // 1. АУРЫ ЗАМЕДЛЕНИЯ ОТ БАШЕН + сброс визуальных флагов зон
    for (const enemy of this.enemies) {
      enemy.auraSlowPct = 0;
      enemy.isInPoisonZone = false;
    }

    for (const tower of this.scene.builder.activeTowers) {
      if (tower.auraEnemySlowRadius > 0) {
        const R = tower.auraEnemySlowRadius;
        const rSq = R * R;
        const tx = tower.centerX;
        const ty = tower.centerY;
        for (const enemy of this.enemies) {
          if (enemy.isDead || enemy.isImmuneToSlow) continue;
          const dx = enemy.x - tx;
          const dy = enemy.y - ty;
          if (dx * dx + dy * dy <= rSq) {
            if (tower.auraEnemySlowPct > enemy.auraSlowPct) {
              enemy.auraSlowPct = tower.auraEnemySlowPct;
            }
          }
        }
      }
    }

    // 2. ЗОНЫ НА ЗЕМЛЕ
    for (let i = this.groundZones.length - 1; i >= 0; i--) {
      const zone = this.groundZones[i];
      zone.duration -= delta;

      if (zone.duration <= 0) {
        releaseFxImage(this.scene, zone.visual);
        releaseFxImage(this.scene, zone.ringVisual);
        for (let s = 0; s < zone.mistSprites.length; s++) {
          releaseFxImage(this.scene, zone.mistSprites[s]);
        }
        for (let s = 0; s < zone.sprites.length; s++) {
          releaseFxImage(this.scene, zone.sprites[s]);
        }
        this.groundZones.splice(i, 1);
        continue;
      }

      zone.particleTime += delta;
      this.updateGroundZoneVisuals(zone);

      const zoneRadiusSq = zone.radius * zone.radius;
      for (const enemy of this.enemies) {
        if (enemy.isDead) continue;
        const dx = enemy.x - zone.x;
        const dy = enemy.y - zone.y;
        const distSq = dx * dx + dy * dy;

        if (distSq <= zoneRadiusSq) {
          if (zone.dmgPerSec > 0)
            enemy.takeDamage(zone.dmgPerSec * (delta / 1000), zone.damageType);

          if (zone.zoneType === "fire") {
            enemy.applyBurn(400);
          } else if (zone.zoneType === "poison") {
            enemy.isInPoisonZone = true;
          }

          if (zone.slowPct > 0 && !enemy.isImmuneToSlow) {
            let currentSlow = zone.slowPct;

            if (zone.isBlackHole) {
              const intensity = 1 - Math.sqrt(distSq) / zone.radius;
              currentSlow = zone.slowPct * Math.max(0.1, intensity);
            }

            if (currentSlow > enemy.auraSlowPct) enemy.auraSlowPct = currentSlow;
          }
        }
      }
    }

    // 3. ОБНОВЛЕНИЕ СУЩНОСТЕЙ
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(delta, this.scene.CELL_SIZE);
      if (enemy.isDead) this.enemies.splice(i, 1);
    }

    for (let i = this.skeletons.length - 1; i >= 0; i--) {
      const skel = this.skeletons[i];
      skel.update(time, this.enemies, delta);
      if (skel.isDead) this.skeletons.splice(i, 1);
    }

    for (let i = this.mines.length - 1; i >= 0; i--) {
      const m = this.mines[i];
      m.update(this.enemies, delta);
      if (m.isDead) this.mines.splice(i, 1);
    }

    if (this.scene.waveManager.state !== "menu") {
      for (let i = 0; i < this.miniBossCooldowns.length; i++) {
        if (this.miniBossCooldowns[i] > 0) {
          this.miniBossCooldowns[i] = Math.max(0, this.miniBossCooldowns[i] - delta);
        }
      }
      this.checkMiniBossReadiness(true);
    }

    this.coinPool.update(delta);
    this.updateActiveWaves(delta);

    if (this.goldDirtyThisFrame) {
      this.goldDirtyThisFrame = false;
      this.scene.goldText.setText(`: ${this.scene.economy.gold}`);
    }
    if (this.woodDirtyThisFrame) {
      this.woodDirtyThisFrame = false;
      this.scene.woodText.setText(`: ${this.scene.economy.wood}`);
    }
  }

  private updateGroundZoneVisuals(zone: GroundZone) {
    const t = zone.particleTime * 0.001;
    const pulse = 1 + Math.sin(t * 3.8) * 0.05;
    const fadeOut = zone.duration < 450 ? Math.max(0, zone.duration / 450) : 1;

    zone.visual
      .setAlpha((zone.isBlackHole ? 0.34 : 0.3) * (0.9 + Math.sin(t * 3) * 0.1) * fadeOut)
      .setScale(zone.baseBgScale * pulse, zone.baseBgScale * 0.68 * pulse);

    const ringBase = (zone.radius * 0.96) / 56;
    zone.ringVisual
      .setRotation(zone.isBlackHole ? -t * 0.7 : t * 0.35)
      .setAlpha((0.68 + Math.sin(t * 4.5) * 0.14) * fadeOut)
      .setScale(ringBase * (0.98 + Math.sin(t * 3.8) * 0.04), ringBase * 0.68);

    if (zone.isBlackHole) {
      const [spiral, core] = zone.sprites;
      if (spiral) {
        spiral.setRotation(-t * 2.7).setAlpha(0.95 * fadeOut);
      }
      if (core) {
        const cPulse = 1 + Math.sin(t * 5) * 0.1;
        const base = (zone.visualRadius * 0.5) / 28;
        core.setScale(base * cPulse, base * 0.68 * cPulse).setAlpha(fadeOut);
      }
      for (let i = 0; i < zone.mistSprites.length; i++) {
        const phase = (t * 0.95 + i / zone.mistSprites.length) % 1;
        const dist = zone.visualRadius * (1 - phase) * 0.92;
        const ang = i * 0.8 + phase * 4.8 + t * 1.8;
        zone.mistSprites[i]
          .setPosition(
            zone.x + Math.cos(ang) * dist,
            zone.y + Math.sin(ang) * dist * 0.65,
          )
          .setAlpha(Math.sin(phase * Math.PI) * 0.95 * fadeOut)
          .setScale(0.45 + (1 - phase) * 0.55);
      }
      return;
    }

    if (zone.zoneType === "fire") {
      for (let i = 0; i < zone.mistSprites.length; i++) {
        const ph = (t * 1.1 + i * 0.25) % 1;
        const ang = t * 1.5 + (i / zone.mistSprites.length) * Math.PI * 2;
        const r = zone.visualRadius * 0.38;
        zone.mistSprites[i]
          .setPosition(zone.x + Math.cos(ang) * r, zone.y + Math.sin(ang) * r * 0.65)
          .setAlpha((0.28 + Math.sin(ph * Math.PI) * 0.22) * fadeOut)
          .setScale((zone.visualRadius * 0.012) * (0.9 + Math.sin(t * 5 + i) * 0.15));
      }
      const count = zone.sprites.length;
      for (let i = 0; i < count; i++) {
        const h1 = ((i * 2654435761) >>> 0) / 4294967295;
        const h2 = ((i * 1597334677) >>> 0) / 4294967295;
        const baseAngle = h1 * Math.PI * 2 + Math.sin(t * 0.6 + i) * 0.15;
        const baseR = Math.sqrt(h2) * zone.visualRadius * 0.85;
        const phase = (t * 1.35 + i / count) % 1;
        const wobble = Math.sin(t * 4.2 + i * 1.7) * 5;
        const px = zone.x + Math.cos(baseAngle) * baseR + wobble;
        const py = zone.y + Math.sin(baseAngle) * baseR * 0.62 - phase * 30;
        zone.sprites[i]
          .setPosition(px, py)
          .setAlpha((1 - phase) * 0.96 * fadeOut)
          .setScale(0.95 + Math.sin(t * 8 + i) * 0.18, 1.0 + (1 - phase) * 0.48);
      }
      return;
    }

    if (zone.zoneType === "poison") {
      for (let i = 0; i < zone.mistSprites.length; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        const ang = t * 0.75 * dir + (i / zone.mistSprites.length) * Math.PI * 2;
        const r = zone.visualRadius * 0.34;
        const mScale = (zone.visualRadius / 44) * (0.85 + Math.sin(t * 2.5 + i) * 0.12);
        zone.mistSprites[i]
          .setPosition(zone.x + Math.cos(ang) * r, zone.y + Math.sin(ang) * r * 0.65)
          .setRotation(t * 0.9 * dir + i)
          .setScale(mScale, mScale * 0.72)
          .setAlpha(0.62 * fadeOut);
      }
      const count = zone.sprites.length;
      for (let i = 0; i < count; i++) {
        const h1 = ((i * 2654435761) >>> 0) / 4294967295;
        const h2 = ((i * 1597334677) >>> 0) / 4294967295;
        const baseAngle = h1 * Math.PI * 2;
        const baseR = Math.sqrt(h2) * zone.visualRadius * 0.85;
        const phase = (t * 0.75 + i * 0.14) % 1;
        const wobble = Math.sin(t * 3 + i * 1.3) * 4;
        const px = zone.x + Math.cos(baseAngle) * baseR + wobble;
        const py = zone.y + Math.sin(baseAngle) * baseR * 0.62 - phase * 26;
        zone.sprites[i]
          .setPosition(px, py)
          .setAlpha((1 - phase) * 0.95 * fadeOut)
          .setScale(0.85 + Math.sin(phase * Math.PI) * 0.55);
      }
      return;
    }

    const count = zone.sprites.length;
    for (let i = 0; i < count; i++) {
      const phase = (t * 0.55 + i / count) % 1;
      const angle = (i / count) * Math.PI * 2 + t * 1.8;
      const dist = zone.visualRadius * (0.25 + phase * 0.68);
      zone.sprites[i]
        .setPosition(
          zone.x + Math.cos(angle) * dist,
          zone.y + Math.sin(angle) * dist * 0.62,
        )
        .setRotation(t * 2 + i)
        .setAlpha(Math.sin(phase * Math.PI) * 0.9 * fadeOut)
        .setScale(zone.zoneType === "slow" ? 0.85 : 0.25);
    }
  }

  public spawnWaveVisual(
    x: number,
    y: number,
    length: number,
    width: number,
    angle: number,
    kind: "lava" | "water",
  ) {
    const isLava = kind === "lava";
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const perpX = -sin;
    const perpY = cos;

    const trailColor = isLava ? 0xff4d00 : 0x009dff;
    const crestColor = isLava ? 0xff9b26 : 0x42ddff;
    const foamColor = isLava ? 0xfff08a : 0xe8fbff;

    const trail = acquireFxImage(this.scene, "fx_wave_trail", x, y, 4.1);
    trail
      .setTint(trailColor)
      .setRotation(angle)
      .setOrigin(0.85, 0.5)
      .setAlpha(0.75)
      .setScale(0.2, Math.max(0.55, width / 84));

    const crests: Phaser.GameObjects.Image[] = [];
    for (let k = 0; k < 3; k++) {
      const crest = acquireFxImage(this.scene, "fx_wave_crest", x, y, 4.2 + k * 0.02);
      crest
        .setTint(k === 0 ? trailColor : k === 1 ? crestColor : foamColor)
        .setRotation(angle)
        .setAlpha(0.95)
        .setScale(0.5, Math.max(0.5, width / 110));
      crests.push(crest);
    }

    const drops: WaveDrop[] = [];
    for (let i = 0; i < 12; i++) {
      const drop = acquireFxImage(this.scene, "fx_spark", x, y, 4.3);
      drop
        .setTint(i % 2 === 0 ? foamColor : crestColor)
        .setRotation(angle)
        .setAlpha(0.95)
        .setScale(0.85);
      drops.push({
        img: drop,
        tStart: (i / 12) * 0.35,
        lateralDir: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 5) * 0.16),
        speedMult: 0.72 + (i % 4) * 0.14,
        arcAmp: 12 + (i % 3) * 8,
      });
    }

    this.activeWaves.push({
      x,
      y,
      cos,
      sin,
      perpX,
      perpY,
      length,
      width,
      angle,
      isLava,
      elapsed: 0,
      duration: 620,
      trail,
      crests,
      drops,
    });
  }

  private updateActiveWaves(deltaMs: number) {
    for (let i = this.activeWaves.length - 1; i >= 0; i--) {
      const w = this.activeWaves[i];
      w.elapsed += deltaMs;
      const p = w.elapsed / w.duration;

      if (p >= 1) {
        releaseFxImage(this.scene, w.trail);
        for (let k = 0; k < w.crests.length; k++) {
          releaseFxImage(this.scene, w.crests[k]);
        }
        for (let k = 0; k < w.drops.length; k++) {
          releaseFxImage(this.scene, w.drops[k].img);
        }
        this.activeWaves[i] = this.activeWaves[this.activeWaves.length - 1];
        this.activeWaves.pop();
        continue;
      }

      const easeOut = 1 - (1 - p) * (1 - p);
      const fade = p > 0.65 ? Math.max(0, 1 - (p - 0.65) / 0.35) : 1;
      const headDist = w.length * easeOut;
      const breath = 1 + Math.sin(p * Math.PI * 3) * 0.12;
      const baseScaleY = Math.max(0.55, (w.width * breath) / 106);

      // Светящийся шлейф волны за фронтом
      w.trail
        .setPosition(w.x + w.cos * headDist, w.y + w.sin * headDist)
        .setScale(Math.max(0.25, headDist / 88), baseScaleY * 0.92)
        .setAlpha(0.78 * fade);

      // 3 процедурных гребня волны с лёгким сдвигом фазы
      for (let k = 0; k < w.crests.length; k++) {
        const lagDist = Math.max(0, headDist - k * 24);
        const swell = Math.sin((p - k * 0.06) * Math.PI);
        w.crests[k]
          .setPosition(w.x + w.cos * lagDist, w.y + w.sin * lagDist)
          .setScale(
            0.72 + Math.max(0, swell) * 0.62 - k * 0.08,
            baseScaleY * (1 - k * 0.1),
          )
          .setAlpha((0.96 - k * 0.1) * fade);
      }

      // Процедурные брызги / искры по бокам волны
      for (let k = 0; k < w.drops.length; k++) {
        const d = w.drops[k];
        const localP = Math.max(0, Math.min(1, (p - d.tStart) / (1 - d.tStart)));
        if (localP <= 0) {
          d.img.setAlpha(0);
          continue;
        }
        const dist = w.length * localP * d.speedMult;
        const lat = d.lateralDir * (w.width * 0.45 * localP + Math.sin(localP * Math.PI) * d.arcAmp);
        const px = w.x + w.cos * dist + w.perpX * lat;
        const py = w.y + w.sin * dist + w.perpY * lat;
        d.img
          .setPosition(px, py)
          .setAlpha(Math.sin(localP * Math.PI) * 0.95)
          .setScale(0.9 - localP * 0.4, 0.55);
      }
    }
  }

  private clearActiveWaves() {
    for (let i = 0; i < this.activeWaves.length; i++) {
      const w = this.activeWaves[i];
      releaseFxImage(this.scene, w.trail);
      for (let k = 0; k < w.crests.length; k++) {
        releaseFxImage(this.scene, w.crests[k]);
      }
      for (let k = 0; k < w.drops.length; k++) {
        releaseFxImage(this.scene, w.drops[k].img);
      }
    }
    this.activeWaves.length = 0;
  }

  /** Трещины на земле от удара (Молот/Король гномов). */
  public spawnGroundCrack(
    x: number,
    y: number,
    radius: number,
    kind: "hammer" | "gnome",
  ) {
    const isGnome = kind === "gnome";
    const color = isGnome ? 0x66ccff : 0xcc8844;
    const bright = isGnome ? 0xaaddff : 0xffcc66;
    const visualRadius = radius * 1.3;

    const flash = acquireFxImage(this.scene, "fx_circle", x, y, 4);
    const fScale = (radius * 0.6) / 30;
    flash.setAlpha(0.95).setScale(fScale);
    this.scene.tweens.add({
      targets: flash,
      scale: fScale * 1.6,
      alpha: 0,
      duration: 300,
      onComplete: () => releaseFxImage(this.scene, flash),
    });

    const ring = acquireFxImage(this.scene, "fx_ring", x, y, 4);
    const rScale = (radius * 0.6) / 28;
    ring.setTint(bright).setAlpha(0.9).setScale(rScale);
    this.scene.tweens.add({
      targets: ring,
      scale: rScale * 2.5,
      alpha: 0,
      duration: 500,
      onComplete: () => releaseFxImage(this.scene, ring),
    });

    const cracks = acquireFxImage(this.scene, "fx_cracks", x, y, 4);
    const crackScale = visualRadius / 56;
    cracks
      .setTint(color)
      .setAlpha(0.95)
      .setRotation(Math.random() * Math.PI * 2)
      .setScale(crackScale, crackScale * 0.72);
    this.scene.tweens.add({
      targets: cracks,
      alpha: 0,
      duration: 700,
      delay: 200,
      onComplete: () => releaseFxImage(this.scene, cracks),
    });

    for (let i = 0; i < 10; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = visualRadius * (0.4 + Math.random() * 0.6);
      const debris = acquireFxImage(this.scene, "fx_spark", x, y, 16);
      debris
        .setTint(color)
        .setAlpha(0.9)
        .setScale(0.35 + Math.random() * 0.25);
      this.scene.tweens.add({
        targets: debris,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist * 0.6,
        alpha: 0,
        duration: 400 + Math.random() * 300,
        ease: "Quad.easeOut",
        onComplete: () => releaseFxImage(this.scene, debris),
      });
    }
  }

  /** Разлёт снежинок (Глыба льда — 5 волн). */
  public spawnSnowBurst(x: number, y: number, radius: number) {
    const FLAKE_COUNT = 24;

    for (let i = 0; i < FLAKE_COUNT; i++) {
      const angle = (i / FLAKE_COUNT) * Math.PI * 2 + Math.random() * 0.2;
      const dist = radius * (0.2 + Math.random() * 1);
      const wx = x + Math.cos(angle) * dist;
      const wy = y + Math.sin(angle) * dist * 0.6;
      const flake = acquireFxImage(this.scene, "fx_snowflake", wx, wy, 16);
      flake.setTint(0xaaddff).setScale(1.1);

      this.scene.tweens.add({
        targets: flake,
        scale: 1.8,
        alpha: 0,
        angle: 180,
        duration: 700,
        delay: i * 18,
        ease: "Quad.easeOut",
        onComplete: () => releaseFxImage(this.scene, flake),
      });
    }
  }

  /** Электричество расходится от башни (Шаровая молния). */
  public spawnElectricBurst(x: number, y: number, radius: number) {
    const bolts: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.random() * 0.4;
      const len = radius * (0.7 + Math.random() * 0.3);
      const seg = acquireFxImage(
        this.scene,
        "white_px",
        x + Math.cos(angle) * (len * 0.5),
        y + Math.sin(angle) * (len * 0.5),
        16,
      );
      seg.setTint(0x44ddff).setAlpha(0.95).setDisplaySize(len, 2.5).setRotation(angle);
      bolts.push(seg);
    }
    this.scene.tweens.add({
      targets: bolts,
      alpha: 0,
      duration: 380,
      onComplete: () => {
        for (let i = 0; i < bolts.length; i++) releaseFxImage(this.scene, bolts[i]);
      },
    });
  }

  /** Взрыв пузыря крови (Король вампиров). */
  public spawnBloodBubble(x: number, y: number, radius: number) {
    const bubble = acquireFxImage(this.scene, "fx_circle", x, y, 14);
    const bScale = (radius * 0.3) / 30;
    bubble.setTint(0xaa0000).setAlpha(0.9).setScale(bScale);
    this.scene.tweens.add({
      targets: bubble,
      scale: bScale * 2,
      alpha: 0,
      duration: 700,
      onComplete: () => releaseFxImage(this.scene, bubble),
    });

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.3;
      const dist = radius * (0.8 + Math.random() * 0.5);
      const drop = acquireFxImage(this.scene, "fx_spark", x, y, 15);
      drop.setTint(0xdd0000).setScale(0.5);
      this.scene.tweens.add({
        targets: drop,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist * 0.6,
        alpha: 0,
        duration: 500 + Math.random() * 300,
        ease: "Quad.easeOut",
        onComplete: () => releaseFxImage(this.scene, drop),
      });
    }
  }

  /** Луч от башни к мобу (Алтарь смерти). */
  public spawnBeam(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
  ) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const beam = acquireFxImage(
      this.scene,
      "white_px",
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      16,
    );
    beam
      .setTint(color)
      .setAlpha(0.95)
      .setDisplaySize(len, 4)
      .setRotation(Math.atan2(dy, dx));
    this.scene.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 400,
      onComplete: () => releaseFxImage(this.scene, beam),
    });
  }

  /** Столб света над мобом (Король душ). */
  public spawnLightPillar(x: number, y: number, color: number = 0xffffcc) {
    const pillar = acquireFxImage(this.scene, "white_px", x, y - 100, 15);
    pillar.setTint(color).setAlpha(0.85).setDisplaySize(30, 200);
    this.scene.tweens.add({
      targets: pillar,
      alpha: 0,
      scaleX: pillar.scaleX * 1.6,
      duration: 500,
      onComplete: () => releaseFxImage(this.scene, pillar),
    });
  }

  /** Молния с неба в моба (Магическая статуя). */
  public spawnLightningStrike(x: number, y: number) {
    const startX = x + (Math.random() - 0.5) * 20;
    const startY = y - 220;
    const midX = (startX + x) / 2 + (Math.random() - 0.5) * 18;
    const midY = (startY + y) / 2;
    const segs: Phaser.GameObjects.Image[] = [];
    for (const [x1, y1, x2, y2] of [
      [startX, startY, midX, midY],
      [midX, midY, x, y],
    ]) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      const seg = acquireFxImage(this.scene, "white_px", (x1 + x2) / 2, (y1 + y2) / 2, 17);
      seg.setTint(0xffff44).setDisplaySize(len, 3).setRotation(Math.atan2(dy, dx));
      segs.push(seg);
    }
    this.scene.tweens.add({
      targets: segs,
      alpha: 0,
      duration: 300,
      onComplete: () => {
        for (let i = 0; i < segs.length; i++) releaseFxImage(this.scene, segs[i]);
      },
    });

    const flash = acquireFxImage(this.scene, "fx_circle", x, y, 17);
    flash.setScale(16 / 30);
    this.scene.tweens.add({
      targets: flash,
      scale: (16 / 30) * 2,
      alpha: 0,
      duration: 300,
      onComplete: () => releaseFxImage(this.scene, flash),
    });
  }

  /** «Божественная кара» — багровая молния с неба в башню (режим Безумие). */
  public spawnDivineRetributionStrike(x: number, y: number) {
    const startX = x + (Math.random() - 0.5) * 24;
    const startY = y - 280;
    const mid1X = (startX + x) * 0.5 + (Math.random() - 0.5) * 28;
    const mid1Y = startY + (y - startY) * 0.36;
    const mid2X = (mid1X + x) * 0.5 + (Math.random() - 0.5) * 22;
    const mid2Y = startY + (y - startY) * 0.72;

    const segs: Phaser.GameObjects.Image[] = [];
    const pts = [
      [startX, startY, mid1X, mid1Y],
      [mid1X, mid1Y, mid2X, mid2Y],
      [mid2X, mid2Y, x, y],
    ];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1, x2, y2] = pts[i];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const outer = acquireFxImage(
        this.scene,
        "white_px",
        (x1 + x2) / 2,
        (y1 + y2) / 2,
        24.9,
      );
      outer.setTint(0xff3322).setDisplaySize(len, 7).setRotation(ang).setAlpha(0.85);
      const core = acquireFxImage(
        this.scene,
        "white_px",
        (x1 + x2) / 2,
        (y1 + y2) / 2,
        25,
      );
      core.setTint(0xfff1a8).setDisplaySize(len, 2.5).setRotation(ang);
      segs.push(outer, core);
    }

    this.scene.tweens.add({
      targets: segs,
      alpha: 0,
      duration: 420,
      ease: "Quad.easeOut",
      onComplete: () => {
        for (let i = 0; i < segs.length; i++) releaseFxImage(this.scene, segs[i]);
      },
    });

    const ring = acquireFxImage(this.scene, "fx_ring", x, y, 25);
    ring.setTint(0xff4422).setScale(0.35);
    this.scene.tweens.add({
      targets: ring,
      scale: 1.55,
      alpha: 0,
      duration: 450,
      ease: "Quad.easeOut",
      onComplete: () => releaseFxImage(this.scene, ring),
    });

    const flash = acquireFxImage(this.scene, "fx_circle", x, y, 25);
    flash.setTint(0xffcc55).setScale(0.9).setAlpha(0.95);
    this.scene.tweens.add({
      targets: flash,
      scale: 1.9,
      alpha: 0,
      duration: 340,
      onComplete: () => releaseFxImage(this.scene, flash),
    });

    this.scene.cameras.main.shake(140, 0.003);
  }

  /** Разлёт капель крови (Высший демон). */
  public spawnBloodSplatter(x: number, y: number) {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + Math.random() * 0.5;
      const dist = 30 + Math.random() * 30;
      const drop = acquireFxImage(this.scene, "fx_spark", x, y, 17);
      drop.setTint(0xcc0000).setScale(0.35 + Math.random() * 0.35);
      this.scene.tweens.add({
        targets: drop,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist * 0.6,
        alpha: 0,
        duration: 400 + Math.random() * 300,
        ease: "Quad.easeOut",
        onComplete: () => releaseFxImage(this.scene, drop),
      });
    }
  }

  /** Всплеск земли и листвы при прорастании корней Мирового древа. */
  public spawnRootBurst(x: number, y: number, mobScale: number = 1) {
    const s = Math.max(0.85, mobScale);
    for (let i = 0; i < 4; i++) {
      const ang = -Math.PI * 0.15 - (i / 3) * Math.PI * 0.7;
      const dist = (18 + Math.random() * 14) * s;
      const particle = acquireFxImage(
        this.scene,
        i % 2 === 0 ? "root_leaf_0" : "fx_spark",
        x + (Math.random() - 0.5) * 14,
        y + 14 * s,
        19.5,
      );
      particle
        .setTint(i % 2 === 0 ? 0xffffff : 0x7a4c27)
        .setScale((i % 2 === 0 ? 0.65 : 0.75) * s)
        .setAlpha(0.95);
      this.scene.tweens.add({
        targets: particle,
        x: particle.x + Math.cos(ang) * dist,
        y: particle.y + Math.sin(ang) * dist,
        alpha: 0,
        duration: 320 + i * 35,
        ease: "Quad.easeOut",
        onComplete: () => releaseFxImage(this.scene, particle),
      });
    }
  }

  public spawnHeroStrike(x: number, y: number, damage: number) {
    const S = 1;

    // Пропорции
    const bladeW = 14 * S;
    const bladeH = 100 * S;
    const tipH = 26 * S;
    const guardW = 44 * S;
    const guardH = 7 * S;
    const gripW = 8 * S;
    const gripH = 24 * S;

    const bladeBodyTop = -(bladeH + tipH);
    const guardTop = bladeBodyTop - guardH;
    const gripTop = guardTop - gripH;
    const pommelY = gripTop - 5 * S;

    // ═══ МЕЧ ═══
    const blade = this.scene.add.graphics();

    blade.fillStyle(0xdddddd, 1);
    blade.beginPath();
    blade.moveTo(-bladeW / 2, bladeBodyTop);
    blade.lineTo(bladeW / 2, bladeBodyTop);
    blade.lineTo(bladeW * 0.35, bladeBodyTop + bladeH);
    blade.lineTo(0, 0);
    blade.lineTo(-bladeW * 0.35, bladeBodyTop + bladeH);
    blade.closePath();
    blade.fillPath();

    blade.fillStyle(0x999999, 1);
    blade.beginPath();
    blade.moveTo(bladeW / 2, bladeBodyTop);
    blade.lineTo(bladeW * 0.35, bladeBodyTop + bladeH);
    blade.lineTo(0, 0);
    blade.lineTo(0, bladeBodyTop + 4 * S);
    blade.closePath();
    blade.fillPath();

    blade.fillStyle(0xf5f5f5, 0.9);
    blade.beginPath();
    blade.moveTo(-bladeW / 2, bladeBodyTop);
    blade.lineTo(-bladeW * 0.35, bladeBodyTop + bladeH);
    blade.lineTo(0, 0);
    blade.lineTo(0, bladeBodyTop + 4 * S);
    blade.closePath();
    blade.fillPath();

    blade.fillStyle(0x888888, 1);
    blade.fillRect(-1.5 * S, bladeBodyTop + 4 * S, 3 * S, bladeH - 8 * S);

    blade.fillStyle(0xffcc44, 1);
    blade.fillRect(-guardW / 2, guardTop, guardW, guardH);
    blade.beginPath();
    blade.moveTo(-guardW / 2, guardTop);
    blade.lineTo(-guardW / 2 - 4 * S, guardTop + guardH / 2);
    blade.lineTo(-guardW / 2, guardTop + guardH);
    blade.closePath();
    blade.fillPath();
    blade.beginPath();
    blade.moveTo(guardW / 2, guardTop);
    blade.lineTo(guardW / 2 + 4 * S, guardTop + guardH / 2);
    blade.lineTo(guardW / 2, guardTop + guardH);
    blade.closePath();
    blade.fillPath();

    blade.fillStyle(0xaa8800, 1);
    blade.fillRect(-guardW / 2, guardTop + guardH - 2 * S, guardW, 2 * S);

    blade.fillStyle(0x5a2a0a, 1);
    blade.fillRect(-gripW / 2, gripTop, gripW, gripH);
    blade.fillStyle(0x884422, 1);
    for (let i = 0; i < 5; i++) {
      blade.fillRect(
        -gripW / 2,
        gripTop + i * (gripH / 5) + 1.5 * S,
        gripW,
        1.5 * S,
      );
    }

    blade.fillStyle(0xffcc44, 1);
    blade.fillCircle(0, pommelY, 5.5 * S);
    blade.fillStyle(0xffee88, 1);
    blade.fillCircle(-1.5 * S, pommelY - 1.5 * S, 2 * S);

    // ═══ СЛЕД ═══
    const trail = this.scene.add.graphics();
    trail.fillStyle(0xffcc44, 0.3);
    trail.fillRect(
      -bladeW / 2 - 2 * S,
      bladeBodyTop - 120 * S,
      bladeW + 4 * S,
      120 * S,
    );
    trail.fillStyle(0xffcc44, 0.15);
    trail.fillRect(
      -bladeW / 2 - 6 * S,
      bladeBodyTop - 180 * S,
      bladeW + 12 * S,
      60 * S,
    );

    // ═══ КОНТЕЙНЕР: меч и след уничтожатся вместе ═══
    const startY = y - 260 * S;
    const bladeContainer = this.scene.add
      .container(x, startY, [trail, blade])
      .setDepth(19)
      .setRotation(-0.12);

    this.scene.tweens.add({
      targets: bladeContainer,
      y: y + 20,
      rotation: 0,
      duration: 280,
      ease: "Quad.easeIn",
      onComplete: () => {
        // Уничтожаем и меч, и след одним вызовом — гарантированно
        bladeContainer.destroy();

        // Вспышка
        const flash = acquireFxImage(this.scene, "fx_circle", x, y, 19);
        flash.setTint(0xffdd77).setScale((32 * S) / 30);
        this.scene.tweens.add({
          targets: flash,
          scale: ((32 * S) / 30) * 2.0,
          alpha: 0,
          duration: 300,
          ease: "Quad.easeOut",
          onComplete: () => releaseFxImage(this.scene, flash),
        });

        // Искры
        for (let i = 0; i < 10; i++) {
          const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
          const spark = acquireFxImage(this.scene, "fx_spark", x, y, 20);
          spark
            .setTint(i % 2 ? 0xffdd44 : 0xffffff)
            .setScale(0.35 + Math.random() * 0.35);
          this.scene.tweens.add({
            targets: spark,
            x: x + Math.cos(angle) * (40 + Math.random() * 35),
            y: y + Math.sin(angle) * (35 + Math.random() * 30),
            alpha: 0,
            scale: 0.15,
            duration: 400 + Math.random() * 250,
            ease: "Quad.easeOut",
            onComplete: () => releaseFxImage(this.scene, spark),
          });
        }

        // Текст (пул BitmapText без аллокаций и Canvas2D)
        const txt = acquireCritText(
          this.scene,
          x,
          y - 40,
          `+${damage}!`,
          26,
          0xffcc44,
        ).setScale(0);
        this.scene.tweens.add({
          targets: txt,
          scale: 1,
          duration: 180,
          ease: "Back.easeOut",
          onComplete: () => {
            this.scene.tweens.add({
              targets: txt,
              y: y - 90,
              alpha: 0,
              duration: 700,
              ease: "Quad.easeOut",
              onComplete: () => releaseCritText(this.scene, txt),
            });
          },
        });

        this.scene.cameras.main.shake(90, 0.003);
      },
    });
  }

  public spawnSoulCrit(x: number, y: number) {
    // 1. Фиолетовый столб света
    const pillar = acquireFxImage(this.scene, "white_px", x, y - 100, 15);
    pillar.setTint(0xcc88ff).setAlpha(0.85).setDisplaySize(30, 200);
    this.scene.tweens.add({
      targets: pillar,
      alpha: 0,
      scaleX: pillar.scaleX * 1.6,
      duration: 600,
      onComplete: () => releaseFxImage(this.scene, pillar),
    });

    // 2. Души вылетают вверх
    for (let i = 0; i < 10; i++) {
      const offsetX = (Math.random() - 0.5) * 40;
      const offsetY = (Math.random() - 0.5) * 20;
      const soul = acquireFxImage(
        this.scene,
        "fx_soft_circle",
        x + offsetX,
        y + offsetY,
        16,
      );
      soul
        .setTint(0xddbbff)
        .setAlpha(0.9)
        .setScale((6 + Math.random() * 3) / 24);
      this.scene.tweens.add({
        targets: soul,
        y: y + offsetY - 80 - Math.random() * 40,
        x: x + offsetX + (Math.random() - 0.5) * 20,
        alpha: 0,
        scale: 0.45,
        duration: 700 + Math.random() * 300,
        delay: i * 40,
        ease: "Quad.easeOut",
        onComplete: () => releaseFxImage(this.scene, soul),
      });
    }

    // 3. Вспышка в точке удара
    const flash = acquireFxImage(this.scene, "fx_circle", x, y, 17);
    flash.setAlpha(0.95).setScale(20 / 30);
    this.scene.tweens.add({
      targets: flash,
      scale: (20 / 30) * 2,
      alpha: 0,
      duration: 300,
      onComplete: () => releaseFxImage(this.scene, flash),
    });
  }
}
