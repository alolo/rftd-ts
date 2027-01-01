import {
  BASELINE_Y,
  INK,
  type MobPose,
  bentLimb,
  cloakPath,
  crystalShard,
  drawShield,
  drawStaff,
  drawSword,
  eyeDot,
  gradEllipse,
  groundShadow,
  limb,
  polyPath,
  radCircle,
  roundBox,
  softGlow,
  specHighlight,
  wingShape,
  curvedHorn,
} from "./drawHelpers";

// 21: Ледяной огонёк — парящий кристально-ледяной дух с пламенем и осколками
function drawIceWisp(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 2.2;
  const cx = 32;
  const cy = 28 + hover;
  groundShadow(ctx, cx, 10 - hover * 0.4, 2.8, BASELINE_Y, 0.25);
  softGlow(ctx, cx, cy, 20, "rgba(125,211,252,0.45)", "rgba(14,165,233,0)");

  // Внешние языки холодного пламени
  ctx.save();
  const flameG = ctx.createLinearGradient(cx, cy - 18, cx, cy + 16);
  flameG.addColorStop(0, "#e0f2fe");
  flameG.addColorStop(0.5, "#38bdf8");
  flameG.addColorStop(1, "#0369a1");
  ctx.fillStyle = flameG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 17 + p.bob * 0.4);
  ctx.quadraticCurveTo(cx + 12, cy - 6, cx + 10, cy + 7);
  ctx.quadraticCurveTo(cx + 4, cy + 15, cx, cy + 17);
  ctx.quadraticCurveTo(cx - 4, cy + 15, cx - 10, cy + 7);
  ctx.quadraticCurveTo(cx - 12, cy - 6, cx, cy - 17 + p.bob * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Ледяное ромбовидное ядро
  crystalShard(ctx, cx, cy + 1, 11, 17, 0, "#f0f9ff", "#0284c7");

  // Орбитальные ледяные осколки
  for (let i = 0; i < 3; i++) {
    const a = p.wave + (i * Math.PI * 2) / 3;
    const ox = cx + Math.cos(a) * 15;
    const oy = cy + Math.sin(a) * 6;
    crystalShard(ctx, ox, oy, 4.5, 7, a + 0.5, "#bae6fd", "#0369a1");
  }

  if (p.dir === "front") {
    eyeDot(ctx, cx - 3, cy, 1.7, "#ecfeff");
    eyeDot(ctx, cx + 3, cy, 1.7, "#ecfeff");
  } else if (p.dir === "side") {
    eyeDot(ctx, cx + 3.2, cy, 1.7, "#ecfeff");
  } else {
    specHighlight(ctx, cx, cy - 3, 2.2, 4, 0, 0.55);
  }
}

