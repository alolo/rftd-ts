import * as Phaser from "phaser";
import type { MainScene } from "../main";
import { attachTooltipWithAction } from "../tooltip";
import { FX_ATLAS_KEY } from "../fxAtlas";

export class MapBuildingsUI {
  private scene: MainScene;
  private marketAura!: Phaser.GameObjects.Image;
  private informerAura!: Phaser.GameObjects.Image;
  private lastMarketSelected: boolean | null = null;
  private lastInformerSelected: boolean | null = null;

  constructor(scene: MainScene) {
    this.scene = scene;
  }

  public create() {
    this.createMarket();
    this.createInformer();
  }

  public update() {
    if (this.marketAura && this.scene.market) {
      const sel = this.scene.market.isVisible();
      if (sel !== this.lastMarketSelected) {
        this.lastMarketSelected = sel;
        this.marketAura.setFrame(sel ? "bld_aura_1" : "bld_aura_0");
      }
    }
    if (this.informerAura && this.scene.informer) {
      const sel = this.scene.informer.isVisible();
      if (sel !== this.lastInformerSelected) {
        this.lastInformerSelected = sel;
        this.informerAura.setFrame(sel ? "bld_aura_1" : "bld_aura_0");
      }
    }
  }

  private createMarket() {
    const mx = 22.5 * this.scene.CELL_SIZE;
    const my = 6 * this.scene.CELL_SIZE;

    this.marketAura = this.scene.add
      .image(mx + 64, my + 105, FX_ATLAS_KEY, "bld_aura_0");

    const marketImg = this.scene.add.image(mx + 64, my + 128, "market");
    marketImg.setOrigin(0.5, 1);
    marketImg.setDisplaySize(196, 196);

    const mScaleX = marketImg.scaleX;
    const mScaleY = marketImg.scaleY;

    this.scene.add.container(0, 0, [this.marketAura, marketImg]).setDepth(3.8);
    const marketZone = this.scene.add
      .zone(mx, my, 128, 128)
      .setOrigin(0, 0)
      .setInteractive({ useHandCursor: true });

    marketZone.on("pointerover", () => {
      if (this.scene.isPaused || this.scene.isGameOver) return;
      this.scene.tweens.add({
        targets: marketImg,
        scaleX: mScaleX * 1.08,
        scaleY: mScaleY * 1.08,
        duration: 150,
        ease: "Sine.easeOut",
      });
    });

    marketZone.on("pointerout", () => {
      this.scene.tweens.add({
        targets: marketImg,
        scaleX: mScaleX,
        scaleY: mScaleY,
        duration: 150,
        ease: "Sine.easeOut",
      });
    });

    attachTooltipWithAction(
      this.scene,
      marketZone,
      "Магазин улучшений",
      () => {
        if (this.scene.isPaused || this.scene.isGameOver) return;

        this.scene.tweens.add({
          targets: marketImg,
          scaleX: mScaleX * 0.95,
          scaleY: mScaleY * 0.9,
          duration: 60,
          yoyo: true,
        });

        this.scene.openMenu("market");
      },
      { position: "above-target" },
    );
  }

  private createInformer() {
    const ix = 23 * this.scene.CELL_SIZE;
    const iy = 2 * this.scene.CELL_SIZE;

    this.informerAura = this.scene.add
      .image(ix + 32, iy + 60, FX_ATLAS_KEY, "bld_aura_0")
      .setScale(70 / 128);

    const informerImg = this.scene.add.image(ix + 32, iy + 64, "informer");
    informerImg.setOrigin(0.5, 1);
    informerImg.setDisplaySize(112, 112);

    const iScaleX = informerImg.scaleX;
    const iScaleY = informerImg.scaleY;

    this.scene.add
      .container(0, 0, [this.informerAura, informerImg])
      .setDepth(3.8);
    const informerZone = this.scene.add
      .zone(ix, iy, 64, 64)
      .setOrigin(0, 0)
      .setInteractive({ useHandCursor: true });

    informerZone.on("pointerover", () => {
      if (this.scene.isPaused || this.scene.isGameOver) return;
      this.scene.tweens.add({
        targets: informerImg,
        scaleX: iScaleX * 1.15,
        scaleY: iScaleY * 1.15,
        duration: 150,
        ease: "Sine.easeOut",
      });
    });

    informerZone.on("pointerout", () => {
      this.scene.tweens.add({
        targets: informerImg,
        scaleX: iScaleX,
        scaleY: iScaleY,
        duration: 150,
        ease: "Sine.easeOut",
      });
    });

    attachTooltipWithAction(
      this.scene,
      informerZone,
      "Энциклопедия башен",
      () => {
        if (this.scene.isPaused || this.scene.isGameOver) return;

        this.scene.tweens.add({
          targets: informerImg,
          scaleX: iScaleX * 0.9,
          scaleY: iScaleY * 0.9,
          duration: 60,
          yoyo: true,
        });

        this.scene.interaction.closeAllInGameMenus();
        this.scene.informer.show();
      },
      { position: "above-target" },
    );
  }
}
