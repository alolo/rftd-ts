import Phaser from "phaser";
import type { CharacterSpriteSheet } from "./spriteSheet";

/**
 * Uploads the rasterised sprite sheet into a Phaser CanvasTexture and slices
 * it into uniformly sized frames (frame index = row * columns + column).
 *
 * Returns the texture; calling it twice for the same key is a safe no-op.
 */
export function createCharacterTexture(
  scene: Phaser.Scene,
  key: string,
  sheet: CharacterSpriteSheet,
): Phaser.Textures.Texture {
  const existing = scene.textures.exists(key) ? scene.textures.get(key) : null;
  if (existing) return existing;

  const canvasTexture = scene.textures.createCanvas(key, sheet.width, sheet.height);
  if (!canvasTexture) {
    throw new Error(`Unable to create canvas texture "${key}"`);
  }

  const ctx = canvasTexture.getContext();
  const imageData = ctx.createImageData(sheet.width, sheet.height);
  imageData.data.set(sheet.data);
  ctx.putImageData(imageData, 0, 0);
  canvasTexture.refresh(); // push the pixels to the GPU (WebGL) / mark dirty (Canvas)

  // Slice the canvas texture into numbered frames – precise width/height per frame.
  const texture = scene.textures.addSpriteSheet(key, canvasTexture, {
    frameWidth: sheet.frameWidth,
    frameHeight: sheet.frameHeight,
    startFrame: 0,
    endFrame: sheet.frames.length - 1,
  });

  if (!texture) {
    throw new Error(`Unable to register sprite sheet frames for "${key}"`);
  }

  // Crisp nearest-neighbour sampling for pixel art.
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return texture;
}