// 22: Снежный волк — быстрый белый/серебристый волк в галопе
function drawSnowWolf(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 36 + p.bob * 0.8;

  if (p.dir === "side") {
    groundShadow(ctx, cx, 18, 3.8, BASELINE_Y, 0.36);
    const s = p.stride * 6;

    // Хвост пушистый
    bentLimb(
      ctx,
      cx - 14,
      cy - 3,
      cx - 22,
      cy - 7 + p.swing * 2,
      cx - 24,
      cy - 1,
      5.5,
      "#cbd5e1",
    );

    // Дальние лапы
    bentLimb(ctx, cx - 9, cy + 5, cx - 12 - s * 0.5, cy + 12, cx - 11 - s, BASELINE_Y - 1, 3.2, "#94a3b8");
    bentLimb(ctx, cx + 9, cy + 5, cx + 11 + s * 0.5, cy + 12, cx + 12 + s, BASELINE_Y - 1, 3.2, "#94a3b8");

    // Тело
    gradEllipse(ctx, cx - 1, cy + 1, 15, 7.5, -0.08, "#f8fafc", "#cbd5e1");

    // Ближние лапы
    bentLimb(ctx, cx - 10, cy + 5, cx - 9 + s * 0.5, cy + 12, cx - 7 + s, BASELINE_Y - 1, 3.5, "#f1f5f9");
    bentLimb(ctx, cx + 9, cy + 5, cx + 11 - s * 0.5, cy + 12, cx + 9 - s, BASELINE_Y - 1, 3.5, "#f1f5f9");

    // Пушистый воротник на шее
    gradEllipse(ctx, cx + 10, cy - 3, 7, 7.5, 0.25, "#ffffff", "#bfdbfe");

    // Голова и морда
    polyPath(
      ctx,
      [
        [cx + 9, cy - 12],
        [cx + 12, cy - 19],
        [cx + 15, cy - 12],
      ],
      "#e2e8f0",
    );
    gradEllipse(ctx, cx + 14, cy - 8, 7.5, 5.5, 0.05, "#f8fafc", "#cbd5e1");
    polyPath(
      ctx,
      [
        [cx + 18, cy - 10],
        [cx + 25, cy - 8],
        [cx + 24, cy - 5],
        [cx + 17, cy - 5],
      ],
      "#f1f5f9",
    );
    eyeDot(ctx, cx + 16, cy - 9, 1.5, "#38bdf8");
    eyeDot(ctx, cx + 24.5, cy - 7.5, 1.2, "#0f172a", false);
  } else {
    groundShadow(ctx, cx, 13, 3.5, BASELINE_Y, 0.36);
    const s = p.stride * 3.5;

    // Лапы спереди/сзади
    limb(ctx, cx - 7, cy + 4, cx - 8, BASELINE_Y - 1 + s * 0.5, 3.6, "#cbd5e1");
    limb(ctx, cx + 7, cy + 4, cx + 8, BASELINE_Y - 1 - s * 0.5, 3.6, "#cbd5e1");
    limb(ctx, cx - 5, cy + 6, cx - 5, BASELINE_Y - 1 - s * 0.5, 3.8, "#f8fafc");
    limb(ctx, cx + 5, cy + 6, cx + 5, BASELINE_Y - 1 + s * 0.5, 3.8, "#f8fafc");

    // Тело и воротник
    gradEllipse(ctx, cx, cy, 10, 9, 0, "#f8fafc", "#cbd5e1");
    if (p.dir === "front") {
      gradEllipse(ctx, cx, cy - 4, 11, 7, 0, "#ffffff", "#dbeafe");
      // Уши
      polyPath(ctx, [[cx - 7, cy - 12], [cx - 10, cy - 21], [cx - 3, cy - 14]], "#e2e8f0");
      polyPath(ctx, [[cx + 7, cy - 12], [cx + 10, cy - 21], [cx + 3, cy - 14]], "#e2e8f0");
      // Голова
      gradEllipse(ctx, cx, cy - 9, 8.5, 7, 0, "#ffffff", "#cbd5e1");
      gradEllipse(ctx, cx, cy - 6, 4, 3.2, 0, "#e2e8f0", "#94a3b8", INK, 1.1);
      eyeDot(ctx, cx - 3.6, cy - 10.5, 1.6, "#38bdf8");
      eyeDot(ctx, cx + 3.6, cy - 10.5, 1.6, "#38bdf8");
      eyeDot(ctx, cx, cy - 5.5, 1.3, "#0f172a", false);
    } else {
      // Вид сзади: пушистый хвост и уши
      polyPath(ctx, [[cx - 6, cy - 10], [cx - 9, cy - 19], [cx - 2, cy - 12]], "#cbd5e1");
      polyPath(ctx, [[cx + 6, cy - 10], [cx + 9, cy - 19], [cx + 2, cy - 12]], "#cbd5e1");
      gradEllipse(ctx, cx, cy - 8, 8, 6.5, 0, "#f1f5f9", "#94a3b8");
      gradEllipse(ctx, cx + p.swing * 2, cy - 1, 4.5, 8.5, p.swing * 0.2, "#ffffff", "#cbd5e1");
    }
  }
}

