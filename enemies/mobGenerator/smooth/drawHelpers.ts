import type { SpriteDirection } from "../../types/mob";

export const INK = "#19110c";
export const BASELINE_Y = 55;

export interface MobPose {
  frame: number;
  dir: SpriteDirection;
  stride: number; // [-1, 0, 1, 0] по синусу
  swing: number;  // [1, 0, -1, 0] по косинусу
  bob: number;    // вертикальное подпрыгивание [0, -1.8, 0, -1.8]
  wave: number;   // фаза [0..2PI)
}

export function makePose(frame: number, dir: SpriteDirection): MobPose {
  const f = ((frame % 4) + 4) % 4;
  const wave = (f / 4) * Math.PI * 2;
  return {
    frame: f,
    dir,
    stride: Math.sin(wave),
    swing: Math.cos(wave),
    // Лёгкое покачивание корпуса в такт шагу; высокий подъём и инерцию даёт рантайм-физика
    bob: f % 2 === 1 ? -0.9 : 0,
    wave,
  };
}

export function groundShadow(
  _ctx: CanvasRenderingContext2D,
  _x: number,
  _rx: number,
  _ry: number = 3.5,
  _y: number = BASELINE_Y,
  _alpha: number = 0.34,
) {
  // Тень вынесена в отдельный спрайт mob_shadow в EnemyRenderer,
  // чтобы оставаться на земле при прыжках, парении и отклике инерции.
}

export function gradEllipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot: number,
  cTop: string,
  cBot: string,
  stroke: string | null = INK,
  lineW: number = 1.6,
) {
  ctx.save();
  ctx.translate(x, y);
  if (rot !== 0) ctx.rotate(rot);
  const g = ctx.createLinearGradient(0, -ry, 0, ry);
  g.addColorStop(0, cTop);
  g.addColorStop(1, cBot);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2);
  ctx.fill();
  if (stroke && lineW > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW;
    ctx.stroke();
  }
  ctx.restore();
}

export function radCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  cInner: string,
  cOuter: string,
  stroke: string | null = null,
  lineW: number = 1.4,
) {
  ctx.save();
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.08, x, y, r);
  g.addColorStop(0, cInner);
  g.addColorStop(1, cOuter);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  ctx.fill();
  if (stroke && lineW > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW;
    ctx.stroke();
  }
  ctx.restore();
}

export function softGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rgbaCore: string,
  rgbaEdge: string,
) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * 0.08, x, y, r);
  g.addColorStop(0, rgbaCore);
  g.addColorStop(1, rgbaEdge);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function roundBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  cTop: string,
  cBot: string,
  stroke: string | null = INK,
  lineW: number = 1.5,
) {
  ctx.save();
  const rr = Math.min(r, w / 2, h / 2);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, cTop);
  g.addColorStop(1, cBot);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
  ctx.fill();
  if (stroke && lineW > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW;
    ctx.stroke();
  }
  ctx.restore();
}

export function limb(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  fill: string,
  stroke: string = INK,
) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width + 2.4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function bentLimb(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  width: number,
  fill: string,
  stroke: string = INK,
) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width + 2.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();

  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function cloakPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  wTop: number,
  wBot: number,
  h: number,
  sway: number,
  cTop: string,
  cBot: string,
  trimColor?: string,
) {
  ctx.save();
  const g = ctx.createLinearGradient(cx, topY, cx, topY + h);
  g.addColorStop(0, cTop);
  g.addColorStop(1, cBot);
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - wTop / 2, topY);
  ctx.lineTo(cx + wTop / 2, topY);
  ctx.quadraticCurveTo(
    cx + wBot * 0.55 + sway * 0.4,
    topY + h * 0.55,
    cx + wBot / 2 + sway,
    topY + h,
  );
  ctx.quadraticCurveTo(
    cx + sway * 0.5,
    topY + h + 2.5,
    cx - wBot / 2 + sway,
    topY + h,
  );
  ctx.quadraticCurveTo(
    cx - wBot * 0.55 + sway * 0.4,
    topY + h * 0.55,
    cx - wTop / 2,
    topY,
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (trimColor) {
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - wBot / 2 + 1 + sway, topY + h - 1.5);
    ctx.quadraticCurveTo(
      cx + sway * 0.5,
      topY + h + 1,
      cx + wBot / 2 - 1 + sway,
      topY + h - 1.5,
    );
    ctx.stroke();
  }
  ctx.restore();
}

