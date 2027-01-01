import * as Phaser from "phaser";
import { drawSmoothMobFrame } from "./smooth";
// Откат к старой пиксель-арт графике: раскомментировать строку ниже и заменить drawSmoothMobFrame на drawMobFrame
// import { drawMobFrame } from "./legacy/mobDrawers";

export const FRAME_SIZE = 80;
export const LOGICAL_FRAME_SIZE = 64;
export const FRAME_COUNT = 4;
export const MOBS_ATLAS_KEY = "mobs_atlas";

export const STUDIO_MOB_IDS = Array.from({ length: 44 }, (_, i) => i + 1);

type Direction = "front" | "side" | "back";

const DIRECTIONS: Direction[] = ["side", "front", "back"];
const DIR_TO_IDX: Record<Direction, number> = { side: 0, front: 1, back: 2 };
const STRIPS_PER_ROW = 6; // 6 * (4 * 80) = 1920px <= 2048px

// Плоский кэш кадров [mobId][dirIdx][frameIdx] для быстрой смены кадра без аллокаций строк в update()
const mobFrameCache: Array<Array<Array<Phaser.Textures.Frame | null>>> = [];

export function getMobFrame(
  mobId: number,
  direction: Direction,
  frameIdx: number,
): Phaser.Textures.Frame | null {
  const byMob = mobFrameCache[mobId];
  if (!byMob) return null;
  const byDir = byMob[DIR_TO_IDX[direction]];
  if (!byDir) return null;
  return byDir[frameIdx] ?? null;
}

export function registerMobTextures(scene: Phaser.Scene) {
  if (scene.textures.exists(MOBS_ATLAS_KEY)) return;
  const t0 = performance.now();

  const totalStrips = STUDIO_MOB_IDS.length * DIRECTIONS.length; // 132
  const rows = Math.ceil(totalStrips / STRIPS_PER_ROW); // 22
  const atlasW = STRIPS_PER_ROW * FRAME_SIZE * FRAME_COUNT; // 1920
  const atlasH = rows * FRAME_SIZE; // 1760

  const atlasTex = scene.textures.createCanvas(MOBS_ATLAS_KEY, atlasW, atlasH);
  if (!atlasTex) {
    console.error("[MobTextures] Failed to create mobs_atlas CanvasTexture");
    return;
  }

  const atlasCtx = atlasTex.getContext();
  atlasCtx.imageSmoothingEnabled = true;
  atlasCtx.imageSmoothingQuality = "high";
  atlasCtx.clearRect(0, 0, atlasW, atlasH);

  const scratch = document.createElement("canvas");
  scratch.width = FRAME_SIZE;
  scratch.height = FRAME_SIZE;
  const scratchCtx = scratch.getContext("2d");
  if (!scratchCtx) return;
  scratchCtx.imageSmoothingEnabled = true;
  scratchCtx.imageSmoothingQuality = "high";
  const scale = FRAME_SIZE / LOGICAL_FRAME_SIZE;
  scratchCtx.setTransform(scale, 0, 0, scale, 0, 0);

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
          drawSmoothMobFrame(scratchCtx, mobId, frame, { clear: true, direction });
          const fx = baseX + frame * FRAME_SIZE;
          atlasCtx.drawImage(scratch, fx, baseY);
          const texFrame = atlasTex.add(
            `${key}_${frame}`,
            0,
            fx,
            baseY,
            FRAME_SIZE,
            FRAME_SIZE,
          );
          if (!mobFrameCache[mobId]) mobFrameCache[mobId] = [[], [], []];
          mobFrameCache[mobId][DIR_TO_IDX[direction]][frame] = texFrame;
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
  atlasTex.setFilter(Phaser.Textures.FilterMode.LINEAR);
  const elapsedMs = (performance.now() - t0).toFixed(1);
  console.log(
    `[MobTextures] Packed ${created} strips (${failed} failed) into ${MOBS_ATLAS_KEY} (${atlasW}x${atlasH}) in ${elapsedMs}ms`,
  );
}