// 23: Йети — огромный мохнатый снежный зверь с рогами и ледяными кулаками
function drawYeti(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 34 + p.bob * 0.8;
  groundShadow(ctx, cx, 16, 4.2, BASELINE_Y, 0.38);

  const s = p.stride * 3.5;
  const sideShift = p.dir === "side" ? 2 : 0;

  // Ноги
  limb(ctx, cx - 6, cy + 10, cx - 7, BASELINE_Y - 1 + s * 0.5, 6.2, "#cbd5e1");
  limb(ctx, cx + 6, cy + 10, cx + 7, BASELINE_Y - 1 - s * 0.5, 6.2, "#e2e8f0");

  // Дальняя рука (если side)
  if (p.dir === "side") {
    bentLimb(ctx, cx + 6, cy - 4, cx + 14, cy + 4, cx + 12 + s, cy + 12, 5.2, "#94a3b8");
  }

  // Мощное мохнатое туловище
  gradEllipse(ctx, cx, cy, 15, 13, 0, "#ffffff", "#cbd5e1");
  if (p.dir !== "back") {
    gradEllipse(ctx, cx + sideShift, cy + 2, 9, 8, 0, "#64748b", "#334155", null, 0);
  } else {
    // Загривок и ледяной гребень на спине
    crystalShard(ctx, cx - 3, cy - 5, 5, 8, -0.2, "#e0f2fe", "#38bdf8");
    crystalShard(ctx, cx + 3, cy - 2, 5, 9, 0.25, "#e0f2fe", "#38bdf8");
  }

  // Голова и рога яков
  const hx = cx + (p.dir === "side" ? 4 : 0);
  const hy = cy - 11;
  if (p.dir !== "side") {
    curvedHorn(ctx, hx - 6, hy - 3, hx - 14, hy - 11, hx - 13, hy - 3, 4.2, "#334155");
    curvedHorn(ctx, hx + 6, hy - 3, hx + 14, hy - 11, hx + 13, hy - 3, 4.2, "#334155");
  } else {
    curvedHorn(ctx, hx + 2, hy - 5, hx + 10, hy - 13, hx + 10, hy - 5, 4.2, "#334155");
  }

  gradEllipse(ctx, hx, hy, 8.5, 7.5, 0, "#f8fafc", "#cbd5e1");
  if (p.dir === "front") {
    gradEllipse(ctx, hx, hy + 1, 6, 4.5, 0, "#475569", "#1e293b", INK, 1.1);
    eyeDot(ctx, hx - 2.6, hy - 0.3, 1.4, "#38bdf8");
    eyeDot(ctx, hx + 2.6, hy - 0.3, 1.4, "#38bdf8");
    // Клыки
    polyPath(ctx, [[hx - 3, hy + 4], [hx - 2, hy + 1.5], [hx - 1, hy + 4]], "#ffffff", INK, 0.9);
    polyPath(ctx, [[hx + 1, hy + 4], [hx + 2, hy + 1.5], [hx + 3, hy + 4]], "#ffffff", INK, 0.9);
  } else if (p.dir === "side") {
    gradEllipse(ctx, hx + 4, hy + 1, 4.5, 4, 0, "#475569", "#1e293b", INK, 1.1);
    eyeDot(ctx, hx + 4.8, hy - 0.2, 1.4, "#38bdf8");
  }

  // Ближние длинные руки с когтями
  if (p.dir === "side") {
    bentLimb(ctx, cx - 2, cy - 2, cx - 7, cy + 7, cx + 3 - s, cy + 14, 5.8, "#f8fafc");
  } else {
    bentLimb(ctx, cx - 13, cy - 4, cx - 18, cy + 4, cx - 15, cy + 13 - s * 0.6, 5.4, "#f8fafc");
    bentLimb(ctx, cx + 13, cy - 4, cx + 18, cy + 4, cx + 15, cy + 13 + s * 0.6, 5.4, "#f8fafc");
  }
}

// 24: Ледяной дракон — крылатый ледяной дрейк с кристальными крыльями
function drawIceDragon(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 2.0;
  const cx = 32;
  const cy = 32 + hover;
  groundShadow(ctx, cx, 15, 3.6, BASELINE_Y, 0.3);

  const flap = Math.cos(p.wave);

  if (p.dir === "side") {
    wingShape(ctx, cx - 2, cy - 5, -1, 20, 16, flap, "#bae6fd", "#0284c7");
    // Хвост с ледяным шипом
    bentLimb(ctx, cx - 8, cy + 5, cx - 18, cy + 9, cx - 25, cy + 4 - flap * 2, 4.2, "#0369a1");
    crystalShard(ctx, cx - 25, cy + 3 - flap * 2, 5, 7, -1.2, "#e0f2fe", "#0284c7");

    // Тело и шея
    gradEllipse(ctx, cx, cy + 2, 11, 7.5, -0.2, "#38bdf8", "#075985");
    bentLimb(ctx, cx + 7, cy - 1, cx + 12, cy - 8, cx + 14, cy - 13, 5.2, "#38bdf8");

    // Голова и рога
    curvedHorn(ctx, cx + 12, cy - 16, cx + 4, cy - 24, cx + 8, cy - 22, 3.2, "#bae6fd");
    polyPath(
      ctx,
      [
        [cx + 11, cy - 16],
        [cx + 24, cy - 14],
        [cx + 22, cy - 9],
        [cx + 12, cy - 10],
      ],
      "#7dd3fc",
    );
    eyeDot(ctx, cx + 16, cy - 13.5, 1.4, "#fef08a");
    // Когтистые лапы
    limb(ctx, cx - 2, cy + 8, cx - 4, cy + 16, 2.8, "#0284c7");
    limb(ctx, cx + 5, cy + 7, cx + 7, cy + 15, 2.8, "#0284c7");
  } else {
    wingShape(ctx, cx - 7, cy - 4, -1, 19, 15, flap, "#bae6fd", "#0284c7");
    wingShape(ctx, cx + 7, cy - 4, 1, 19, 15, flap, "#bae6fd", "#0284c7");

    gradEllipse(ctx, cx, cy + 3, 9, 10, 0, "#38bdf8", "#075985");
    if (p.dir === "front") {
      gradEllipse(ctx, cx, cy + 4, 5.5, 7, 0, "#bae6fd", "#7dd3fc", INK, 1.0);
    }
    limb(ctx, cx - 5, cy + 11, cx - 6, cy + 18, 2.8, "#0369a1");
    limb(ctx, cx + 5, cy + 11, cx + 6, cy + 18, 2.8, "#0369a1");

    // Голова и ледяные рога
    curvedHorn(ctx, cx - 4, cy - 11, cx - 10, cy - 21, cx - 9, cy - 17, 3.0, "#e0f2fe");
    curvedHorn(ctx, cx + 4, cy - 11, cx + 10, cy - 21, cx + 9, cy - 17, 3.0, "#e0f2fe");
    gradEllipse(ctx, cx, cy - 9, 7, 6.2, 0, "#7dd3fc", "#0284c7");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 2.6, cy - 9.5, 1.5, "#fef08a");
      eyeDot(ctx, cx + 2.6, cy - 9.5, 1.5, "#fef08a");
    } else {
      crystalShard(ctx, cx, cy + 1, 4.5, 9, 0, "#e0f2fe", "#0284c7");
    }
  }
}

