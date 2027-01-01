import * as Phaser from "phaser";
import type { MainScene } from "./main";
import { Tower } from "./tower";
import { MINI_BOSS_SPECS } from "./enemies/EnemyConfig";
import { FX_ATLAS_KEY } from "./fxAtlas";
import { attachTooltipWithAction } from "./tooltip";
import { createCurvedTitle } from "./ui/CurvedTitle";

interface MiniBossSlotVisual {
  index: number;
  icon: Phaser.GameObjects.Image;
  shade: Phaser.GameObjects.Image;
  statusText: Phaser.GameObjects.Text;
  lastKey: string;
}

export class Market {
  public container!: Phaser.GameObjects.Container;

  private readonly UI_SCALE = 1.3;
  private readonly MENU_WIDTH = Math.round(512 * 1.3);
  private readonly MENU_HEIGHT = Math.round(396 * 1.3);
  private readonly MENU_BOTTOM_MARGIN = 20;
  private miniBossVisuals: MiniBossSlotVisual[] = [];
  private seedUpgradeBadges: Record<number, Phaser.GameObjects.Text> = {};

  constructor(private scene: MainScene) {
    this.createUI();
  }

  private createUI() {
    const x = this.scene.scale.width / 2;
    const y =
      this.scene.scale.height - this.MENU_HEIGHT / 2 - this.MENU_BOTTOM_MARGIN;

    this.container = this.scene.add
      .container(x, y)
      .setDepth(300)
      .setVisible(false);

    // Блокировщик кликов (нижний слой)
    const marketBlocker = this.scene.add
      .zone(
        -this.MENU_WIDTH / 2,
        -this.MENU_HEIGHT / 2,
        this.MENU_WIDTH,
        this.MENU_HEIGHT,
      )
      .setOrigin(0, 0)
      .setInteractive()
      .on(
        "pointerdown",
        (
          p: Phaser.Input.Pointer,
          x: number,
          y: number,
          e: Phaser.Types.Input.EventData,
        ) => e.stopPropagation(),
      );

    // Фон — деревянная панель через nineslice (+30%)
    const bgCorner = Math.round(70 * this.UI_SCALE);
    const bg = this.scene.add.nineslice(
      0,
      0,
      "ui_v2",
      "woodButtonClear",
      this.MENU_WIDTH,
      this.MENU_HEIGHT,
      bgCorner,
      bgCorner,
      bgCorner,
      bgCorner,
    );

    // Баннер-заголовок (+30%)
    const banner = this.scene.add.image(
      0,
      -this.MENU_HEIGHT / 2 + Math.round(10 * this.UI_SCALE),
      "ui_v2",
      "greenBanner1",
    );
    banner.setScale(0.55 * this.UI_SCALE);

    const title = createCurvedTitle(
      this.scene,
      0,
      -this.MENU_HEIGHT / 2 + Math.round(17 * this.UI_SCALE),
      "МАГАЗИН УЛУЧШЕНИЙ",
      Math.round(800 * this.UI_SCALE),
      0.3,
      false,
      `${Math.round(18 * this.UI_SCALE)}px`,
      "#ffffff",
      "#1f3d1f",
      5,
    );

    // Кнопка закрытия (+30%)
    const closeSize = Math.round(36 * this.UI_SCALE);
    const btnClose = this.scene.add
      .image(
        this.MENU_WIDTH / 2 - Math.round(7 * this.UI_SCALE),
        -this.MENU_HEIGHT / 2 + Math.round(7 * this.UI_SCALE),
        "ui_v2",
        "squareButtonWoodClose",
      )
      .setDisplaySize(closeSize, closeSize)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.hide())
      .on("pointerover", () => btnClose.setTint(0xdddddd))
      .on("pointerout", () => btnClose.clearTint());

    this.container.add([marketBlocker, bg, banner, title, btnClose]);

    const cols = 4;
    const rows = 5;
    const cellSize = Math.round(48 * this.UI_SCALE);
    const spacingX = Math.round(90 * this.UI_SCALE);
    const spacingY = Math.round(54 * this.UI_SCALE);
    const startX = -((cols - 1) * spacingX) / 2;
    const startY = -((rows - 1) * spacingY) / 2 + Math.round(12 * this.UI_SCALE);

