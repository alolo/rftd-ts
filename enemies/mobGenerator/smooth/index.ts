import type { SpriteDirection } from "../../types/mob";
import { makePose } from "./drawHelpers";
import { drawTier1Smooth } from "./drawTier1Smooth";
import { drawTier2Smooth } from "./drawTier2Smooth";
import { drawTier3Smooth } from "./drawTier3Smooth";
import { drawTier4Smooth } from "./drawTier4Smooth";
import { drawMiniBossSmooth } from "./drawMiniBossSmooth";

export interface SmoothDrawOptions {
  clear?: boolean;
  direction?: SpriteDirection;
}

/** Единая точка отрисовки сглаженных фэнтези-мобов в логической сетке 64×64. */
export function drawSmoothMobFrame(
  ctx: CanvasRenderingContext2D,
  mobId: number,
  frame: number,
  options: SmoothDrawOptions = {},
) {
  const { clear = true, direction = "front" } = options;
  if (clear) {
    ctx.clearRect(0, 0, 64, 64);
  }

  const pose = makePose(frame, direction);

  if (mobId >= 1 && mobId <= 10) {
    drawTier1Smooth(ctx, mobId, pose);
  } else if (mobId >= 11 && mobId <= 20) {
    drawTier2Smooth(ctx, mobId, pose);
  } else if (mobId >= 21 && mobId <= 30) {
    drawTier3Smooth(ctx, mobId, pose);
  } else if (mobId >= 31 && mobId <= 40) {
    drawTier4Smooth(ctx, mobId, pose);
  } else {
    drawMiniBossSmooth(ctx, mobId, pose);
  }
}