// 25: Ледяной Голем — массивный гранёный страж из чистого льда
function drawIceGolem(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 32 + p.bob * 0.7;
  const s = p.stride * 2.5;

  if (p.dir === "side") {
    groundShadow(ctx, cx, 13, 3.8, BASELINE_Y, 0.38);
    roundBox(ctx, cx - 4, cy + 9 - s * 0.5, 7, 13, 2, "#0369a1", "#0c4a6e");
    polyPath(
      ctx,
      [
        [cx - 10, cy - 10],
        [cx + 8, cy - 10],
        [cx + 7, cy + 10],
        [cx - 9, cy + 10],
      ],
      "#0284c7",
    );
    crystalShard(ctx, cx - 5, cy - 8, 8, 12, -0.35, "#bae6fd", "#0369a1");
    roundBox(ctx, cx - 2, cy + 9 + s * 0.5, 7.5, 13, 2, "#38bdf8", "#075985");
    softGlow(ctx, cx + 6, cy, 6, "rgba(224,242,254,0.75)", "rgba(56,189,248,0)");
    roundBox(ctx, cx - 2 + s * 0.5, cy - 3, 6.5, 16, 2, "#bae6fd", "#0369a1");
    roundBox(ctx, cx - 4, cy - 20, 10, 10, 2.5, "#bae6fd", "#0284c7");
    crystalShard(ctx, cx + 1, cy - 22, 5, 7, 0.2, "#f0f9ff", "#38bdf8");
    eyeDot(ctx, cx + 4, cy - 15, 1.4, "#fef08a");
    return;
  }

  groundShadow(ctx, cx, 16, 4.0, BASELINE_Y, 0.38);
  // Колоннообразные ноги
  roundBox(ctx, cx - 10, cy + 9 + s * 0.4, 7.5, 13, 2, "#38bdf8", "#075985");
  roundBox(ctx, cx + 2.5, cy + 9 - s * 0.4, 7.5, 13, 2, "#38bdf8", "#075985");

  // Массивный гранёный ледяной торс
  polyPath(
    ctx,
    [
      [cx - 14, cy - 10],
      [cx + 14, cy - 10],
      [cx + 11, cy + 10],
      [cx - 11, cy + 10],
    ],
    "#0284c7",
  );
  // Ледяные грани бликов
  polyPath(
    ctx,
    [
      [cx - 13, cy - 9],
      [cx, cy - 9],
      [cx - 4, cy + 9],
      [cx - 10, cy + 9],
    ],
    "#7dd3fc",
    null,
  );

  // Ледяные наплечники-кристаллы
  crystalShard(ctx, cx - 14, cy - 7, 9, 13, -0.3, "#e0f2fe", "#0369a1");
  crystalShard(ctx, cx + 14, cy - 7, 9, 13, 0.3, "#e0f2fe", "#0369a1");

  // Светящееся ядро руны
  softGlow(ctx, cx, cy, 8, "rgba(224,242,254,0.8)", "rgba(56,189,248,0)");
  crystalShard(ctx, cx, cy, 5.5, 8, 0, "#ffffff", "#38bdf8");

  // Руки-молоты
  roundBox(ctx, cx - 20, cy - 3 - s * 0.5, 6.5, 16, 2, "#bae6fd", "#0369a1");
  roundBox(ctx, cx + 13.5, cy - 3 + s * 0.5, 6.5, 16, 2, "#bae6fd", "#0369a1");

  // Голова с ледяной короной
  roundBox(ctx, cx - 6.5, cy - 20, 13, 10, 2.5, "#bae6fd", "#0284c7");
  crystalShard(ctx, cx, cy - 22, 6, 7, 0, "#f0f9ff", "#38bdf8");
  if (p.dir === "front") {
    eyeDot(ctx, cx - 2.6, cy - 15, 1.4, "#fef08a");
    eyeDot(ctx, cx + 2.6, cy - 15, 1.4, "#fef08a");
  }
}

