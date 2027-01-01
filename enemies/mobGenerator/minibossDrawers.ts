import type { SpriteDirection } from "../types/mob.ts";
import {
  PALETTE,
  drawRect,
  drawPixel,
  drawOutlineRect,
  drawGroundShadow,
} from "./palette";

const P_OUT = PALETTE.outlineDark;

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  drawRect(ctx, Math.round(x), Math.round(y), Math.round(w), Math.round(h), color);
}

/**
 * 41. Пингвин — пухлый императорский пингвин с ледяным хохолком, оранжевым клювом и перевалкой.
 */
function drawPenguin(
  ctx: CanvasRenderingContext2D,
  frame: number,
  dir: SpriteDirection,
) {
  const stepCycle = [0, 1, 0, -1][frame];
  const bob = Math.abs(stepCycle) * -1;
  const cx = 32 + (dir === "front" || dir === "back" ? stepCycle : 0);
  const cy = 36 + bob;

  drawGroundShadow(ctx, 32, 13, 3.5, 56, 0.36);

  // Оранжевые лапки (шаг по очереди)
  const leftFootY = 52 + (frame === 1 ? -2 : 0);
  const rightFootY = 52 + (frame === 3 ? -2 : 0);
  if (dir === "side") {
    drawOutlineRect(ctx, 27 + stepCycle * 2, leftFootY, 9, 4, "#f97316", P_OUT);
    drawOutlineRect(ctx, 31 - stepCycle * 2, rightFootY, 10, 4, "#fb923c", P_OUT);
  } else {
    drawOutlineRect(ctx, cx - 10, leftFootY, 7, 4, "#f97316", P_OUT);
    drawOutlineRect(ctx, cx + 3, rightFootY, 7, 4, "#f97316", P_OUT);
  }

  // Тёмно-синее/графитовое тело с чётким контуром
  const bodyW = dir === "side" ? 22 : 26;
  const bodyX = cx - Math.floor(bodyW / 2);
  drawOutlineRect(ctx, bodyX, cy - 10, bodyW, 24, "#1e293b", P_OUT);
  // Закругление макушки и плеч
  px(ctx, bodyX + 3, cy - 13, bodyW - 6, 4, P_OUT);
  px(ctx, bodyX + 4, cy - 12, bodyW - 8, 4, "#334155");
  // Спинной отблеск
  px(ctx, bodyX + 3, cy - 8, bodyW - 6, 18, "#1e293b");
  px(ctx, bodyX + 5, cy - 10, 6, 3, "#475569");

  // Ледяной хохолок-корона сверху
  px(ctx, cx - 4, cy - 16, 8, 4, "#38bdf8");
  px(ctx, cx - 2, cy - 18, 4, 3, "#bae6fd");
  drawPixel(ctx, cx - 1, cy - 18, "#ffffff");

  if (dir === "front") {
    // Белое пухлое брюшко
    drawOutlineRect(ctx, cx - 8, cy - 2, 16, 15, "#f8fafc", "#94a3b8");
    px(ctx, cx - 6, cy, 12, 11, "#ffffff");
    // Мордочка (белые щёчки)
    px(ctx, cx - 8, cy - 9, 6, 5, "#ffffff");
    px(ctx, cx + 2, cy - 9, 6, 5, "#ffffff");
    // Глаза
    px(ctx, cx - 6, cy - 8, 2, 3, P_OUT);
    px(ctx, cx + 4, cy - 8, 2, 3, P_OUT);
    drawPixel(ctx, cx - 6, cy - 8, "#ffffff");
    drawPixel(ctx, cx + 4, cy - 8, "#ffffff");
    // Золотой оранжевый клюв
    drawOutlineRect(ctx, cx - 3, cy - 6, 6, 4, "#f97316", "#9a3412");
    px(ctx, cx - 1, cy - 5, 2, 1, "#fde047");
    // Крылья-ласты по бокам
    const wingY = cy - 4 + (frame % 2);
    drawOutlineRect(ctx, bodyX - 4, wingY, 5, 13, "#334155", P_OUT);
    drawOutlineRect(ctx, bodyX + bodyW - 1, wingY, 5, 13, "#334155", P_OUT);
  } else if (dir === "side") {
    // Белое брюшко спереди справа
    px(ctx, cx + 1, cy - 3, 9, 15, "#f8fafc");
    px(ctx, cx + 3, cy - 1, 6, 11, "#ffffff");
    // Белое пятно на щеке
    px(ctx, cx + 2, cy - 9, 6, 5, "#ffffff");
    // Глаз
    px(ctx, cx + 5, cy - 8, 2, 3, P_OUT);
    drawPixel(ctx, cx + 5, cy - 8, "#ffffff");
    // Выступающий клюв вправо
    drawOutlineRect(ctx, cx + 9, cy - 7, 7, 4, "#f97316", "#9a3412");
    px(ctx, cx + 10, cy - 6, 4, 1, "#fde047");
    // Крыло-ласт взмахивает
    const flapX = cx - 4 + stepCycle * 2;
    drawOutlineRect(ctx, flapX, cy - 3, 7, 13, "#334155", P_OUT);
    px(ctx, flapX + 1, cy - 1, 3, 9, "#475569");
  } else {
    // back: тёмная спина и короткий хвостик
    px(ctx, bodyX + 4, cy - 9, bodyW - 8, 16, "#334155");
    drawOutlineRect(ctx, cx - 3, cy + 10, 6, 4, "#0f172a", P_OUT);
    const wingY = cy - 4 + (frame % 2);
    drawOutlineRect(ctx, bodyX - 4, wingY, 5, 13, "#1e293b", P_OUT);
    drawOutlineRect(ctx, bodyX + bodyW - 1, wingY, 5, 13, "#1e293b", P_OUT);
  }
}

