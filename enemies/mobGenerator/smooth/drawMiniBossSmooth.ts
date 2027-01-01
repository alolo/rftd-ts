import {
  BASELINE_Y,
  INK,
  type MobPose,
  bentLimb,
  eyeDot,
  gradEllipse,
  groundShadow,
  limb,
  polyPath,
  radCircle,
  roundBox,
  softGlow,
  specHighlight,
} from "./drawHelpers";

// 41: Пингвин — императорский морозный король-пингвин в золотой короне
function drawPenguinMiniBoss(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 34 + p.bob * 0.7;
  const waddle = p.swing * 0.08;
  const s = p.stride * 2.5;
  groundShadow(ctx, cx, 14, 3.6, BASELINE_Y, 0.36);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(waddle);
  ctx.translate(-cx, -cy);

  // Оранжевые перепончатые лапки
  gradEllipse(ctx, cx - 5, BASELINE_Y - 2 + s * 0.4, 4.5, 2.3, 0, "#fb923c", "#c2410c");
  gradEllipse(ctx, cx + 5, BASELINE_Y - 2 - s * 0.4, 4.5, 2.3, 0, "#fb923c", "#c2410c");

  if (p.dir === "side") {
    // Хвостик сзади
    polyPath(ctx, [[cx - 9, cy + 9], [cx - 14, cy + 13], [cx - 7, cy + 14]], "#0f172a");
    // Округлое тело императорского пингвина
    gradEllipse(ctx, cx, cy + 2, 11.5, 14, 0.05, "#334155", "#0f172a");
    gradEllipse(ctx, cx + 4, cy + 4, 6.5, 11, 0.05, "#ffffff", "#e2e8f0", INK, 1.0);
    // Золотистое пятно на шее
    gradEllipse(ctx, cx + 5, cy - 6, 4.2, 3.2, 0.2, "#fde047", "#f97316", null, 0);
    // Ласт машет
    gradEllipse(ctx, cx - 1, cy + 3, 4, 9, 0.25 + p.swing * 0.2, "#334155", "#0f172a");
    // Голова и клюв
    gradEllipse(ctx, cx + 2, cy - 12, 7.5, 6.5, 0, "#1e293b", "#090d16");
    polyPath(ctx, [[cx + 7, cy - 13], [cx + 15, cy - 10], [cx + 7, cy - 8]], "#f97316");
    eyeDot(ctx, cx + 5, cy - 13, 1.5, "#ffffff");
    eyeDot(ctx, cx + 5.3, cy - 13, 0.8, "#0f172a", false);
  } else {
    // Ласты по бокам
    gradEllipse(ctx, cx - 12, cy + 3, 3.8, 9.5, 0.22 + p.swing * 0.15, "#334155", "#0f172a");
    gradEllipse(ctx, cx + 12, cy + 3, 3.8, 9.5, -0.22 - p.swing * 0.15, "#334155", "#0f172a");

    // Тело
    gradEllipse(ctx, cx, cy + 2, 12.5, 14, 0, "#334155", "#0f172a");
    if (p.dir === "front") {
      gradEllipse(ctx, cx, cy + 4, 9.2, 11.2, 0, "#ffffff", "#e2e8f0", INK, 1.0);
      gradEllipse(ctx, cx, cy - 5.5, 7, 3, 0, "#fde047", "#fb923c", null, 0);
    }

    // Голова
    gradEllipse(ctx, cx, cy - 12, 8.5, 6.8, 0, "#1e293b", "#090d16");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 3.3, cy - 12.5, 1.6, "#ffffff");
      eyeDot(ctx, cx - 3.3, cy - 12.5, 0.8, "#0f172a", false);
      eyeDot(ctx, cx + 3.3, cy - 12.5, 1.6, "#ffffff");
      eyeDot(ctx, cx + 3.3, cy - 12.5, 0.8, "#0f172a", false);
      polyPath(ctx, [[cx - 2.5, cy - 10.5], [cx + 2.5, cy - 10.5], [cx, cy - 6.5]], "#f97316");
    }
  }

  // Королевская золотая корона на макушке
  const crownX = p.dir === "side" ? cx + 2 : cx;
  polyPath(
    ctx,
    [
      [crownX - 5, cy - 17],
      [crownX - 6, cy - 23],
      [crownX - 2, cy - 19],
      [crownX, cy - 24],
      [crownX + 2, cy - 19],
      [crownX + 6, cy - 23],
      [crownX + 5, cy - 17],
    ],
    "#fbbf24",
  );
  eyeDot(ctx, crownX, cy - 19.5, 1.2, "#38bdf8", false);

  ctx.restore();
}