    const allSlotBg = this.scene.add.graphics();
    const slotFrames: Phaser.GameObjects.Image[] = [];
    const icons: Phaser.GameObjects.Image[] = [];
    const overlays: Phaser.GameObjects.GameObject[] = [];
    const zones: Phaser.GameObjects.Zone[] = [];

    const itemFrames: (string | null)[] = [
      "attackNormal",
      "attackPiercing",
      "attackSiege",
      "attackMagic",
      "attackHeroic",
      "attackLight",
      "attackDark",
      null,
      "ticket",
      "seed_icon_speed",
      "seed_icon_dmg",
      "seed_icon_slow",
      "priceUp",
      "attackUp",
      "couponDiscount",
      "couponReroll",
      "mb_icon_1",
      "mb_icon_2",
      "mb_icon_3",
      "mb_icon_4",
    ];

    for (let i = 0; i < 20; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const slotX = startX + col * spacingX;
      const slotY = startY + row * spacingY;

      allSlotBg.fillStyle(0x2a1a0a, 0.7);
      allSlotBg.fillRoundedRect(
        slotX - cellSize / 2,
        slotY - cellSize / 2,
        cellSize,
        cellSize,
        6,
      );
      allSlotBg.lineStyle(2, 0x8a5a2a, 0.9);
      allSlotBg.strokeRoundedRect(
        slotX - cellSize / 2,
        slotY - cellSize / 2,
        cellSize,
        cellSize,
        6,
      );

      const slotFrame = this.scene.add
        .image(slotX, slotY, "ui_v2", "squareButtonWoodWithoutBg")
        .setDisplaySize(cellSize + 3, cellSize + 3);
      slotFrames.push(slotFrame);

      const frameName = itemFrames[i];
      if (frameName) {
        const isFxAtlasSlot = i >= 16 || (i >= 9 && i <= 11);
        const isMiniBossSlot = i >= 16;
        const texKey = isFxAtlasSlot ? FX_ATLAS_KEY : "icon";
        const iconImg = this.scene.add.image(slotX, slotY, texKey, frameName);

        const frame = this.scene.textures.getFrame(texKey, frameName);
        const maxDim = frame ? Math.max(frame.width, frame.height) : 128;
        const targetIconPx = isFxAtlasSlot
          ? Math.round(44 * this.UI_SCALE)
          : Math.round(40 * this.UI_SCALE);
        const baseScale = targetIconPx / maxDim;

        iconImg.setScale(baseScale);
        iconImg.setData("baseScale", baseScale);
        icons.push(iconImg);

        if (i >= 9 && i <= 11) {
          const lvlBadge = this.scene.add
            .text(
              slotX + cellSize / 2 - 3,
              slotY + cellSize / 2 - 1,
              "0/3",
              {
                fontSize: `${Math.round(11 * this.UI_SCALE)}px`,
                color: "#ffd54f",
                fontStyle: "bold",
                stroke: "#000000",
                strokeThickness: 3,
              },
            )
            .setOrigin(1, 1);
          overlays.push(lvlBadge);
          this.seedUpgradeBadges[i] = lvlBadge;
        }

        if (isMiniBossSlot) {
          const mbIndex = i - 16;
          const spec = MINI_BOSS_SPECS[mbIndex];
          const rewardBadge = this.scene.add
            .text(
              slotX + cellSize / 2 - 3,
              slotY + cellSize / 2 - 1,
              `+${spec.seedReward}`,
              {
                fontSize: `${Math.round(11 * this.UI_SCALE)}px`,
                color: "#8aff8a",
                fontStyle: "bold",
                stroke: "#000000",
                strokeThickness: 3,
              },
            )
            .setOrigin(1, 1);

          const shade = this.scene.add
            .image(slotX, slotY, FX_ATLAS_KEY, "white_px")
            .setDisplaySize(cellSize - 4, cellSize - 4)
            .setTint(0x000000)
            .setAlpha(0.68)
            .setVisible(false);

          const statusText = this.scene.add
            .text(slotX, slotY, "", {
              fontSize: `${Math.round(13 * this.UI_SCALE)}px`,
              color: "#ffd54f",
              fontStyle: "bold",
              stroke: "#000000",
              strokeThickness: 4,
              align: "center",
            })
            .setOrigin(0.5)
            .setVisible(false);

          overlays.push(rewardBadge, shade, statusText);
          this.miniBossVisuals.push({
            index: mbIndex,
            icon: iconImg,
            shade,
            statusText,
            lastKey: "",
          });
        }

        const zone = this.setupMarketItem(
          i,
          slotX,
          slotY,
          cellSize,
          iconImg,
          slotFrame,
        );
        zones.push(zone);
      }
    }
    this.container.add(allSlotBg);
    this.container.add(slotFrames);
    this.container.add(icons);
    this.container.add(overlays);
    this.container.add(zones);
  }

  private setupMarketItem(
    index: number,
    x: number,
    y: number,
    size: number,
    iconElement: Phaser.GameObjects.Image,
    slotFrame: Phaser.GameObjects.Image,
  ): Phaser.GameObjects.Zone {
    const zone = this.scene.add
      .zone(x, y, size, size)
      .setInteractive({ useHandCursor: true });

    let getTooltip = () => "";
    let buyAction = () => {};

    const baseScale = iconElement.getData("baseScale") as number;

    if (index >= 0 && index <= 6) {
      const dmgType = index + 1;
      getTooltip = () => {
        const level = this.scene.economy.damageUpgrades[dmgType];
        const cost = 120 + level * 60;
        const typeName = Tower.DAMAGE_TYPES[dmgType];
        return `Улучшение урона: ${typeName}\nУровень: ${level}/20 (+${level * 15}%)\nЦена: ${level >= 20 ? "МАКСИМУМ" : cost + " золота"}`;
      };
      buyAction = () => {
        const level = this.scene.economy.damageUpgrades[dmgType];
        const cost = 120 + level * 60;
        if (level < 20 && this.scene.economy.spendGold(cost)) {
          this.scene.economy.damageUpgrades[dmgType]++;
          this.scene.goldText.setText(`: ${this.scene.economy.gold}`);
          this.scene.showNotification(
            `Урон ${Tower.DAMAGE_TYPES[dmgType]} повышен!`,
          );
          this.scene.builder.updateAllAuras();
        } else if (level >= 20)
          this.scene.showNotification("Максимальный уровень!");
        else this.scene.showNotification("Недостаточно золота!");
      };
    } else if (index === 8) {
      getTooltip = () =>
        `Счастливый билет\nДает 1 попытку в рулетке\nЦена: 40 семян`;
      buyAction = () => {
        if (this.scene.economy.spendWood(40)) {
          this.scene.inventory.addItem("ticket", 1);
          this.scene.woodText.setText(`: ${this.scene.economy.wood}`);
          this.scene.showNotification("Счастливый билет куплен!");
        } else this.scene.showNotification("Недостаточно семян!");
      };
    } else if (index === 9) {
      getTooltip = () => {
        const lvl = this.scene.economy.seedAttackSpeedLevel;
        return (
          `Скорость атаки ВСЕХ башен +10%\n` +
          `Уровень: ${lvl}/3 (+${lvl * 10}%)\n` +
          `Цена: ${lvl >= 3 ? "МАКСИМУМ" : "50 семян"}`
        );
      };
      buyAction = () => {
        const lvl = this.scene.economy.seedAttackSpeedLevel;
        if (lvl >= 3) {
          this.scene.showNotification("Максимальный уровень!");
        } else if (this.scene.economy.spendWood(50)) {
          this.scene.economy.seedAttackSpeedLevel++;
          this.scene.woodText.setText(`: ${this.scene.economy.wood}`);
          this.updateSeedUpgradeUI();
          this.scene.builder.updateAllAuras();
          this.scene.showNotification("Скорость атаки башен повышена!");
        } else this.scene.showNotification("Недостаточно семян!");
      };
    } else if (index === 10) {
      getTooltip = () => {
        const lvl = this.scene.economy.seedDamageLevel;
        return (
          `Сила атаки ВСЕХ башен +10%\n` +
          `Уровень: ${lvl}/3 (+${lvl * 10}%)\n` +
          `Цена: ${lvl >= 3 ? "МАКСИМУМ" : "50 семян"}`
        );
      };
      buyAction = () => {
        const lvl = this.scene.economy.seedDamageLevel;
        if (lvl >= 3) {
          this.scene.showNotification("Максимальный уровень!");
        } else if (this.scene.economy.spendWood(50)) {
          this.scene.economy.seedDamageLevel++;
          this.scene.woodText.setText(`: ${this.scene.economy.wood}`);
          this.updateSeedUpgradeUI();
          this.scene.builder.updateAllAuras();
          this.scene.showNotification("Сила атаки башен повышена!");
        } else this.scene.showNotification("Недостаточно семян!");
      };
    } else if (index === 11) {
      getTooltip = () => {
        const lvl = this.scene.economy.seedEnemySlowLevel;
        return (
          `Замедление мобов -5% (кроме иммунных)\n` +
          `Уровень: ${lvl}/3 (-${lvl * 5}% к скорости)\n` +
          `Цена: ${lvl >= 3 ? "МАКСИМУМ" : "50 семян"}`
        );
      };
      buyAction = () => {
        const lvl = this.scene.economy.seedEnemySlowLevel;
        if (lvl >= 3) {
          this.scene.showNotification("Максимальный уровень!");
        } else if (this.scene.economy.spendWood(50)) {
          this.scene.economy.seedEnemySlowLevel++;
          this.scene.woodText.setText(`: ${this.scene.economy.wood}`);
          this.updateSeedUpgradeUI();
          this.scene.showNotification("Замедление мобов усилено!");
        } else this.scene.showNotification("Недостаточно семян!");
      };
    } else if (index === 12) {
      getTooltip = () =>
        `+20% к базовой цене всех овощей\nКуплено: ${Math.round((this.scene.economy.cropPriceBonus - 1) * 5)} раз\nЦена: 1 медаль`;
      buyAction = () => {
        if (this.scene.economy.spendMedals(1)) {
          this.scene.economy.cropPriceBonus += 0.2;
          this.scene.medalsText.setText(`: ${this.scene.economy.medals}`);
          this.scene.economy.updateMarketPrices();
          this.scene.updateMarketUI();
          this.scene.showNotification("Цены на овощи повышены!");
        } else this.scene.showNotification("Недостаточно медалей!");
      };
    } else if (index === 13) {
      getTooltip = () =>
        `+10% к атаке ВСЕХ башен\nКуплено: ${Math.round(this.scene.economy.globalDamageBuff * 10)} раз\nЦена: 1 медаль`;
      buyAction = () => {
        if (this.scene.economy.spendMedals(1)) {
          this.scene.economy.globalDamageBuff += 0.1;
          this.scene.medalsText.setText(`: ${this.scene.economy.medals}`);
          this.scene.showNotification("Глобальная атака повышена!");
          this.scene.builder.updateAllAuras();
        } else this.scene.showNotification("Недостаточно медалей!");
      };
    } else if (index === 14) {
      getTooltip = () =>
        `Скидка 100% на дорогую башню\nВ инвентаре: ${this.scene.inventory.getItemCount("coupon")} шт.\nЦена: 1 медаль`;
      buyAction = () => {
        if (this.scene.economy.spendMedals(1)) {
          this.scene.inventory.addItem("coupon", 1);
          this.scene.medalsText.setText(`: ${this.scene.economy.medals}`);
          this.scene.showNotification("Купон получен!");
        } else this.scene.showNotification("Недостаточно медалей!");
      };
    } else if (index === 15) {
      getTooltip = () =>
        `Замена башни 6 ур на другую\nДает 2 заряда в инвентарь\nЦена: 1 медаль`;
      buyAction = () => {
        if (this.scene.economy.spendMedals(1)) {
          this.scene.inventory.addItem("reroll", 2);
          this.scene.medalsText.setText(`: ${this.scene.economy.medals}`);
          this.scene.showNotification("Заряды замены получены!");
        } else this.scene.showNotification("Недостаточно медалей!");
      };
    } else if (index >= 16 && index <= 19) {
      const mbIdx = index - 16;
      const spec = MINI_BOSS_SPECS[mbIdx];
      getTooltip = () => {
        const hp = this.scene.enemyManager.getMiniBossMaxHp(mbIdx);
        const currentWave = this.scene.enemyManager.getCurrentUnlockWave();
        const cdMs = this.scene.enemyManager.miniBossCooldowns[mbIdx] || 0;
        const kills = this.scene.enemyManager.miniBossKills[mbIdx] || 0;
        let statusLine = "Готов к вызову (бесплатно)!";
        if (currentWave < spec.unlockWave) {
          statusLine = `Закрыто: доступен с ${spec.unlockWave}-й волны`;
        } else if (cdMs > 0) {
          statusLine = `Перезарядка: ${this.formatCooldown(cdMs)}`;
        }
        return (
          `Мини-босс: ${spec.name}\n` +
          `ХП: ${hp.toLocaleString("ru-RU")} · Награда: ${spec.seedReward} семян\n` +
          `Убито за игру: ${kills} · КД: ${spec.cooldownSec} сек\n` +
          `Пропуск к базе: -5 жизней\n` +
          statusLine
        );
      };
      buyAction = () => {
        this.scene.enemyManager.trySpawnMiniBoss(mbIdx);
      };
    }

    attachTooltipWithAction(
      this.scene,
      zone,
      getTooltip,
      () => {
        buyAction();
        this.scene.tweens.killTweensOf(iconElement);
        this.scene.tweens.add({
          targets: iconElement,
          scale: baseScale * 0.9,
          duration: 50,
          yoyo: true,
        });
      },
      { position: "above-target" },
    );

    // Визуальный hover (tint + scale) — независимо от тултипа
    zone.on("pointerover", () => {
      slotFrame.setTint(0xdddddd);
      this.scene.tweens.killTweensOf(iconElement);
      this.scene.tweens.add({
        targets: iconElement,
        scale: baseScale * 1.2,
        duration: 100,
        ease: "Sine.easeOut",
      });
    });
    zone.on("pointerout", () => {
      slotFrame.clearTint();
      this.scene.tweens.killTweensOf(iconElement);
      this.scene.tweens.add({
        targets: iconElement,
        scale: baseScale,
        duration: 100,
        ease: "Sine.easeOut",
      });
    });

    return zone;
  }

  private formatCooldown(ms: number): string {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${String(sec).padStart(2, "0")}`;
  }

  public updateMiniBossUI() {
    if (!this.scene?.enemyManager) return;
    const currentWave = this.scene.enemyManager.getCurrentUnlockWave();

    for (let i = 0; i < this.miniBossVisuals.length; i++) {
      const vis = this.miniBossVisuals[i];
      const spec = MINI_BOSS_SPECS[vis.index];
      const cdMs = this.scene.enemyManager.miniBossCooldowns[vis.index] || 0;

      let key = "ready";
      let text = "";
      let color = "#ffd54f";
      if (currentWave < spec.unlockWave) {
        key = `lock_${spec.unlockWave}`;
        text = `В${spec.unlockWave}`;
        color = "#ff8a80";
      } else if (cdMs > 0) {
        const sec = Math.ceil(cdMs / 1000);
        key = `cd_${sec}`;
        text = this.formatCooldown(cdMs);
        color = "#ffffff";
      }

      if (key === vis.lastKey) continue;
      vis.lastKey = key;

      if (key === "ready") {
        vis.shade.setVisible(false);
        vis.statusText.setVisible(false);
        vis.icon.clearTint();
      } else {
        vis.shade.setVisible(true);
        vis.statusText.setText(text).setColor(color).setVisible(true);
        vis.icon.setTint(0x888888);
      }
    }
  }

  public updateSeedUpgradeUI() {
    if (!this.scene?.economy) return;
    const levels: Record<number, number> = {
      9: this.scene.economy.seedAttackSpeedLevel,
      10: this.scene.economy.seedDamageLevel,
      11: this.scene.economy.seedEnemySlowLevel,
    };
    for (const [slotIdxStr, lvl] of Object.entries(levels)) {
      const badge = this.seedUpgradeBadges[Number(slotIdxStr)];
      if (!badge) continue;
      badge.setText(`${lvl}/3`);
      badge.setColor(lvl >= 3 ? "#8aff8a" : "#ffd54f");
    }
  }

  public show() {
    this.updateSeedUpgradeUI();
    this.updateMiniBossUI();
    this.container.setVisible(true);
  }

  public hide() {
    this.container.setVisible(false);
  }

  public isVisible(): boolean {
    return this.container && this.container.visible;
  }

  public checkClickOutside(pixelX: number, pixelY: number): boolean {
    if (!this.isVisible()) return false;

    const mCenterX = this.scene.scale.width / 2;
    const mCenterY =
      this.scene.scale.height - this.MENU_HEIGHT / 2 - this.MENU_BOTTOM_MARGIN;

    if (
      pixelX < mCenterX - this.MENU_WIDTH / 2 ||
      pixelX > mCenterX + this.MENU_WIDTH / 2 ||
      pixelY < mCenterY - this.MENU_HEIGHT / 2 ||
      pixelY > mCenterY + this.MENU_HEIGHT / 2
    ) {
      this.hide();
    }
    return true;
  }
}