/**
 * 42. Пони — боевой золотисто-каштановый пони с гривой, хвостом и королевской попоной.
 */
function drawPony(
  ctx: CanvasRenderingContext2D,
  frame: number,
  dir: SpriteDirection,
) {
  const bob = frame % 2 === 1 ? -2 : 0;
  const stride = [2, 0, -2, 0][frame];
  drawGroundShadow(ctx, 32, dir === "side" ? 16 : 11, 3.5, 56, 0.34);

  if (dir === "side") {
    // Задние/дальние ноги
    drawOutlineRect(ctx, 20 - stride, 43, 5, 12, "#92400e", P_OUT);
    px(ctx, 20 - stride, 52, 5, 3, "#1e293b");
    drawOutlineRect(ctx, 36 + stride, 43, 5, 12, "#92400e", P_OUT);
    px(ctx, 36 + stride, 52, 5, 3, "#1e293b");

    // Хвост волной
    const tailY = 30 + bob + (frame % 2);
    drawOutlineRect(ctx, 11, tailY, 8, 12, "#f59e0b", P_OUT);
    px(ctx, 13, tailY + 2, 4, 8, "#fde047");

    // Корпус
    drawOutlineRect(ctx, 18, 29 + bob, 26, 15, "#d97706", P_OUT);
    px(ctx, 20, 31 + bob, 22, 6, "#f59e0b");
    // Боевая алая попона с золотой каймой
    drawOutlineRect(ctx, 22, 28 + bob, 16, 11, "#dc2626", "#7f1d1d");
    px(ctx, 23, 36 + bob, 14, 2, "#fde047");

    // Передние ноги
    drawOutlineRect(ctx, 22 + stride, 43, 5, 13, "#d97706", P_OUT);
    px(ctx, 22 + stride, 53, 5, 3, "#090a0f");
    drawOutlineRect(ctx, 38 - stride, 43, 5, 13, "#d97706", P_OUT);
    px(ctx, 38 - stride, 53, 5, 3, "#090a0f");

    // Шея и голова справа
    drawOutlineRect(ctx, 37, 17 + bob, 9, 15, "#d97706", P_OUT);
    // Грива
    drawOutlineRect(ctx, 34, 15 + bob, 5, 14, "#f59e0b", P_OUT);
    px(ctx, 35, 17 + bob, 3, 10, "#fde047");
    // Уши
    drawOutlineRect(ctx, 40, 11 + bob, 4, 5, "#b45309", P_OUT);
    // Морда
    drawOutlineRect(ctx, 39, 15 + bob, 14, 9, "#d97706", P_OUT);
    px(ctx, 41, 16 + bob, 9, 4, "#f59e0b");
    px(ctx, 49, 18 + bob, 4, 5, "#fbbf24");
    // Глаз и уздечка
    px(ctx, 45, 17 + bob, 2, 2, P_OUT);
    drawPixel(ctx, 45, 17 + bob, "#ffffff");
    px(ctx, 42, 20 + bob, 9, 2, "#fde047");
  } else if (dir === "front") {
    // Ноги спереди
    drawOutlineRect(ctx, 23, 42 + (frame === 1 ? -2 : 0), 5, 13, "#d97706", P_OUT);
    drawOutlineRect(ctx, 36, 42 + (frame === 3 ? -2 : 0), 5, 13, "#d97706", P_OUT);
    px(ctx, 23, 52 + (frame === 1 ? -2 : 0), 5, 3, "#090a0f");
    px(ctx, 36, 52 + (frame === 3 ? -2 : 0), 5, 3, "#090a0f");

    // Грудь и попона
    drawOutlineRect(ctx, 21, 28 + bob, 22, 16, "#d97706", P_OUT);
    px(ctx, 24, 30 + bob, 16, 10, "#f59e0b");
    drawOutlineRect(ctx, 25, 32 + bob, 14, 7, "#dc2626", "#7f1d1d");
    px(ctx, 27, 37 + bob, 10, 2, "#fde047");

    // Голова и грива по центру
    drawOutlineRect(ctx, 24, 13 + bob, 16, 16, "#d97706", P_OUT);
    px(ctx, 23, 9 + bob, 4, 5, "#b45309");
    px(ctx, 37, 9 + bob, 4, 5, "#b45309");
    // Золотая чёлка
    drawOutlineRect(ctx, 28, 10 + bob, 8, 7, "#fbbf24", P_OUT);
    px(ctx, 29, 11 + bob, 6, 4, "#fde047");
    // Морда и глаза
    px(ctx, 26, 20 + bob, 12, 8, "#fbbf24");
    px(ctx, 26, 17 + bob, 2, 3, P_OUT);
    px(ctx, 36, 17 + bob, 2, 3, P_OUT);
    drawPixel(ctx, 26, 17 + bob, "#ffffff");
    drawPixel(ctx, 36, 17 + bob, "#ffffff");
    drawPixel(ctx, 29, 24 + bob, "#78350f");
    drawPixel(ctx, 34, 24 + bob, "#78350f");
  } else {
    // back
    drawOutlineRect(ctx, 23, 42 + (frame === 1 ? -2 : 0), 5, 13, "#b45309", P_OUT);
    drawOutlineRect(ctx, 36, 42 + (frame === 3 ? -2 : 0), 5, 13, "#b45309", P_OUT);
    drawOutlineRect(ctx, 20, 27 + bob, 24, 17, "#b45309", P_OUT);
    drawOutlineRect(ctx, 22, 27 + bob, 20, 10, "#dc2626", "#7f1d1d");
    // Макушка + грива сзади
    drawOutlineRect(ctx, 25, 13 + bob, 14, 14, "#d97706", P_OUT);
    px(ctx, 28, 13 + bob, 8, 14, "#f59e0b");
    // Пышный хвост
    const tx = 28 + (frame % 2 === 0 ? -1 : 1);
    drawOutlineRect(ctx, tx, 31 + bob, 8, 16, "#f59e0b", P_OUT);
    px(ctx, tx + 2, 33 + bob, 4, 11, "#fde047");
  }
}