// 42: Пони — боевой пони в рыцарской ало-золотой попоне и с плюмажем
function drawWarPonyMiniBoss(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 36 + p.bob * 0.8;
  const s = p.stride * 4.5;

  if (p.dir === "side") {
    groundShadow(ctx, cx, 18, 4.0, BASELINE_Y, 0.36);

    // Пышный золотистый хвост
    bentLimb(ctx, cx - 13, cy - 2, cx - 22, cy - 1, cx - 24, cy + 8 + p.swing * 2, 4.8, "#f59e0b");

    // Дальние ноги
    limb(ctx, cx - 8, cy + 5, cx - 10 - s * 0.7, BASELINE_Y - 1, 3.2, "#78350f");
    limb(ctx, cx + 8, cy + 5, cx + 10 + s * 0.7, BASELINE_Y - 1, 3.2, "#78350f");

    // Туловище и попона
    gradEllipse(ctx, cx, cy, 14, 8.5, 0, "#d97706", "#92400e");
    roundBox(ctx, cx - 9, cy - 6, 16, 10, 3, "#dc2626", "#7f1d1d");
    roundBox(ctx, cx - 7, cy - 4, 12, 6, 2, "#fbbf24", "#d97706", INK, 0.8);

    // Ближние ноги и копыта
    limb(ctx, cx - 9, cy + 5, cx - 8 + s * 0.7, BASELINE_Y - 1, 3.5, "#b45309");
    limb(ctx, cx + 8, cy + 5, cx + 7 - s * 0.7, BASELINE_Y - 1, 3.5, "#b45309");

    // Шея и грива
    bentLimb(ctx, cx + 8, cy - 2, cx + 11, cy - 10, cx + 14, cy - 14, 6.2, "#b45309");
    polyPath(ctx, [[cx + 6, cy - 8], [cx + 10, cy - 18], [cx + 14, cy - 14]], "#fbbf24");

    // Плюмаж на голове
    curvedFeatherPlume(ctx, cx + 14, cy - 19, "#ef4444");

    // Морда пони
    polyPath(
      ctx,
      [
        [cx + 11, cy - 16],
        [cx + 23, cy - 11],
        [cx + 21, cy - 6],
        [cx + 12, cy - 9],
      ],
      "#d97706",
    );
    eyeDot(ctx, cx + 15.5, cy - 13, 1.5, "#1e293b");
  } else {
    groundShadow(ctx, cx, 13, 3.6, BASELINE_Y, 0.36);
    limb(ctx, cx - 6, cy + 6, cx - 7, BASELINE_Y - 1 + s * 0.4, 3.6, "#92400e");
    limb(ctx, cx + 6, cy + 6, cx + 7, BASELINE_Y - 1 - s * 0.4, 3.6, "#92400e");

    gradEllipse(ctx, cx, cy + 1, 11, 10, 0, "#d97706", "#92400e");
    roundBox(ctx, cx - 9, cy - 5, 18, 10, 3, "#dc2626", "#7f1d1d");

    if (p.dir === "front") {
      // Ушки и плюмаж
      polyPath(ctx, [[cx - 5, cy - 14], [cx - 7, cy - 22], [cx - 2, cy - 16]], "#b45309");
      polyPath(ctx, [[cx + 5, cy - 14], [cx + 7, cy - 22], [cx + 2, cy - 16]], "#b45309");
      curvedFeatherPlume(ctx, cx, cy - 19, "#ef4444");
      gradEllipse(ctx, cx, cy - 9, 7, 8, 0, "#f59e0b", "#b45309");
      gradEllipse(ctx, cx, cy - 4, 4.5, 3.5, 0, "#fde68a", "#f59e0b", INK, 1.0);
      eyeDot(ctx, cx - 3, cy - 11, 1.5, "#1e293b");
      eyeDot(ctx, cx + 3, cy - 11, 1.5, "#1e293b");
    } else {
      gradEllipse(ctx, cx, cy - 9, 6.5, 7, 0, "#b45309", "#78350f");
      gradEllipse(ctx, cx + p.swing * 2, cy + 3, 4.5, 8.5, p.swing * 0.15, "#fbbf24", "#d97706");
    }
  }
}

