import Phaser from "phaser";
import type { CharacterSpriteSheet } from "./spriteSheet";

export function createCharacterTexture(
  scene: Phaser.Scene,
  key: string,
  sheet: CharacterSpriteSheet,
): Phaser.Textures.Texture {
  const existing = scene.textures.exists(key) ? scene.textures.get(key) : null;
  if (existing) return existing;

  const canvasTexture = scene.textures.createCanvas(
    key,
    sheet.width,
    sheet.height,
  );
  if (!canvasTexture) {
    throw new Error(`Unable to create canvas texture "${key}"`);
  }

  const ctx = canvasTexture.getContext();
  const imageData = ctx.createImageData(sheet.width, sheet.height);
  imageData.data.set(sheet.data);
  ctx.putImageData(imageData, 0, 0);
  canvasTexture.refresh();

  const texture = scene.textures.addSpriteSheet(key, canvasTexture, {
    frameWidth: sheet.frameWidth,
    frameHeight: sheet.frameHeight,
    startFrame: 0,
    endFrame: sheet.frames.length - 1,
  });

  if (!texture) {
    throw new Error(`Unable to register sprite sheet frames for "${key}"`);
  }

  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return texture;
}