/**
 * 43. Гигантская лягушка — широкая болотная жаба с раздуваемым горлом и прыжками.
 */
function drawGiantFrog(
  ctx: CanvasRenderingContext2D,
  frame: number,
  dir: SpriteDirection,
) {
  // 4 фазы прыжка: 0 присед, 1 толчок вверх, 2 пик прыжка, 3 приземление
  const jumpY = [2, -3, -6, 1][frame];
  const throatPulse = frame === 0 || frame === 3 ? 3 : 0;
  drawGroundShadow(ctx, 32, 16 - (frame === 2 ? 3 : 0), 4, 56, frame === 2 ? 0.24 : 0.4);

  const cy = 38 + jumpY;

  if (dir === "side") {
    // Задняя мощная лапа
    const legExtend = frame === 1 || frame === 2 ? 4 : 0;
    drawOutlineRect(ctx, 13 - legExtend, 41 + jumpY, 15, 13, "#15803d", P_OUT);
    px(ctx, 14 - legExtend, 51 + jumpY, 12, 4, "#166534");
    // Передняя лапа
    drawOutlineRect(ctx, 38, 43 + jumpY, 7, 11, "#16a34a", P_OUT);
    // Широкий корпус
    drawOutlineRect(ctx, 19, cy - 8, 28, 20, "#16a34a", P_OUT);
    px(ctx, 21, cy - 6, 22, 8, "#22c55e");
    // Тёмные болотные пятна
    px(ctx, 23, cy - 5, 5, 4, "#14532d");
    px(ctx, 31, cy - 3, 4, 3, "#14532d");
    // Светлый горловой мешок справа
    drawOutlineRect(
      ctx,
      36,
      cy - 1,
      13 + throatPulse,
      11 + Math.floor(throatPulse / 2),
      "#fef08a",
      "#854d0e",
    );
    px(ctx, 38, cy + 1, 9 + throatPulse, 6, "#fef9c3");
    // Выпуклый золотой глаз на макушке
    drawOutlineRect(ctx, 37, cy - 13, 8, 8, "#eab308", P_OUT);
    px(ctx, 40, cy - 11, 3, 4, P_OUT);
    drawPixel(ctx, 40, cy - 11, "#ffffff");
  } else if (dir === "front") {
    // Задние лапы по бокам
    drawOutlineRect(ctx, 11, cy + 2, 9, 13, "#15803d", P_OUT);
    drawOutlineRect(ctx, 44, cy + 2, 9, 13, "#15803d", P_OUT);
    // Широкое приземистое тело
    drawOutlineRect(ctx, 16, cy - 7, 32, 21, "#16a34a", P_OUT);
    px(ctx, 19, cy - 5, 26, 7, "#22c55e");
    // Передние лапки
    drawOutlineRect(ctx, 18, cy + 8, 7, 9, "#22c55e", P_OUT);
    drawOutlineRect(ctx, 39, cy + 8, 7, 9, "#22c55e", P_OUT);
    // Огромный раздуваемый зоб
    drawOutlineRect(
      ctx,
      20,
      cy - 1,
      24,
      12 + throatPulse,
      "#fef08a",
      "#854d0e",
    );
    px(ctx, 23, cy + 1, 18, 7 + throatPulse, "#fef9c3");
    // Широкий рот
    px(ctx, 20, cy - 2, 24, 2, "#14532d");
    // Два крупных золотых глаза на макушке
    drawOutlineRect(ctx, 18, cy - 14, 9, 8, "#eab308", P_OUT);
    drawOutlineRect(ctx, 37, cy - 14, 9, 8, "#eab308", P_OUT);
    px(ctx, 21, cy - 12, 3, 4, P_OUT);
    px(ctx, 40, cy - 12, 3, 4, P_OUT);
    drawPixel(ctx, 21, cy - 12, "#ffffff");
    drawPixel(ctx, 40, cy - 12, "#ffffff");
  } else {
    // back
    drawOutlineRect(ctx, 12, cy + 1, 10, 14, "#15803d", P_OUT);
    drawOutlineRect(ctx, 42, cy + 1, 10, 14, "#15803d", P_OUT);
    drawOutlineRect(ctx, 17, cy - 8, 30, 22, "#15803d", P_OUT);
    px(ctx, 20, cy - 6, 24, 16, "#16a34a");
    // Пятна и гребень на спине
    px(ctx, 22, cy - 3, 6, 5, "#14532d");
    px(ctx, 34, cy - 2, 7, 5, "#14532d");
    px(ctx, 27, cy + 4, 9, 4, "#14532d");
    drawOutlineRect(ctx, 19, cy - 13, 8, 6, "#15803d", P_OUT);
    drawOutlineRect(ctx, 37, cy - 13, 8, 6, "#15803d", P_OUT);
  }
}