function curvedFeatherPlume(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  polyPath(
    ctx,
    [
      [x, y + 2],
      [x - 4, y - 6],
      [x + 1, y - 7],
      [x + 3, y + 1],
    ],
    color,
  );
}

// 43: Гигантская лягушка — 4 биомеханические фазы прыжка с полным отрывом лап и инерцией тела
function drawGiantFrogMiniBoss(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const f = p.frame; // 0: присед, 1: толчок, 2: полёт-группировка, 3: вытягивание к земле
  const cy = [41, 35, 29, 34][f];
  // Инерция мягких тканей (брюхо и горловой мешок отстают от позвоночника)
  const bellyLag = [0.6, 1.8, 2.2, -1.4][f];
  const bodyRx = [16.0, 14.2, 13.8, 14.5][f];
  const bodyRy = [10.2, 11.4, 11.0, 11.2][f];
  const rot = p.dir === "side" ? [0.12, -0.32, -0.05, 0.28][f] : 0;

  if (p.dir === "side") {
    // Задние мощные лапы: от упора (0) -> толчок назад (1) -> поджаты в воздухе (2) -> тянутся вниз (3)
    if (f === 0) {
      bentLimb(ctx, cx - 7, cy + 5, cx - 18, cy + 1, cx - 12, BASELINE_Y - 1, 5.4, "#15803d");
      gradEllipse(ctx, cx - 11, BASELINE_Y - 1.5, 4.8, 2.0, 0, "#22c55e", "#14532d", INK, 1.1);
    } else if (f === 1) {
      bentLimb(ctx, cx - 7, cy + 5, cx - 13, cy + 13, cx - 17, BASELINE_Y - 2, 4.8, "#15803d");
      gradEllipse(ctx, cx - 18, BASELINE_Y - 2, 3.6, 1.8, 0.6, "#22c55e", "#14532d", INK, 1.0);
    } else if (f === 2) {
      bentLimb(ctx, cx - 6, cy + 4, cx - 15, cy + 7, cx - 8, cy + 12, 5.0, "#15803d");
      gradEllipse(ctx, cx - 7, cy + 12, 4.0, 1.9, -0.2, "#22c55e", "#14532d", INK, 1.0);
    } else {
      bentLimb(ctx, cx - 6, cy + 6, cx - 14, cy + 11, cx - 13, cy + 16, 4.8, "#15803d");
      gradEllipse(ctx, cx - 12, cy + 17, 4.2, 1.9, 0.35, "#22c55e", "#14532d", INK, 1.0);
    }

    // Передние лапки
    if (f === 0) {
      limb(ctx, cx + 8, cy + 4, cx + 12, BASELINE_Y - 1, 3.8, "#22c55e");
    } else if (f === 1) {
      bentLimb(ctx, cx + 8, cy + 3, cx + 13, cy + 5, cx + 10, cy + 9, 3.4, "#22c55e");
    } else if (f === 2) {
      bentLimb(ctx, cx + 7, cy + 3, cx + 12, cy + 5, cx + 7, cy + 10, 3.4, "#22c55e");
    } else {
      limb(ctx, cx + 8, cy + 4, cx + 15, cy + 14, 3.6, "#22c55e");
    }

    // Тело с разворотом по фазе прыжка и запаздыванием горлового мешка
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    gradEllipse(ctx, 0, 0, bodyRx, bodyRy, 0, "#4ade80", "#15803d");
    gradEllipse(ctx, 5, 4 + bellyLag, 8.5, 6.2, 0.08, "#fef08a", "#eab308", INK, 1.1);
    gradEllipse(ctx, -6, -4, 3.2, 2.2, 0.3, "#14532d", "#14532d", null, 0);
    gradEllipse(ctx, 0, -6, 2.6, 1.8, -0.2, "#14532d", "#14532d", null, 0);
    radCircle(ctx, 7.5, -9.5, 4.2, "#fde047", "#ca8a04", INK, 1.4);
    eyeDot(ctx, 8.5, -9.5, 1.8, "#0f172a");
    specHighlight(ctx, -2, -5, 4, 1.8, -0.2, 0.28);
    ctx.restore();
  } else {
    // Задние лапы по бокам для front/back
    if (f === 0) {
      bentLimb(ctx, cx - 10, cy + 4, cx - 20, cy + 1, cx - 16, BASELINE_Y - 1, 5.4, "#15803d");
      bentLimb(ctx, cx + 10, cy + 4, cx + 20, cy + 1, cx + 16, BASELINE_Y - 1, 5.4, "#15803d");
    } else if (f === 1) {
      bentLimb(ctx, cx - 10, cy + 6, cx - 17, cy + 12, cx - 15, BASELINE_Y - 2, 4.8, "#15803d");
      bentLimb(ctx, cx + 10, cy + 6, cx + 17, cy + 12, cx + 15, BASELINE_Y - 2, 4.8, "#15803d");
    } else if (f === 2) {
      bentLimb(ctx, cx - 10, cy + 3, cx - 18, cy + 4, cx - 13, cy + 11, 5.0, "#15803d");
      bentLimb(ctx, cx + 10, cy + 3, cx + 18, cy + 4, cx + 13, cy + 11, 5.0, "#15803d");
    } else {
      bentLimb(ctx, cx - 10, cy + 5, cx - 18, cy + 9, cx - 15, cy + 16, 4.8, "#15803d");
      bentLimb(ctx, cx + 10, cy + 5, cx + 18, cy + 9, cx + 15, cy + 16, 4.8, "#15803d");
    }

    // Широкое туловище
    gradEllipse(ctx, cx, cy, bodyRx, bodyRy, 0, "#4ade80", "#15803d");
    gradEllipse(ctx, cx - 7, cy - 3, 3, 2, 0.2, "#14532d", "#14532d", null, 0);
    gradEllipse(ctx, cx + 6, cy - 4, 2.8, 2, -0.2, "#14532d", "#14532d", null, 0);

    if (p.dir === "front") {
      // Передние лапы
      if (f === 0) {
        limb(ctx, cx - 7, cy + 4, cx - 9, BASELINE_Y - 1, 3.8, "#22c55e");
        limb(ctx, cx + 7, cy + 4, cx + 9, BASELINE_Y - 1, 3.8, "#22c55e");
      } else if (f === 1 || f === 2) {
        bentLimb(ctx, cx - 7, cy + 3, cx - 10, cy + 7, cx - 6, cy + 10, 3.4, "#22c55e");
        bentLimb(ctx, cx + 7, cy + 3, cx + 10, cy + 7, cx + 6, cy + 10, 3.4, "#22c55e");
      } else {
        limb(ctx, cx - 7, cy + 4, cx - 10, cy + 15, 3.6, "#22c55e");
        limb(ctx, cx + 7, cy + 4, cx + 10, cy + 15, 3.6, "#22c55e");
      }

      // Горловой мешок с инерционным сдвигом
      const sacRx = f === 0 ? 10.6 : 9.4;
      const sacRy = f === 0 ? 6.4 : 5.8;
      gradEllipse(ctx, cx, cy + 4 + bellyLag, sacRx, sacRy, 0, "#fef9c3", "#facc15", INK, 1.2);
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy - 3, 8, 0.15, Math.PI - 0.15);
      ctx.stroke();
      ctx.restore();
    }

    // Два огромных выпуклых глаза сверху
    radCircle(ctx, cx - 7, cy - 9.5, 4.4, "#fde047", "#ca8a04", INK, 1.4);
    radCircle(ctx, cx + 7, cy - 9.5, 4.4, "#fde047", "#ca8a04", INK, 1.4);
    if (p.dir === "front") {
      eyeDot(ctx, cx - 7, cy - 9.5, 1.8, "#0f172a");
      eyeDot(ctx, cx + 7, cy - 9.5, 1.8, "#0f172a");
    }
    specHighlight(ctx, cx, cy - 4, 4, 1.8, 0, 0.3);
  }
}