export function polyPath(
  ctx: CanvasRenderingContext2D,
  pts: readonly [number, number][],
  fill: string,
  stroke: string | null = INK,
  lineW: number = 1.5,
) {
  if (pts.length < 3) return;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fill();
  if (stroke && lineW > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  ctx.restore();
}

export function curvedHorn(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tipX: number,
  tipY: number,
  ctrlX: number,
  ctrlY: number,
  baseW: number,
  fill: string,
) {
  ctx.save();
  const dx = tipX - x;
  const dy = tipY - y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * (baseW * 0.5);
  const ny = (dx / len) * (baseW * 0.5);

  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x - nx, y - ny);
  ctx.quadraticCurveTo(ctrlX - nx * 0.4, ctrlY - ny * 0.4, tipX, tipY);
  ctx.quadraticCurveTo(ctrlX + nx * 0.4, ctrlY + ny * 0.4, x + nx, y + ny);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function wingShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flipX: number,
  span: number,
  height: number,
  flap: number,
  frameCol: string,
  memCol: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, 1);
  ctx.rotate(flap * 0.16);
  ctx.fillStyle = memCol;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(span * 0.55, -height * 1.15, span, -height * 0.55);
  ctx.quadraticCurveTo(span * 0.72, -height * 0.1, span * 0.85, height * 0.25);
  ctx.quadraticCurveTo(span * 0.45, height * 0.05, span * 0.45, height * 0.4);
  ctx.quadraticCurveTo(span * 0.2, height * 0.15, 0, height * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Костяные рёбра перепонки
  ctx.strokeStyle = frameCol;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(span * 0.55, -height * 0.9, span, -height * 0.52);
  ctx.moveTo(span * 0.35, -height * 0.22);
  ctx.lineTo(span * 0.8, height * 0.2);
  ctx.stroke();
  ctx.restore();
}

export function crystalShard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  angle: number,
  cLight: string,
  cDark: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, cLight);
  g.addColorStop(1, cDark);
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, -h / 2);
  ctx.lineTo(w / 2, -h * 0.12);
  ctx.lineTo(w * 0.38, h / 2);
  ctx.lineTo(-w * 0.38, h / 2);
  ctx.lineTo(-w / 2, -h * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.15, -h * 0.35);
  ctx.lineTo(-w * 0.15, h * 0.25);
  ctx.stroke();
  ctx.restore();
}

export function eyeDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  shine: boolean = true,
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (shine) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.3, Math.max(0.6, r * 0.35), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function specHighlight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot: number = -0.35,
  alpha: number = 0.45,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStaff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  ang: number,
  woodCol: string,
  orbCore: string,
  orbEdge: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, len * 0.45);
  ctx.lineTo(0, -len * 0.55);
  ctx.stroke();

  ctx.strokeStyle = woodCol;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(0, len * 0.45);
  ctx.lineTo(0, -len * 0.55);
  ctx.stroke();

  softGlow(ctx, 0, -len * 0.62, 6.5, orbCore, "rgba(0,0,0,0)");
  radCircle(ctx, 0, -len * 0.62, 3.4, orbCore, orbEdge, INK, 1.2);
  ctx.restore();
}

export function drawSword(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  ang: number,
  bladeTop: string,
  bladeBot: string,
  hiltCol: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const g = ctx.createLinearGradient(-2, 0, 2, -len);
  g.addColorStop(0, bladeBot);
  g.addColorStop(1, bladeTop);
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-2.1, 0);
  ctx.lineTo(-1.8, -len + 4);
  ctx.lineTo(0, -len);
  ctx.lineTo(1.8, -len + 4);
  ctx.lineTo(2.1, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Гарда и рукоять
  roundBox(ctx, -4.5, -1, 9, 2.8, 1, hiltCol, "#78350f", INK, 1.1);
  roundBox(ctx, -1.3, 1.5, 2.6, 5, 1, "#78350f", "#451a03", INK, 1.0);
  ctx.restore();
}

export function drawShield(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rimCol: string,
  bodyTop: string,
  bodyBot: string,
  emblemCol?: string,
) {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createLinearGradient(0, -ry, 0, ry);
  g.addColorStop(0, bodyTop);
  g.addColorStop(1, bodyBot);
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-rx, -ry * 0.75);
  ctx.lineTo(rx, -ry * 0.75);
  ctx.lineTo(rx * 0.92, ry * 0.25);
  ctx.quadraticCurveTo(0, ry * 1.15, 0, ry * 1.15);
  ctx.quadraticCurveTo(-rx * 0.92, ry * 0.25, -rx, -ry * 0.75);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = rimCol;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  if (emblemCol) {
    ctx.fillStyle = emblemCol;
    ctx.beginPath();
    ctx.arc(0, -ry * 0.1, rx * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
