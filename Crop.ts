import * as Phaser from "phaser";
import type { CropType } from "./economy";
import { FX_ATLAS_KEY } from "./fxAtlas";

export class Crop {
  public type: CropType;
  public wavesAlive: number = 0;
  public isCrop: boolean = true;
  public get centerY(): number {
    return this.container.y;
  }

  private container: Phaser.GameObjects.Container;
  private auraImage: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    col: number,
    row: number,
    type: CropType,
    cellSize: number,
  ) {
    this.type = type;

    this.auraImage = scene.add
      .image(0, 10, FX_ATLAS_KEY, "crop_aura_sel")
      .setVisible(false);

    const cropImage = scene.add.image(0, 0, type);
    cropImage.setOrigin(0.5);

    const maxDim = Math.max(cropImage.width, cropImage.height);
    if (maxDim > 0) {
      const targetSize = cellSize + 2;
      const scale = targetSize / maxDim;
      cropImage.setScale(scale);
    }

    this.container = scene.add.container(
      col * cellSize + cellSize / 2,
      row * cellSize + cellSize / 2,
      [this.auraImage, cropImage],
    );
    this.container.setDepth(4);
  }

  public setSelected(isSelected: boolean) {
    this.auraImage.setVisible(isSelected);
  }

  public destroy() {
    this.container.destroy();
  }
}