// 26: Валькирия — воительница в крылатом шлеме с золотым щитом и копьём
function drawValkyrie(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 33 + p.bob * 0.8;
  groundShadow(ctx, cx, 13, 3.5, BASELINE_Y, 0.34);

  const s = p.stride * 3.0;
  const flap = Math.sin(p.wave) * 0.7;

  if (p.dir === "side") {
    wingShape(ctx, cx - 4, cy - 6, -1, 18, 14, flap, "#fef3c7", "#f8fafc");
    cloakPath(ctx, cx - 3, cy - 5, 9, 13, 23, p.swing * 1.2, "#2563eb", "#1e3a8a", "#fbbf24");
    limb(ctx, cx - 2, cy + 12, cx - 4 - s * 0.5, BASELINE_Y - 1, 3.4, "#64748b");
    limb(ctx, cx + 2, cy + 12, cx + 4 + s * 0.5, BASELINE_Y - 1, 3.4, "#cbd5e1");
    roundBox(ctx, cx - 5, cy - 7, 10, 17, 3.5, "#e2e8f0", "#64748b");
    drawSword(ctx, cx + 10, cy + 3 + p.swing, 21, 0.45, "#f8fafc", "#94a3b8", "#fbbf24");
    gradEllipse(ctx, cx + 1, cy - 13, 5.8, 6.2, 0, "#fde68a", "#d97706");
    polyPath(ctx, [[cx - 3, cy - 15], [cx - 10, cy - 23], [cx, cy - 12]], "#fef3c7");
    gradEllipse(ctx, cx + 3.5, cy - 11.5, 3.2, 3.4, 0, "#fed7aa", "#fb923c", INK, 1.0);
    eyeDot(ctx, cx + 4.5, cy - 12, 1.2, "#0284c7");
    drawShield(ctx, cx + 4, cy + 2, 5.2, 6.5, "#fbbf24", "#e0f2fe", "#2563eb", "#fbbf24");
    return;
  }

  // Светлые ангельские крылья за спиной
  wingShape(ctx, cx - 5, cy - 6, -1, 16, 13, flap, "#fef3c7", "#f8fafc");
  wingShape(ctx, cx + 5, cy - 6, 1, 16, 13, flap, "#fef3c7", "#f8fafc");

  // Лазурный плащ
  cloakPath(ctx, cx, cy - 5, 13, 17, 23, p.swing * 1.2, "#2563eb", "#1e3a8a", "#fbbf24");

  // Ноги в золочёных поножах
  limb(ctx, cx - 4, cy + 12, cx - 5, BASELINE_Y - 1 + s * 0.5, 3.4, "#94a3b8");
  limb(ctx, cx + 4, cy + 12, cx + 5, BASELINE_Y - 1 - s * 0.5, 3.4, "#94a3b8");

  // Броня с золотой отделкой
  roundBox(ctx, cx - 7, cy - 7, 14, 17, 4, "#e2e8f0", "#64748b");
  roundBox(ctx, cx - 4, cy - 5, 8, 9, 2, "#fbbf24", "#b45309", INK, 1.0);

  // Копьё в правой руке
  if (p.dir !== "back") {
    drawSword(ctx, cx + 11, cy + 4 + p.swing, 22, 0.18, "#f8fafc", "#94a3b8", "#fbbf24");
  }

  // Голова и крылатый шлем
  gradEllipse(ctx, cx, cy - 13, 6.2, 6.5, 0, "#fde68a", "#d97706");
  // Крылышки на шлеме
  polyPath(ctx, [[cx - 5, cy - 15], [cx - 13, cy - 23], [cx - 7, cy - 12]], "#fef3c7");
  polyPath(ctx, [[cx + 5, cy - 15], [cx + 13, cy - 23], [cx + 7, cy - 12]], "#fef3c7");

  if (p.dir === "front") {
    gradEllipse(ctx, cx, cy - 11.5, 4.2, 3.5, 0, "#fed7aa", "#fb923c", INK, 1.0);
    eyeDot(ctx, cx - 1.8, cy - 12, 1.2, "#0284c7");
    eyeDot(ctx, cx + 1.8, cy - 12, 1.2, "#0284c7");
    drawShield(ctx, cx - 10, cy + 2, 5.5, 6.5, "#fbbf24", "#e0f2fe", "#2563eb", "#fbbf24");
  } else {
    // Золотистая коса сзади
    bentLimb(ctx, cx, cy - 8, cx - 2, cy, cx, cy + 6, 3.5, "#fbbf24");
  }
}

