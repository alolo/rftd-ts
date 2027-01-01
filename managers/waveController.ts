import * as Phaser from "phaser";
import type { MainScene } from "../main";
import { Enemy } from "../enemies/enemy";
import { Crop } from "../Crop";
import { attachTooltipWithAction } from "../tooltip";

export class WaveController {
  private scene: MainScene;

  public waveInfoText!: Phaser.GameObjects.Text;
  public skipTimerBtn!: Phaser.GameObjects.Container;

  private waveTimerEvent: Phaser.Time.TimerEvent | null = null;
  private spawnTimerEvent: Phaser.Time.TimerEvent | null = null;
  private currentWaveVariantId: number = 1;
  private victoryDelayRemainingMs: number = -1;
  private madnessMisses: number = 0;
  private lastRetributionWave: number = -10;

  constructor(scene: MainScene) {
    this.scene = scene;
  }

  public create() {
    this.waveInfoText = this.scene.add
      .text(this.scene.scale.width / 4, 80, "", {
        fontSize: "20px",
        color: "#ffffff",
        fontStyle: "bold",
        stroke: "#000000",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(20)
      .setVisible(false);

    const SKIP_BTN_W = 275;
    const SKIP_BTN_H = 55;
    const SKIP_BTN_CORNER = 45;
    const SKIP_BTN_FRAME = "panelClear";

    const skipBg = this.scene.add.nineslice(
      0,
      0,
      "ui_v2",
      SKIP_BTN_FRAME,
      SKIP_BTN_W,
      SKIP_BTN_H,
      SKIP_BTN_CORNER + 10,
      SKIP_BTN_CORNER + 10,
      SKIP_BTN_CORNER,
      SKIP_BTN_CORNER,
    );

    const skipLabel = this.scene.add
      .text(0, 0, "начать волну", {
        fontSize: "16px",
        color: "#3d2817",
        fontStyle: "bold",
        stroke: "#fff5e0",
        strokeThickness: 2,
      })
      .setOrigin(0.5);

    this.skipTimerBtn = this.scene.add
      .container(this.scene.scale.width / 2, 95, [skipBg, skipLabel])
      .setSize(SKIP_BTN_W, SKIP_BTN_H)
      .setDepth(20)
      .setVisible(false)
      .setInteractive({ useHandCursor: true })
      .on("pointerover", () => {
        this.scene.tweens.killTweensOf(this.skipTimerBtn);
        this.scene.tweens.add({
          targets: this.skipTimerBtn,
          scale: 1.06,
          duration: 100,
          ease: "Sine.easeOut",
        });
      })
      .on("pointerout", () => {
        this.scene.tweens.killTweensOf(this.skipTimerBtn);
        this.scene.tweens.add({
          targets: this.skipTimerBtn,
          scale: 1,
          duration: 100,
          ease: "Sine.easeOut",
        });
      });

    attachTooltipWithAction(
      this.scene,
      this.skipTimerBtn,
      "[Пробел] Начать следующую волну без ожидания",
      () => this.skipPrepPhase(),
      { position: "above-target" },
    );
  }

  public startPrepPhase(seconds: number) {
    // На случай повторного вызова (например, из startGame дважды) —
    // убираем старые таймеры, чтобы не было двух параллельных отсчётов.
    if (this.waveTimerEvent) {
      this.waveTimerEvent.destroy();
      this.waveTimerEvent = null;
    }
    if (this.spawnTimerEvent) {
      this.spawnTimerEvent.destroy();
      this.spawnTimerEvent = null;
    }
    if (this.scene.waveManager.currentWaveIndex === 0) {
      this.madnessMisses = 0;
      this.lastRetributionWave = -10;
      this.victoryDelayRemainingMs = -1;
    }

    this.waveInfoText.setVisible(true);
    this.skipTimerBtn.setVisible(true);

    let timeLeft = seconds;
    this.waveTimerEvent = this.scene.time.addEvent({
      delay: 1000,
      repeat: seconds - 1,
      callback: () => {
        timeLeft--;
        this.waveInfoText.setText(
          `До начала волны ${this.scene.waveManager.currentWaveIndex + 1}/40: ${timeLeft} сек`,
        );
        if (timeLeft <= 0) this.startWave();
      },
    });
    this.waveInfoText.setText(
      `До начала волны ${this.scene.waveManager.currentWaveIndex + 1}/40: ${timeLeft} сек`,
    );
  }

  public startWave() {
    this.skipTimerBtn.setVisible(false);
    this.scene.waveManager.startWave();

    const currentConfig = this.scene.waveManager.currentWave;
    this.waveInfoText.setText(
      `Волна ${this.scene.waveManager.currentWaveIndex + 1} / ${this.scene.waveManager.totalWaves}`,
    );

    this.currentWaveVariantId = Enemy.getNextVariantForWave(
      currentConfig.enemyType,
      this.scene.waveManager.currentWaveIndex,
    );

    const waveNumber = this.scene.waveManager.currentWaveIndex + 1;
    this.spawnTimerEvent = this.scene.time.addEvent({
      delay: currentConfig.spawnInterval,
      repeat: currentConfig.count - 1,
      callback: () => {
        this.scene.enemyManager.spawnEnemy(
          currentConfig.enemyType,
          this.currentWaveVariantId,
          currentConfig.hpMultiplier * this.scene.difficultyMultiplier,
          waveNumber,
        );
        this.scene.waveManager.spawnedMobsCount++;
      },
    });
  }

  public skipPrepPhase() {
    if (this.scene.waveManager.state !== "prep") return;
    if (this.waveTimerEvent) {
      this.waveTimerEvent.destroy();
      this.waveTimerEvent = null;
    }
    this.startWave();
  }

  public update(deltaMs: number = 16) {
    if (this.scene.waveManager.state !== "wave") {
      this.victoryDelayRemainingMs = -1;
      return;
    }
    const currentConfig = this.scene.waveManager.currentWave;
    if (
      this.scene.waveManager.spawnedMobsCount === currentConfig.count &&
      !this.scene.enemyManager.hasActiveWaveEnemies()
    ) {
      const isFinalWave =
        this.scene.waveManager.currentWaveIndex ===
        this.scene.waveManager.totalWaves - 1;
      if (isFinalWave) {
        if (this.victoryDelayRemainingMs < 0) {
          this.victoryDelayRemainingMs = 1100;
          return;
        }
        this.victoryDelayRemainingMs -= deltaMs;
        if (this.victoryDelayRemainingMs > 0) return;
        this.victoryDelayRemainingMs = -1;
      }
      this.handleWaveCompletion(currentConfig.postPause);
    }
  }

  private handleWaveCompletion(postPause: number) {
    const scene = this.scene;
    scene.waveManager.nextWave();

    if (
      !scene.achievements.hasEverLostLife &&
      scene.waveManager.currentWaveIndex >= 35
    ) {
      scene.achievements.unlock("impenetrable_wall");
    }

    if (!scene.achievements.baseHasTakenDamage) {
      scene.achievements.wavesPassedWithoutDamage++;
      if (scene.achievements.wavesPassedWithoutDamage >= 15)
        scene.achievements.unlock("armor_piercing");
    }
    scene.achievements.baseHasTakenDamage = false;
    scene.achievements.towersSoldThisWave = 0;

    const passedWave = scene.waveManager.currentWaveIndex;

    scene.economy.addWood(20);
    scene.woodText.setText(`: ${scene.economy.wood}`);

    scene.economy.addGold(passedWave <= 5 ? 200 : 150);
    scene.goldText.setText(`: ${scene.economy.gold}`);

    if (passedWave % 5 === 0) {
      scene.economy.addMedals(1);
      scene.medalsText.setText(`: ${scene.economy.medals}`);
      scene.showNotification("Получена медаль!");
    }

    if (passedWave <= 20) {
      scene.inventory.addItem("ticket", 1);
      scene.showNotification("Счастливый билет получен!");
    }

    for (let y = 0; y < scene.rows; y++) {
      for (let x = 0; x < scene.cols; x++) {
        const entity = scene.builder.grid[y][x];
        if (entity instanceof Crop) {
          scene.inventory.addItem(entity.type, 1);
          entity.wavesAlive++;
          if (entity.wavesAlive >= 2) {
            entity.destroy();
            scene.builder.grid[y][x] = null;
          }
        }
      }
    }

    if (scene.waveManager.isVictory()) {
      const diff = scene.currentDifficultyLevel;
      const isUpToHard =
        diff === "easy" || diff === "normal" || diff === "hard";
      const winCount = scene.isMadnessMode ? (isUpToHard ? 3 : 2) : 1;
      scene.metaProgress.addWin(diff, winCount);
      scene.triggerGameOver(true);
    } else {
      if (
        scene.isMadnessMode &&
        passedWave >= 4 &&
        passedWave - this.lastRetributionWave >= 2
      ) {
        const chance = Math.min(0.65, 0.06 + this.madnessMisses * 0.06);
        if (
          Math.random() < chance &&
          scene.builder.applyDivineRetribution()
        ) {
          this.madnessMisses = 0;
          this.lastRetributionWave = passedWave;
        } else {
          this.madnessMisses++;
        }
      }
      this.startPrepPhase(postPause);
    }
  }
}