/**
 * 44. Блуждающий дух — Wisp из Warcraft 3: светящееся ядро, рунический ореол и орбитальные огоньки.
 */
function drawWisp(
  ctx: CanvasRenderingContext2D,
  frame: number,
  dir: SpriteDirection,
) {
  const bob = [0, -2, 0, 2][frame];
  const cx = 32;
  const cy = 32 + bob;

  // Мягкое свечение на земле
  drawGroundShadow(ctx, cx, 11, 3, 55, 0.2);
  ctx.save();
  const floorGlow = ctx.createRadialGradient(cx, 55, 1, cx, 55, 13);
  floorGlow.addColorStop(0, "rgba(34, 211, 238, 0.45)");
  floorGlow.addColorStop(1, "rgba(34, 211, 238, 0)");
  ctx.fillStyle = floorGlow;
  ctx.beginPath();
  ctx.ellipse(cx, 55, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Внешнее плазменное сияние
  const coreGlow = ctx.createRadialGradient(cx, cy, 3, cx, cy, 24);
  coreGlow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  coreGlow.addColorStop(0.35, "rgba(103, 232, 249, 0.78)");
  coreGlow.addColorStop(0.7, "rgba(6, 182, 212, 0.32)");
  coreGlow.addColorStop(1, "rgba(6, 182, 212, 0)");
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  // Рунический вращающийся ореол (4 сегмента сдвигаются на 90° за кадр)
  const rot = (frame * Math.PI) / 4;
  const rx = dir === "side" ? 16 : 19;
  const ry = dir === "front" ? 19 : 14;
  ctx.strokeStyle = "#a5f3fc";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const a0 = rot + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, dir === "side" ? -0.35 : 0, a0, a0 + 0.85);
    ctx.stroke();
  }

  // Орбитальные искорки (сортировка: сначала те, что за ядром, потом ядро, потом передние)
  const motes: { x: number; y: number; z: number; col: string }[] = [];
  for (let i = 0; i < 4; i++) {
    const ang = frame * (Math.PI / 2) + (i * Math.PI) / 2 + 0.4;
    const tilt = dir === "side" ? 0.55 : dir === "back" ? -0.25 : 0.25;
    const ox = Math.cos(ang) * 19;
    const oy = Math.sin(ang) * 8 + Math.cos(ang) * 19 * tilt * 0.4;
    motes.push({
      x: cx + ox,
      y: cy + oy,
      z: Math.sin(ang),
      col: i % 2 === 0 ? "#67e8f9" : "#86efac",
    });
  }

  const drawMote = (m: { x: number; y: number; col: string }) => {
    ctx.fillStyle = m.col;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(m.x, m.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  };

  for (const m of motes) if (m.z < 0) drawMote(m);

  // Светящееся ядро духа
  const rCore = 9 + (frame % 2);
  ctx.fillStyle = "#0891b2";
  ctx.beginPath();
  ctx.arc(cx, cy, rCore + 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#67e8f9";
  ctx.beginPath();
  ctx.arc(cx, cy, rCore, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx - 1, cy - 1, rCore * 0.58, 0, Math.PI * 2);
  ctx.fill();

  // Выражение / руны ядра (только front / side для ориентации)
  if (dir === "front") {
    ctx.fillStyle = "#083344";
    ctx.fillRect(cx - 4, cy - 2, 2, 3);
    ctx.fillRect(cx + 2, cy - 2, 2, 3);
  } else if (dir === "side") {
    ctx.fillStyle = "#083344";
    ctx.fillRect(cx + 2, cy - 2, 2, 3);
    // Хвост плазмы позади при движении вправо
    ctx.fillStyle = "rgba(103, 232, 249, 0.55)";
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 4);
    ctx.lineTo(cx - 22 - (frame % 2) * 3, cy);
    ctx.lineTo(cx - 8, cy + 4);
    ctx.closePath();
    ctx.fill();
  }

  for (const m of motes) if (m.z >= 0) drawMote(m);
  ctx.restore();
}

export function drawMiniBossMob(
  ctx: CanvasRenderingContext2D,
  mobId: number,
  frame: number,
  dir: SpriteDirection,
) {
  switch (mobId) {
    case 41:
      drawPenguin(ctx, frame, dir);
      break;
    case 42:
      drawPony(ctx, frame, dir);
      break;
    case 43:
      drawGiantFrog(ctx, frame, dir);
      break;
    case 44:
      drawWisp(ctx, frame, dir);
      break;
  }
}