// 44: Блуждающий дух — светящийся Wisp в духе Warcraft 3 с рунными кольцами и огоньками
function drawWanderingWispMiniBoss(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 2.5;
  const cx = 32;
  const cy = 29 + hover;
  groundShadow(ctx, cx, 12, 3.2, BASELINE_Y, 0.25);

  // Мягкое сияние древнего духа
  softGlow(ctx, cx, cy, 24, "rgba(110,231,183,0.55)", "rgba(56,189,248,0)");

  // Два перекрещивающихся светящихся эльфийских рунных кольца
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 6.5, p.wave * 0.5 + 0.45, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#6ee7b7";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 6.0, -p.wave * 0.5 - 0.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Хвостики-ленточки энергии снизу
  bentLimb(ctx, cx - 4, cy + 7, cx - 7, cy + 14, cx - 4 + p.swing * 2, cy + 19, 2.5, "#6ee7b7", "rgba(16,185,129,0.5)");
  bentLimb(ctx, cx + 4, cy + 7, cx + 7, cy + 14, cx + 4 - p.swing * 2, cy + 19, 2.5, "#7dd3fc", "rgba(56,189,248,0.5)");

  // Лучистое ядро духа
  radCircle(ctx, cx, cy, 9.5, "#ffffff", "#34d399", "#059669", 1.3);
  specHighlight(ctx, cx - 2.5, cy - 2.5, 3, 2, -0.4, 0.7);

  // Глазки для front/side (мягкие светлые искорки)
  if (p.dir === "front") {
    eyeDot(ctx, cx - 3, cy - 0.5, 1.5, "#064e3b", false);
    eyeDot(ctx, cx + 3, cy - 0.5, 1.5, "#064e3b", false);
  } else if (p.dir === "side") {
    eyeDot(ctx, cx + 3.5, cy - 0.5, 1.5, "#064e3b", false);
  }

  // Три орбитальные частицы
  for (let i = 0; i < 3; i++) {
    const a = p.wave + (i * Math.PI * 2) / 3;
    const ox = cx + Math.cos(a) * 18;
    const oy = cy + Math.sin(a) * 8;
    radCircle(ctx, ox, oy, 2.4, "#fef9c3", "#34d399", INK, 0.8);
  }
}

export function drawMiniBossSmooth(
  ctx: CanvasRenderingContext2D,
  mobId: number,
  pose: MobPose,
): boolean {
  switch (mobId) {
    case 41:
      drawPenguinMiniBoss(ctx, pose);
      return true;
    case 42:
      drawWarPonyMiniBoss(ctx, pose);
      return true;
    case 43:
      drawGiantFrogMiniBoss(ctx, pose);
      return true;
    case 44:
      drawWanderingWispMiniBoss(ctx, pose);
      return true;
    default:
      return false;
  }
}