// 27: Шаман метели — морозный шаман в меховой шубе с оленьими рогами и посохом вьюги
function drawBlizzardShaman(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 34 + p.bob * 0.7;
  groundShadow(ctx, cx, 14, 3.6, BASELINE_Y, 0.35);

  // Вихрь вьюги под ногами
  softGlow(ctx, cx, BASELINE_Y - 2, 16, "rgba(186,230,253,0.45)", "rgba(56,189,248,0)");
  ctx.save();
  ctx.strokeStyle = "rgba(224,242,254,0.65)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(cx, BASELINE_Y - 3, 14, 3.8, p.swing * 0.08, 0, Math.PI * 1.4);
  ctx.stroke();
  ctx.restore();

  // Меховая мантия шамана
  cloakPath(ctx, cx, cy - 6, 15, 22, 24, p.swing * 1.3, "#475569", "#1e293b", "#e2e8f0");
  // Белый меховой воротник
  gradEllipse(ctx, cx, cy - 6, 12, 5, 0, "#f8fafc", "#cbd5e1");

  // Ледяной шаманский посох
  const staffX = p.dir === "side" ? cx + 11 : cx - 13;
  drawStaff(ctx, staffX, cy + 2 + p.bob * 0.4, 29, p.swing * 0.08, "#cbd5e1", "#e0f2fe", "#0284c7");

  // Капюшон с оленьими рогами
  curvedHorn(ctx, cx - 4, cy - 16, cx - 13, cy - 27, cx - 10, cy - 22, 2.6, "#d6d3d1");
  curvedHorn(ctx, cx + 4, cy - 16, cx + 13, cy - 27, cx + 10, cy - 22, 2.6, "#d6d3d1");
  gradEllipse(ctx, cx, cy - 12, 7.5, 7, 0, "#334155", "#0f172a");

  if (p.dir === "front") {
    polyPath(ctx, [[cx - 4, cy - 15], [cx + 4, cy - 15], [cx, cy - 7]], "#e2e8f0", INK, 1.1);
    eyeDot(ctx, cx - 2, cy - 12.5, 1.4, "#38bdf8");
    eyeDot(ctx, cx + 2, cy - 12.5, 1.4, "#38bdf8");
  } else if (p.dir === "side") {
    polyPath(ctx, [[cx + 1, cy - 15], [cx + 6, cy - 13], [cx + 2, cy - 8]], "#e2e8f0", INK, 1.1);
    eyeDot(ctx, cx + 3.5, cy - 12.5, 1.4, "#38bdf8");
  }
}

// 28: Кристальный бегемот — тяжёлый четвероногий зверь в броне из сапфировых кристаллов
function drawCrystalBehemoth(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 36 + p.bob * 0.6;
  const s = p.stride * 2.5;

  if (p.dir === "side") {
    groundShadow(ctx, cx, 19, 4.2, BASELINE_Y, 0.38);
    // Ноги дальние
    roundBox(ctx, cx - 12, cy + 7 - s * 0.5, 5.5, 11, 2, "#334155", "#1e293b");
    roundBox(ctx, cx + 5, cy + 7 + s * 0.5, 5.5, 11, 2, "#334155", "#1e293b");

    // Тело
    gradEllipse(ctx, cx - 2, cy + 1, 16, 10, 0, "#475569", "#1e293b");

    // Сапфировые кристаллы вдоль спины
    crystalShard(ctx, cx - 10, cy - 9, 6, 11, -0.4, "#7dd3fc", "#1d4ed8");
    crystalShard(ctx, cx - 2, cy - 12, 7.5, 14, -0.1, "#bae6fd", "#1e40af");
    crystalShard(ctx, cx + 6, cy - 9, 6, 10, 0.25, "#7dd3fc", "#1d4ed8");

    // Ближние толстые ноги
    roundBox(ctx, cx - 14, cy + 7 + s * 0.5, 6, 11, 2, "#64748b", "#334155");
    roundBox(ctx, cx + 3, cy + 7 - s * 0.5, 6, 11, 2, "#64748b", "#334155");

    // Массивная бронированная голова с рогом
    gradEllipse(ctx, cx + 14, cy - 1, 8.5, 7, 0.1, "#64748b", "#1e293b");
    crystalShard(ctx, cx + 20, cy - 5, 4.5, 8, 0.85, "#e0f2fe", "#0284c7");
    eyeDot(ctx, cx + 15, cy - 3, 1.5, "#38bdf8");
  } else {
    groundShadow(ctx, cx, 16, 4.0, BASELINE_Y, 0.38);
    roundBox(ctx, cx - 12, cy + 7 + s * 0.5, 6.5, 11, 2, "#64748b", "#1e293b");
    roundBox(ctx, cx + 5.5, cy + 7 - s * 0.5, 6.5, 11, 2, "#64748b", "#1e293b");
    gradEllipse(ctx, cx, cy, 15, 12, 0, "#475569", "#1e293b");

    crystalShard(ctx, cx - 7, cy - 12, 6, 12, -0.25, "#7dd3fc", "#1d4ed8");
    crystalShard(ctx, cx, cy - 15, 7.5, 15, 0, "#bae6fd", "#1e40af");
    crystalShard(ctx, cx + 7, cy - 12, 6, 12, 0.25, "#7dd3fc", "#1d4ed8");

    if (p.dir === "front") {
      gradEllipse(ctx, cx, cy + 1, 10, 8, 0, "#64748b", "#334155");
      crystalShard(ctx, cx - 5, cy + 4, 4, 7, -0.5, "#e0f2fe", "#0284c7");
      crystalShard(ctx, cx + 5, cy + 4, 4, 7, 0.5, "#e0f2fe", "#0284c7");
      eyeDot(ctx, cx - 4, cy - 1, 1.5, "#38bdf8");
      eyeDot(ctx, cx + 4, cy - 1, 1.5, "#38bdf8");
    }
  }
}

