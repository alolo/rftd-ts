import * as Phaser from "phaser";
import { drawMobFrame } from "./mobDrawers";

export const FRAME_SIZE = 64;
export const FRAME_COUNT = 4;
export const MOBS_ATLAS_KEY = "mobs_atlas";

export const STUDIO_MOB_IDS = Array.from({ length: 44 }, (_, i) => i + 1);

type Direction = "front" | "side" | "back";

const DIRECTIONS: Direction[] = ["side", "front", "back"];
const STRIPS_PER_ROW = 8; // 8 * (4 * 64) = 2048px

export function registerMobTextures(scene: Phaser.Scene) {
  if (scene.textures.exists(MOBS_ATLAS_KEY)) return;

  const totalStrips = STUDIO_MOB_IDS.length * DIRECTIONS.length; // 132
  const rows = Math.ceil(totalStrips / STRIPS_PER_ROW); // 17
  const atlasW = STRIPS_PER_ROW * FRAME_SIZE * FRAME_COUNT; // 2048
  const atlasH = rows * FRAME_SIZE; // 1088

  const atlasTex = scene.textures.createCanvas(MOBS_ATLAS_KEY, atlasW, atlasH);
  if (!atlasTex) {
    console.error("[MobTextures] Failed to create mobs_atlas CanvasTexture");
    return;
  }

  const atlasCtx = atlasTex.getContext();
  atlasCtx.imageSmoothingEnabled = false;
  atlasCtx.clearRect(0, 0, atlasW, atlasH);

  const scratch = document.createElement("canvas");
  scratch.width = FRAME_SIZE;
  scratch.height = FRAME_SIZE;
  const scratchCtx = scratch.getContext("2d");
  if (!scratchCtx) return;
  scratchCtx.imageSmoothingEnabled = false;

  let stripIdx = 0;
  let created = 0;
  let failed = 0;

  for (const mobId of STUDIO_MOB_IDS) {
    for (const direction of DIRECTIONS) {
      const col = stripIdx % STRIPS_PER_ROW;
      const row = Math.floor(stripIdx / STRIPS_PER_ROW);
      const baseX = col * FRAME_SIZE * FRAME_COUNT;
      const baseY = row * FRAME_SIZE;
      stripIdx++;

      const key = `mob_${mobId}_${direction}`;
      const animKey = `${key}_walk`;

      try {
        for (let frame = 0; frame < FRAME_COUNT; frame++) {
          drawMobFrame(scratchCtx, mobId, frame, { clear: true, direction });
          const fx = baseX + frame * FRAME_SIZE;
          atlasCtx.drawImage(scratch, fx, baseY);
          atlasTex.add(`${key}_${frame}`, 0, fx, baseY, FRAME_SIZE, FRAME_SIZE);
        }

        if (!scene.anims.exists(animKey)) {
          scene.anims.create({
            key: animKey,
            frames: [0, 1, 2, 3].map((i) => ({
              key: MOBS_ATLAS_KEY,
              frame: `${key}_${i}`,
            })),
            frameRate: 8,
            repeat: -1,
          });
        }
        created++;
      } catch (e) {
        failed++;
        console.error(`[MobTextures] FAILED ${mobId}_${direction}:`, e);
      }
    }
  }

  atlasTex.refresh();
  console.log(
    `[MobTextures] Packed ${created} strips (${failed} failed) into ${MOBS_ATLAS_KEY} (${atlasW}x${atlasH})`,
  );
}