// 29: Лич — парящий некромант в королевских мантиях и короне с филактерией
function drawLich(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 2.0;
  const cx = 32;
  const cy = 31 + hover;
  groundShadow(ctx, cx, 12, 3.2, BASELINE_Y, 0.28);
  softGlow(ctx, cx, cy - 2, 16, "rgba(56,189,248,0.3)", "rgba(56,189,248,0)");

  // Длинная царская мантия лича с рваным подолом
  cloakPath(ctx, cx, cy - 7, 13, 20, 27, p.swing * 1.4, "#4c1d95", "#1e1b4b", "#38bdf8");
  // Костяные плечи-наплечники
  polyPath(ctx, [[cx - 12, cy - 7], [cx - 5, cy - 9], [cx - 7, cy - 1]], "#e2e8f0");
  polyPath(ctx, [[cx + 12, cy - 7], [cx + 5, cy - 9], [cx + 7, cy - 1]], "#e2e8f0");

  // Парящая филактерия (рубин/лёд на груди)
  if (p.dir !== "back") {
    crystalShard(ctx, cx, cy + 1, 5.5, 8, 0, "#7dd3fc", "#0284c7");
  }

  // Посох лича
  drawStaff(ctx, p.dir === "side" ? cx + 11 : cx + 13, cy + 3, 28, -0.1 + p.swing * 0.06, "#94a3b8", "#38bdf8", "#0369a1");

  // Череп и корона лича
  gradEllipse(ctx, cx, cy - 14, 6, 6.5, 0, "#f1f5f9", "#cbd5e1");
  // Зубчатая корона
  polyPath(
    ctx,
    [
      [cx - 6, cy - 18],
      [cx - 7, cy - 24],
      [cx - 3, cy - 20],
      [cx, cy - 26],
      [cx + 3, cy - 20],
      [cx + 7, cy - 24],
      [cx + 6, cy - 18],
    ],
    "#fbbf24",
  );

  if (p.dir === "front") {
    eyeDot(ctx, cx - 2.2, cy - 14, 1.5, "#38bdf8");
    eyeDot(ctx, cx + 2.2, cy - 14, 1.5, "#38bdf8");
  } else if (p.dir === "side") {
    eyeDot(ctx, cx + 3.0, cy - 14, 1.5, "#38bdf8");
  }
}

// 30: Дракон вечной мерзлоты (Босс) — древний закованный в тёмный ледник старейший дракон
function drawPermafrostDragon(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 1.8;
  const cx = 32;
  const cy = 31 + hover;
  const flap = Math.cos(p.wave);
  groundShadow(ctx, cx, 22, 4.5, BASELINE_Y, 0.44);
  softGlow(ctx, cx, cy, 24, "rgba(103,232,249,0.34)", "rgba(0,0,0,0)");

  if (p.dir === "side") {
    // Широкие тёмно-синие ледниковые крылья с серебристой окантовкой
    wingShape(ctx, cx - 3, cy - 6, -1, 25, 22, flap, "#e2e8f0", "#1e3a8a");
    bentLimb(ctx, cx - 9, cy + 7, cx - 21, cy + 12, cx - 27, cy + 5 - flap * 2, 5.5, "#0f172a");
    crystalShard(ctx, cx - 26, cy + 3 - flap * 2, 7, 10, -1.1, "#f0f9ff", "#0284c7");

    // Спинной гребень из крупных ледяных шипов
    crystalShard(ctx, cx - 6, cy - 7, 5, 8, -0.35, "#e0f2fe", "#1d4ed8");
    crystalShard(ctx, cx + 1, cy - 9, 5, 8, -0.2, "#e0f2fe", "#1d4ed8");

    // Массивный бронированный корпус индиго + серебристое брюхо
    gradEllipse(ctx, cx, cy + 3, 14, 9.5, -0.18, "#1e3a8a", "#091529");
    gradEllipse(ctx, cx + 2, cy + 7, 9.5, 4.5, -0.18, "#e2e8f0", "#64748b", INK, 1.0);
    bentLimb(ctx, cx + 8, cy - 2, cx + 14, cy - 10, cx + 15, cy - 16, 6.4, "#1e3a8a");

    // Мощная рогатая пасть и морозное дыхание
    curvedHorn(ctx, cx + 13, cy - 19, cx + 3, cy - 28, cx + 8, cy - 25, 4.0, "#f8fafc");
    curvedHorn(ctx, cx + 16, cy - 18, cx + 9, cy - 26, cx + 12, cy - 23, 3.0, "#93c5fd");
    polyPath(
      ctx,
      [
        [cx + 12, cy - 19],
        [cx + 28, cy - 17],
        [cx + 25, cy - 10],
        [cx + 12, cy - 12],
      ],
      "#1e40af",
    );
    softGlow(ctx, cx + 27, cy - 13, 6, "rgba(186,230,253,0.7)", "rgba(56,189,248,0)");
    eyeDot(ctx, cx + 18, cy - 16, 1.7, "#67e8f9");
    limb(ctx, cx - 3, cy + 10, cx - 5, cy + 19, 3.6, "#0f172a");
    limb(ctx, cx + 5, cy + 9, cx + 7, cy + 18, 3.6, "#1e3a8a");
  } else {
    wingShape(ctx, cx - 8, cy - 5, -1, 22, 20, flap, "#e2e8f0", "#1e3a8a");
    wingShape(ctx, cx + 8, cy - 5, 1, 22, 20, flap, "#e2e8f0", "#1e3a8a");

    // Ледниковые шипы на плечах
    crystalShard(ctx, cx - 12, cy - 4, 6, 10, -0.4, "#e0f2fe", "#1d4ed8");
    crystalShard(ctx, cx + 12, cy - 4, 6, 10, 0.4, "#e0f2fe", "#1d4ed8");

    gradEllipse(ctx, cx, cy + 4, 12.5, 12.5, 0, "#1e3a8a", "#091529");
    if (p.dir === "front") {
      // Серебристые щитки на груди и сияющее сердце вечной мерзлоты
      gradEllipse(ctx, cx, cy + 5, 7.2, 9, 0, "#cbd5e1", "#475569", INK, 1.0);
      softGlow(ctx, cx, cy + 2, 8, "rgba(103,232,249,0.9)", "rgba(56,189,248,0)");
      crystalShard(ctx, cx, cy + 2, 5.5, 8, 0, "#f0f9ff", "#06b6d4");
    } else {
      crystalShard(ctx, cx, cy, 6.5, 14, 0, "#e0f2fe", "#1d4ed8");
    }

    limb(ctx, cx - 7, cy + 13, cx - 8, cy + 21, 3.8, "#0f172a");
    limb(ctx, cx + 7, cy + 13, cx + 8, cy + 21, 3.8, "#0f172a");

    // Четыре рога и ледяная корона старейшего дракона
    curvedHorn(ctx, cx - 5, cy - 13, cx - 14, cy - 26, cx - 12, cy - 20, 3.8, "#f8fafc");
    curvedHorn(ctx, cx + 5, cy - 13, cx + 14, cy - 26, cx + 12, cy - 20, 3.8, "#f8fafc");
    curvedHorn(ctx, cx - 3, cy - 15, cx - 8, cy - 25, cx - 7, cy - 21, 2.5, "#7dd3fc");
    curvedHorn(ctx, cx + 3, cy - 15, cx + 8, cy - 25, cx + 7, cy - 21, 2.5, "#7dd3fc");
    gradEllipse(ctx, cx, cy - 10, 8.8, 7.5, 0, "#1e40af", "#0f172a");

    if (p.dir === "front") {
      eyeDot(ctx, cx - 3.2, cy - 10.5, 1.7, "#67e8f9");
      eyeDot(ctx, cx + 3.2, cy - 10.5, 1.7, "#67e8f9");
    }
  }
}

export function drawTier3Smooth(
  ctx: CanvasRenderingContext2D,
  mobId: number,
  pose: MobPose,
): boolean {
  switch (mobId) {
    case 21:
      drawIceWisp(ctx, pose);
      return true;
    case 22:
      drawSnowWolf(ctx, pose);
      return true;
    case 23:
      drawYeti(ctx, pose);
      return true;
    case 24:
      drawIceDragon(ctx, pose);
      return true;
    case 25:
      drawIceGolem(ctx, pose);
      return true;
    case 26:
      drawValkyrie(ctx, pose);
      return true;
    case 27:
      drawBlizzardShaman(ctx, pose);
      return true;
    case 28:
      drawCrystalBehemoth(ctx, pose);
      return true;
    case 29:
      drawLich(ctx, pose);
      return true;
    case 30:
      drawPermafrostDragon(ctx, pose);
      return true;
    default:
      return false;
  }
}
