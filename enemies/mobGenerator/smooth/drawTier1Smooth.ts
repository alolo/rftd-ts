import {
  INK,
  BASELINE_Y,
  type MobPose,
  groundShadow,
  gradEllipse,
  radCircle,
  softGlow,
  roundBox,
  limb,
  bentLimb,
  cloakPath,
  polyPath,
  curvedHorn,
  eyeDot,
  specHighlight,
  drawStaff,
  drawSword,
  drawShield,
} from "./drawHelpers";

// 1. Слизень — полупрозрачная изумрудная капля с внутренним ядром и пузырьками
function drawSlime(ctx: CanvasRenderingContext2D, p: MobPose) {
  const f = p.frame;
  const rx = [16, 12.5, 13.5, 15][f];
  const ry = [10, 14, 12, 10.5][f];
  const lift = f === 2 ? -5 : f === 1 ? -1.5 : 0;
  const cy = BASELINE_Y - ry + 1 + lift;

  groundShadow(ctx, 32, rx * 0.85, 3.2, BASELINE_Y, f === 2 ? 0.22 : 0.36);

  // Внешнее желеобразное тело
  ctx.save();
  const g = ctx.createRadialGradient(32 - rx * 0.3, cy - ry * 0.3, 2, 32, cy, rx * 1.15);
  g.addColorStop(0, "#86efac");
  g.addColorStop(0.55, "#22c55e");
  g.addColorStop(1, "#14532d");
  ctx.fillStyle = g;
  ctx.strokeStyle = "#0a361a";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(32 - rx, cy + ry * 0.45);
  ctx.quadraticCurveTo(32 - rx * 1.04, cy - ry, 32, cy - ry);
  ctx.quadraticCurveTo(32 + rx * 1.04, cy - ry, 32 + rx, cy + ry * 0.45);
  ctx.quadraticCurveTo(32, cy + ry * 0.85, 32 - rx, cy + ry * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Внутреннее светящееся ядро и пузырьки
  radCircle(ctx, 32 + (p.dir === "side" ? 2 : 0), cy + 1, rx * 0.36, "#dcfce7", "rgba(74,222,128,0.3)");
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.beginPath();
  ctx.arc(32 - rx * 0.42, cy - ry * 0.15, 1.8, 0, Math.PI * 2);
  ctx.arc(32 + rx * 0.35, cy + ry * 0.05, 1.3, 0, Math.PI * 2);
  ctx.fill();

  specHighlight(ctx, 32 - rx * 0.32, cy - ry * 0.45, 4.2, 2.0, -0.4, 0.55);

  if (p.dir === "front") {
    eyeDot(ctx, 27, cy - 1, 2.1, "#052e16");
    eyeDot(ctx, 37, cy - 1, 2.1, "#052e16");
  } else if (p.dir === "side") {
    eyeDot(ctx, 36.5, cy - 1.5, 2.1, "#052e16");
    eyeDot(ctx, 41.5, cy - 1, 1.7, "#052e16");
  }
  ctx.restore();
}

// 2. Гоблин-разведчик — быстрый ушастый гоблин в капюшоне с кинжалом и сумкой
function drawGoblin(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 36 + p.bob;
  const s = p.stride * 4.5;
  groundShadow(ctx, cx, 11, 3, BASELINE_Y, 0.32);

  if (p.dir === "side") {
    // Ноги в спринте
    bentLimb(ctx, cx - 2, cy + 7, cx - 3 - s * 0.5, cy + 12, cx - 4 - s, BASELINE_Y - 1, 3.2, "#4d7c0f");
    bentLimb(ctx, cx + 2, cy + 7, cx + 4 + s * 0.5, cy + 12, cx + 5 + s, BASELINE_Y - 1, 3.2, "#65a30d");
    // Походный рюкзак
    roundBox(ctx, cx - 12, cy - 5, 7, 11, 2.5, "#92400e", "#451a03");
    // Плащ и туника
    cloakPath(ctx, cx - 3, cy - 5, 8, 12, 14, -p.stride * 2.2, "#4d7c0f", "#1e3a1e");
    gradEllipse(ctx, cx + 1, cy + 2, 6.5, 8, 0.2, "#854d0e", "#451a03");
    // Голова и длинное ухо
    gradEllipse(ctx, cx + 3, cy - 10, 7, 6.5, 0.1, "#84cc16", "#3f6212");
    polyPath(ctx, [[cx - 2, cy - 11], [cx - 11, cy - 15], [cx - 3, cy - 8]], "#65a30d");
    // Капюшон
    polyPath(ctx, [[cx - 4, cy - 11], [cx + 2, cy - 18], [cx + 9, cy - 13], [cx + 1, cy - 10]], "#365314");
    eyeDot(ctx, cx + 6.5, cy - 10.5, 1.7, "#fde047");
    // Рука с кинжалом
    limb(ctx, cx + 2, cy, cx + 9 + p.swing * 2, cy + 3, 2.8, "#65a30d");
    drawSword(ctx, cx + 10 + p.swing * 2, cy + 3, 10, 1.25, "#e2e8f0", "#64748b", "#d97706");
  } else if (p.dir === "front") {
    limb(ctx, cx - 4, cy + 7, cx - 5, BASELINE_Y - 1 + p.stride * 2, 3.2, "#4d7c0f");
    limb(ctx, cx + 4, cy + 7, cx + 5, BASELINE_Y - 1 - p.stride * 2, 3.2, "#65a30d");
    cloakPath(ctx, cx, cy - 5, 11, 16, 15, p.stride, "#3f6212", "#1a2e05");
    gradEllipse(ctx, cx, cy + 2, 6.8, 8, 0, "#92400e", "#451a03");
    // Уши
    polyPath(ctx, [[cx - 6, cy - 10], [cx - 15, cy - 14], [cx - 6, cy - 7]], "#65a30d");
    polyPath(ctx, [[cx + 6, cy - 10], [cx + 15, cy - 14], [cx + 6, cy - 7]], "#65a30d");
    gradEllipse(ctx, cx, cy - 10, 7, 6.5, 0, "#84cc16", "#3f6212");
    polyPath(ctx, [[cx - 8, cy - 11], [cx, cy - 19], [cx + 8, cy - 11], [cx, cy - 13]], "#365314");
    eyeDot(ctx, cx - 3, cy - 10, 1.7, "#fde047");
    eyeDot(ctx, cx + 3, cy - 10, 1.7, "#fde047");
    limb(ctx, cx + 6, cy, cx + 10, cy + 4 + p.stride * 2, 2.8, "#65a30d");
    drawSword(ctx, cx + 10, cy + 4 + p.stride * 2, 10, 0.5, "#e2e8f0", "#64748b", "#d97706");
  } else {
    limb(ctx, cx - 4, cy + 7, cx - 5, BASELINE_Y - 1 + p.stride * 2, 3.2, "#4d7c0f");
    limb(ctx, cx + 4, cy + 7, cx + 5, BASELINE_Y - 1 - p.stride * 2, 3.2, "#65a30d");
    cloakPath(ctx, cx, cy - 6, 12, 17, 16, p.stride, "#3f6212", "#1a2e05");
    roundBox(ctx, cx - 5, cy - 4, 10, 11, 3, "#92400e", "#451a03");
    polyPath(ctx, [[cx - 6, cy - 11], [cx - 14, cy - 14], [cx - 6, cy - 8]], "#4d7c0f");
    polyPath(ctx, [[cx + 6, cy - 11], [cx + 14, cy - 14], [cx + 6, cy - 8]], "#4d7c0f");
    gradEllipse(ctx, cx, cy - 11, 7.2, 6.8, 0, "#365314", "#1a2e05");
  }
}

// 3. Скелет — костяной воин с рёбрами, щитом и мечом
function drawSkeleton(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 34 + p.bob;
  const s = p.stride * 4;
  groundShadow(ctx, cx, 11, 3.2, BASELINE_Y, 0.34);

  if (p.dir === "side") {
    limb(ctx, cx - 2, cy + 8, cx - 3 - s, BASELINE_Y - 1, 2.8, "#cbd5e1");
    limb(ctx, cx + 2, cy + 8, cx + 3 + s, BASELINE_Y - 1, 2.8, "#f1f5f9");
    // Таз и рёбра
    gradEllipse(ctx, cx, cy + 7, 5.5, 3, 0, "#cbd5e1", "#64748b");
    cloakPath(ctx, cx - 1, cy + 5, 8, 10, 8, -p.stride, "#4c1d95", "#1e1b4b");
    gradEllipse(ctx, cx, cy - 1, 6, 7.5, 0.08, "#e2e8f0", "#64748b");
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.2;
    for (let r = -4; r <= 2; r += 3) {
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy + r);
      ctx.lineTo(cx + 4, cy + r);
      ctx.stroke();
    }
    // Череп
    gradEllipse(ctx, cx + 1, cy - 13, 6.5, 6.5, 0, "#f8fafc", "#94a3b8");
    eyeDot(ctx, cx + 4.5, cy - 13.5, 1.8, "#06b6d4");
    // Рука с мечом и щитом
    limb(ctx, cx + 2, cy - 3, cx + 8, cy + 2, 2.6, "#e2e8f0");
    drawSword(ctx, cx + 9, cy + 2, 13, 0.6 + p.swing * 0.25, "#e2e8f0", "#64748b", "#eab308");
    drawShield(ctx, cx - 2, cy + 1, 5, 7, "#94a3b8", "#334155", "#0f172a", "#06b6d4");
  } else if (p.dir === "front") {
    limb(ctx, cx - 4, cy + 8, cx - 4.5, BASELINE_Y - 1 + p.stride * 2.5, 2.8, "#cbd5e1");
    limb(ctx, cx + 4, cy + 8, cx + 4.5, BASELINE_Y - 1 - p.stride * 2.5, 2.8, "#f1f5f9");
    cloakPath(ctx, cx, cy + 5, 10, 12, 8, 0, "#4c1d95", "#1e1b4b");
    gradEllipse(ctx, cx, cy - 1, 7, 8, 0, "#e2e8f0", "#64748b");
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.3;
    for (let r = -4; r <= 2; r += 3) {
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy + r);
      ctx.lineTo(cx + 5, cy + r);
      ctx.stroke();
    }
    gradEllipse(ctx, cx, cy - 13, 6.8, 6.5, 0, "#f8fafc", "#94a3b8");
    roundBox(ctx, cx - 3.5, cy - 8.5, 7, 3, 1, "#e2e8f0", "#94a3b8");
    eyeDot(ctx, cx - 2.6, cy - 13.5, 1.8, "#06b6d4");
    eyeDot(ctx, cx + 2.6, cy - 13.5, 1.8, "#06b6d4");
    drawShield(ctx, cx - 9, cy + 1, 5.2, 7.2, "#94a3b8", "#334155", "#0f172a", "#06b6d4");
    drawSword(ctx, cx + 10, cy + 1, 13, 0.35 + p.stride * 0.2, "#e2e8f0", "#64748b", "#eab308");
  } else {
    limb(ctx, cx - 4, cy + 8, cx - 4.5, BASELINE_Y - 1 + p.stride * 2.5, 2.8, "#cbd5e1");
    limb(ctx, cx + 4, cy + 8, cx + 4.5, BASELINE_Y - 1 - p.stride * 2.5, 2.8, "#f1f5f9");
    cloakPath(ctx, cx, cy - 5, 12, 14, 18, p.stride, "#4c1d95", "#1e1b4b");
    gradEllipse(ctx, cx, cy - 13, 6.8, 6.5, 0, "#e2e8f0", "#64748b");
  }
}

// 4. Паук — хитиновый паук с 8 изогнутыми лапами, узором и алыми глазами
function drawSpider(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 38 + Math.abs(p.stride) * -1.2;
  groundShadow(ctx, cx, 17, 4, BASELINE_Y, 0.34);

  if (p.dir === "side") {
    // 4 дальние лапы + 4 ближние
    for (let i = 0; i < 4; i++) {
      const ph = ((p.frame + i) % 4) - 1.5;
      const sx = cx - 8 + i * 5.5;
      const footX = sx + ph * 2.6;
      const footY = BASELINE_Y - (i === p.frame ? 3 : 0);
      bentLimb(ctx, sx, cy + 1, sx - 2, cy - 9, footX - 4, footY - 2, 2.0, "#1e1b4b");
      bentLimb(ctx, sx, cy + 3, sx + 4, cy - 7, footX + 5, footY, 2.3, "#4338ca");
    }
    // Брюшко с фиолетовым ядовитым узором
    gradEllipse(ctx, cx - 8, cy - 2, 10, 8.5, -0.2, "#581c87", "#1e1b4b");
    radCircle(ctx, cx - 9, cy - 3, 4, "#c084fc", "rgba(168,85,247,0)");
    // Головогрудь + жвалы
    gradEllipse(ctx, cx + 6, cy + 2, 7.5, 6, 0.1, "#4338ca", "#1e1b4b");
    eyeDot(ctx, cx + 10.5, cy, 1.7, "#ef4444");
    eyeDot(ctx, cx + 8, cy + 2.5, 1.3, "#fca5a5");
    curvedHorn(ctx, cx + 12, cy + 4, cx + 16, cy + 8, cx + 15, cy + 4, 2.2, "#22c55e");
  } else {
    // 8 симметричных лап
    for (let side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const lift = (p.frame + i + (side > 0 ? 2 : 0)) % 4 === 0 ? -3 : 0;
        const yOff = -4 + i * 3.5;
        const span = 14 + (i === 1 || i === 2 ? 4 : 0);
        bentLimb(
          ctx,
          cx + side * 6,
          cy + yOff * 0.4,
          cx + side * (span - 3),
          cy - 10 + yOff,
          cx + side * span,
          BASELINE_Y - 1 + lift,
          2.2,
          "#312e81",
        );
      }
    }
    if (p.dir === "front") {
      gradEllipse(ctx, cx, cy - 4, 10.5, 9.5, 0, "#581c87", "#1e1b4b");
      radCircle(ctx, cx, cy - 6, 4, "#c084fc", "rgba(168,85,247,0)");
      gradEllipse(ctx, cx, cy + 4, 8, 6.5, 0, "#4338ca", "#1e1b4b");
      eyeDot(ctx, cx - 3, cy + 3.5, 1.8, "#ef4444");
      eyeDot(ctx, cx + 3, cy + 3.5, 1.8, "#ef4444");
      eyeDot(ctx, cx - 5.2, cy + 5, 1.1, "#fca5a5");
      eyeDot(ctx, cx + 5.2, cy + 5, 1.1, "#fca5a5");
      curvedHorn(ctx, cx - 3, cy + 8, cx - 2, cy + 13, cx - 5, cy + 11, 2.2, "#22c55e");
      curvedHorn(ctx, cx + 3, cy + 8, cx + 2, cy + 13, cx + 5, cy + 11, 2.2, "#22c55e");
    } else {
      gradEllipse(ctx, cx, cy + 2, 7.5, 6, 0, "#312e81", "#1e1b4b");
      gradEllipse(ctx, cx, cy - 2, 11, 10, 0, "#581c87", "#1e1b4b");
      radCircle(ctx, cx, cy - 3, 4.5, "#a855f7", "rgba(88,28,135,0)");
    }
  }
}

// 5. Орк — массивный воин с железными наплечниками, клыками и боевым топором
function drawOrc(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 34 + p.bob;
  const s = p.stride * 4;
  groundShadow(ctx, cx, 13, 3.5, BASELINE_Y, 0.36);

  if (p.dir === "side") {
    limb(ctx, cx - 3, cy + 7, cx - 4 - s, BASELINE_Y - 1, 4.2, "#14532d");
    limb(ctx, cx + 3, cy + 7, cx + 4 + s, BASELINE_Y - 1, 4.2, "#15803d");
    // Кожаная броня + наплечник
    gradEllipse(ctx, cx, cy + 1, 9, 10.5, 0.1, "#16a34a", "#14532d");
    roundBox(ctx, cx - 8, cy + 1, 16, 7, 2.5, "#475569", "#1e293b");
    gradEllipse(ctx, cx - 1, cy - 5, 6.5, 4.8, -0.2, "#94a3b8", "#334155");
    // Голова, красный ирокез, клык
    gradEllipse(ctx, cx + 3, cy - 12, 7.2, 6.8, 0, "#22c55e", "#15803d");
    polyPath(ctx, [[cx - 2, cy - 16], [cx + 2, cy - 24], [cx + 7, cy - 17]], "#dc2626");
    eyeDot(ctx, cx + 6.5, cy - 13, 1.7, "#ef4444");
    curvedHorn(ctx, cx + 8, cy - 8, cx + 12, cy - 12, cx + 11, cy - 8, 2.2, "#fef08a");
    // Боевой топор
    limb(ctx, cx + 3, cy - 2, cx + 10, cy + 4 + p.swing * 2, 3.4, "#16a34a");
    ctx.save();
    ctx.translate(cx + 11, cy + 4 + p.swing * 2);
    ctx.rotate(0.5 + p.swing * 0.25);
    limb(ctx, 0, 5, 0, -14, 2.0, "#78350f");
    polyPath(ctx, [[0, -14], [9, -18], [10, -7], [0, -9]], "#cbd5e1");
    ctx.restore();
  } else {
    limb(ctx, cx - 5, cy + 7, cx - 5.5, BASELINE_Y - 1 + p.stride * 2.5, 4.2, "#14532d");
    limb(ctx, cx + 5, cy + 7, cx + 5.5, BASELINE_Y - 1 - p.stride * 2.5, 4.2, "#15803d");
    gradEllipse(ctx, cx, cy + 1, 10, 10.5, 0, "#16a34a", "#14532d");
    roundBox(ctx, cx - 9, cy, 18, 8, 3, "#475569", "#1e293b");
    gradEllipse(ctx, cx - 10, cy - 5, 5.5, 4.2, -0.3, "#94a3b8", "#334155");
    gradEllipse(ctx, cx + 10, cy - 5, 5.5, 4.2, 0.3, "#94a3b8", "#334155");
    gradEllipse(ctx, cx, cy - 12, 7.5, 6.8, 0, "#22c55e", "#15803d");
    polyPath(ctx, [[cx - 3, cy - 17], [cx, cy - 25], [cx + 3, cy - 17]], "#dc2626");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 3, cy - 13, 1.7, "#ef4444");
      eyeDot(ctx, cx + 3, cy - 13, 1.7, "#ef4444");
      curvedHorn(ctx, cx - 4.5, cy - 8, cx - 6, cy - 12, cx - 6.5, cy - 9, 2.0, "#fef08a");
      curvedHorn(ctx, cx + 4.5, cy - 8, cx + 6, cy - 12, cx + 6.5, cy - 9, 2.0, "#fef08a");
      ctx.save();
      ctx.translate(cx + 12, cy + 3 + p.stride * 2);
      ctx.rotate(0.25);
      limb(ctx, 0, 5, 0, -14, 2.0, "#78350f");
      polyPath(ctx, [[0, -14], [8, -18], [9, -7], [0, -9]], "#cbd5e1");
      ctx.restore();
    }
  }
}

// 6. Теневой фантом — парящий дух в балахоне с косой и синими глазами
function drawShadowPhantom(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 2.5;
  const cx = 32;
  const cy = 32 + hover;
  groundShadow(ctx, cx, 11, 3, BASELINE_Y, 0.25);
  softGlow(ctx, cx, cy + 2, 22, "rgba(56, 189, 248, 0.28)", "rgba(2, 6, 23, 0)");

  // Рваный парящий балахон
  cloakPath(ctx, cx, cy - 12, 14, 24, 31, Math.cos(p.wave) * 2.5, "#1e293b", "#020617", "#38bdf8");
  // Капюшон
  gradEllipse(ctx, cx + (p.dir === "side" ? 2 : 0), cy - 13, 8.5, 9, 0, "#334155", "#020617");
  if (p.dir === "front") {
    gradEllipse(ctx, cx, cy - 12, 5.5, 6, 0, "#020617", "#000000");
    eyeDot(ctx, cx - 2.3, cy - 12.5, 1.7, "#38bdf8");
    eyeDot(ctx, cx + 2.3, cy - 12.5, 1.7, "#38bdf8");
  } else if (p.dir === "side") {
    gradEllipse(ctx, cx + 4, cy - 12, 4.5, 5.5, 0, "#020617", "#000000");
    eyeDot(ctx, cx + 5.5, cy - 12.5, 1.8, "#38bdf8");
  }
  // Коса фантома
  ctx.save();
  ctx.translate(cx + (p.dir === "side" ? 7 : 11), cy + 2);
  ctx.rotate(p.dir === "side" ? 0.35 : 0.15);
  limb(ctx, 0, 14, 0, -18, 2.0, "#475569");
  curvedHorn(ctx, 0, -18, -14, -12, -8, -21, 4.2, "#7dd3fc");
  ctx.restore();
}

// 7. Бронированный рыцарь — стальной латник с плюмажем, щитом и мечом
function drawKnight(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 33 + p.bob;
  const s = p.stride * 3.5;
  groundShadow(ctx, cx, 13, 3.6, BASELINE_Y, 0.38);

  if (p.dir === "side") {
    limb(ctx, cx - 2, cy + 8, cx - 3 - s, BASELINE_Y - 1, 4.2, "#334155");
    limb(ctx, cx + 2, cy + 8, cx + 3 + s, BASELINE_Y - 1, 4.2, "#64748b");
    cloakPath(ctx, cx - 4, cy - 4, 9, 14, 20, -p.stride * 1.5, "#dc2626", "#7f1d1d");
    roundBox(ctx, cx - 7, cy - 5, 15, 16, 4, "#94a3b8", "#334155");
    gradEllipse(ctx, cx, cy - 4, 6, 4.5, 0, "#e2e8f0", "#475569");
    // Шлем с плюмажем
    roundBox(ctx, cx - 5, cy - 19, 13, 13, 5, "#e2e8f0", "#475569");
    polyPath(ctx, [[cx - 6, cy - 18], [cx - 12, cy - 23], [cx - 1, cy - 24], [cx + 4, cy - 18]], "#ef4444");
    ctx.fillStyle = "#090a0f";
    ctx.fillRect(cx + 2, cy - 14, 5, 2.5);
    eyeDot(ctx, cx + 5, cy - 12.8, 1.3, "#38bdf8");
    drawSword(ctx, cx + 10, cy + 2, 16, 0.75 + p.swing * 0.2, "#f8fafc", "#94a3b8", "#eab308");
    drawShield(ctx, cx - 1, cy + 2, 6.5, 9, "#eab308", "#dc2626", "#7f1d1d", "#fde047");
  } else {
    limb(ctx, cx - 5, cy + 8, cx - 5.5, BASELINE_Y - 1 + p.stride * 2, 4.2, "#334155");
    limb(ctx, cx + 5, cy + 8, cx + 5.5, BASELINE_Y - 1 - p.stride * 2, 4.2, "#64748b");
    if (p.dir === "back") {
      cloakPath(ctx, cx, cy - 6, 16, 20, 22, p.stride, "#dc2626", "#7f1d1d", "#eab308");
    }
    roundBox(ctx, cx - 9, cy - 5, 18, 16, 4.5, "#94a3b8", "#334155");
    gradEllipse(ctx, cx - 10, cy - 4, 5, 4, -0.3, "#e2e8f0", "#475569");
    gradEllipse(ctx, cx + 10, cy - 4, 5, 4, 0.3, "#e2e8f0", "#475569");
    roundBox(ctx, cx - 6.5, cy - 19, 13, 13, 5, "#e2e8f0", "#475569");
    polyPath(ctx, [[cx - 3, cy - 19], [cx, cy - 26], [cx + 3, cy - 19]], "#ef4444");
    if (p.dir === "front") {
      ctx.fillStyle = "#090a0f";
      ctx.fillRect(cx - 4.5, cy - 14, 9, 2.5);
      eyeDot(ctx, cx - 2.3, cy - 12.8, 1.2, "#38bdf8");
      eyeDot(ctx, cx + 2.3, cy - 12.8, 1.2, "#38bdf8");
      drawShield(ctx, cx - 11, cy + 2, 6, 8.5, "#eab308", "#dc2626", "#7f1d1d", "#fde047");
      drawSword(ctx, cx + 12, cy + 2, 16, 0.35, "#f8fafc", "#94a3b8", "#eab308");
    }
  }
}

// 8. Магматический голем — обсидиановый гигант с пылающими лавовыми разломами
function drawMagmaGolem(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 32 + p.bob;
  const s = p.stride * 3.5;
  groundShadow(ctx, cx, 14, 3.8, BASELINE_Y, 0.4);
  softGlow(ctx, cx, cy, 22, "rgba(249, 115, 22, 0.32)", "rgba(0,0,0,0)");

  if (p.dir === "side") {
    limb(ctx, cx - 3, cy + 9, cx - 4 - s, BASELINE_Y - 1, 5.2, "#292524");
    limb(ctx, cx + 3, cy + 9, cx + 4 + s, BASELINE_Y - 1, 5.2, "#44403c");
    gradEllipse(ctx, cx, cy, 11, 12, 0.12, "#57534e", "#0c0a09");
    // Лавовые трещины на теле
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 6);
    ctx.lineTo(cx + 2, cy);
    ctx.lineTo(cx - 2, cy + 7);
    ctx.stroke();
    radCircle(ctx, cx + 3, cy - 1, 3.5, "#fef08a", "#ea580c");
    // Голова и пылающий глаз
    gradEllipse(ctx, cx + 2, cy - 13, 7, 6.2, 0, "#44403c", "#0c0a09");
    eyeDot(ctx, cx + 6, cy - 13, 2.0, "#fde047");
    // Массивная рука
    limb(ctx, cx + 3, cy - 2, cx + 10, cy + 6 + p.swing * 2.5, 4.8, "#57534e");
    radCircle(ctx, cx + 10, cy + 6 + p.swing * 2.5, 3.2, "#f97316", "#9a3412", INK, 1.3);
  } else {
    limb(ctx, cx - 6, cy + 9, cx - 6.5, BASELINE_Y - 1 + p.stride * 2, 5.4, "#292524");
    limb(ctx, cx + 6, cy + 9, cx + 6.5, BASELINE_Y - 1 - p.stride * 2, 5.4, "#44403c");
    gradEllipse(ctx, cx, cy, 12.5, 12, 0, "#57534e", "#0c0a09");
    gradEllipse(ctx, cx - 12, cy - 4, 6, 5, -0.3, "#78716c", "#1c1917");
    gradEllipse(ctx, cx + 12, cy - 4, 6, 5, 0.3, "#78716c", "#1c1917");
    // Пылающее сердце и разломы
    radCircle(ctx, cx, cy - 1, 4.2, "#fef9c3", "#f97316");
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 6);
    ctx.lineTo(cx, cy - 1);
    ctx.lineTo(cx + 8, cy - 5);
    ctx.moveTo(cx, cy - 1);
    ctx.lineTo(cx - 4, cy + 8);
    ctx.stroke();
    gradEllipse(ctx, cx, cy - 13, 7.2, 6, 0, "#44403c", "#0c0a09");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 2.8, cy - 13, 1.9, "#fde047");
      eyeDot(ctx, cx + 2.8, cy - 13, 1.9, "#fde047");
    }
    limb(ctx, cx - 11, cy - 2, cx - 14, cy + 7 + p.stride * 2, 4.4, "#44403c");
    limb(ctx, cx + 11, cy - 2, cx + 14, cy + 7 - p.stride * 2, 4.4, "#44403c");
  }
}

// 9. Некромант — тёмный чародей в золочёной мантии, рогатом капюшоне и с посохом душ
function drawNecromancer(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 34 + p.bob * 0.7;
  groundShadow(ctx, cx, 12, 3.2, BASELINE_Y, 0.34);

  if (p.dir === "side") {
    cloakPath(ctx, cx - 1, cy - 8, 12, 20, 29, -p.stride * 1.8, "#6d28d9", "#1e1b4b", "#facc15");
    gradEllipse(ctx, cx + 1, cy - 13, 7.5, 7.5, 0, "#4c1d95", "#1e1b4b");
    curvedHorn(ctx, cx, cy - 17, cx + 5, cy - 25, cx + 1, cy - 22, 2.5, "#cbd5e1");
    eyeDot(ctx, cx + 5, cy - 13.5, 1.8, "#c084fc");
    drawStaff(ctx, cx + 10, cy - 1, 32, 0.16 + p.swing * 0.08, "#581c87", "#e9d5ff", "#9333ea");
  } else {
    cloakPath(ctx, cx, cy - 8, 14, 23, 29, p.stride * 1.4, "#6d28d9", "#1e1b4b", "#facc15");
    gradEllipse(ctx, cx, cy - 13, 7.8, 7.8, 0, "#4c1d95", "#1e1b4b");
    curvedHorn(ctx, cx - 5, cy - 17, cx - 9, cy - 25, cx - 9, cy - 20, 2.4, "#cbd5e1");
    curvedHorn(ctx, cx + 5, cy - 17, cx + 9, cy - 25, cx + 9, cy - 20, 2.4, "#cbd5e1");
    if (p.dir === "front") {
      roundBox(ctx, cx - 4, cy - 8, 8, 17, 2, "#ca8a04", "#713f12", INK, 1.2);
      gradEllipse(ctx, cx, cy - 12.5, 4.8, 5, 0, "#090a0f", "#020617");
      eyeDot(ctx, cx - 2, cy - 13, 1.7, "#c084fc");
      eyeDot(ctx, cx + 2, cy - 13, 1.7, "#c084fc");
      drawStaff(ctx, cx + 12, cy - 1, 32, 0.12, "#581c87", "#e9d5ff", "#9333ea");
    }
  }
}

// 10. Костяной Колосс (Босс) — исполинский костяной повелитель с короной и рунным клинком
function drawBoneColossus(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 30 + p.bob * 0.8;
  const s = p.stride * 3.5;
  groundShadow(ctx, cx, 17, 4.5, BASELINE_Y, 0.42);
  softGlow(ctx, cx, cy - 2, 24, "rgba(45, 212, 191, 0.25)", "rgba(0,0,0,0)");

  if (p.dir === "side") {
    limb(ctx, cx - 4, cy + 10, cx - 5 - s, BASELINE_Y - 1, 4.8, "#94a3b8");
    limb(ctx, cx + 4, cy + 10, cx + 5 + s, BASELINE_Y - 1, 4.8, "#e2e8f0");
    // Гигантская грудная клетка с душой внутри
    gradEllipse(ctx, cx, cy - 1, 11.5, 13, 0.08, "#e2e8f0", "#475569");
    radCircle(ctx, cx + 3, cy - 1, 4.5, "#99f6e4", "#0d9488");
    gradEllipse(ctx, cx - 2, cy - 8, 7, 5, 0, "#cbd5e1", "#475569");
    // Коронованный череп
    gradEllipse(ctx, cx + 2, cy - 16, 7.5, 7.5, 0, "#f8fafc", "#94a3b8");
    curvedHorn(ctx, cx, cy - 20, cx - 6, cy - 28, cx - 5, cy - 23, 3.0, "#eab308");
    eyeDot(ctx, cx + 6, cy - 16.5, 2.1, "#2dd4bf");
    // Рунный двуручный клинок
    drawSword(ctx, cx + 13, cy + 3, 24, 0.45 + p.swing * 0.15, "#5eead4", "#0f766e", "#eab308");
  } else {
    limb(ctx, cx - 7, cy + 10, cx - 7.5, BASELINE_Y - 1 + p.stride * 2, 5.0, "#94a3b8");
    limb(ctx, cx + 7, cy + 10, cx + 7.5, BASELINE_Y - 1 - p.stride * 2, 5.0, "#e2e8f0");
    cloakPath(ctx, cx, cy - 9, 18, 26, 28, p.stride, "#334155", "#0f172a", "#14b8a6");
    gradEllipse(ctx, cx, cy - 1, 12.5, 13, 0, "#e2e8f0", "#475569");
    gradEllipse(ctx, cx - 13, cy - 7, 6.5, 5, -0.35, "#f1f5f9", "#475569");
    gradEllipse(ctx, cx + 13, cy - 7, 6.5, 5, 0.35, "#f1f5f9", "#475569");
    if (p.dir === "front") {
      radCircle(ctx, cx, cy - 1, 4.8, "#99f6e4", "#0d9488");
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.6;
      for (let r = -6; r <= 4; r += 4.5) {
        ctx.beginPath();
        ctx.moveTo(cx - 8, cy + r);
        ctx.lineTo(cx + 8, cy + r);
        ctx.stroke();
      }
      drawSword(ctx, cx + 16, cy + 3, 24, 0.2, "#5eead4", "#0f766e", "#eab308");
    }
    gradEllipse(ctx, cx, cy - 16, 8, 7.5, 0, "#f8fafc", "#94a3b8");
    // Золотая корона с рогами
    polyPath(ctx, [[cx - 7, cy - 20], [cx - 8, cy - 27], [cx - 3, cy - 23], [cx, cy - 28], [cx + 3, cy - 23], [cx + 8, cy - 27], [cx + 7, cy - 20]], "#facc15");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 3, cy - 16.5, 2.0, "#2dd4bf");
      eyeDot(ctx, cx + 3, cy - 16.5, 2.0, "#2dd4bf");
    }
  }
}

export function drawTier1Smooth(
  ctx: CanvasRenderingContext2D,
  mobId: number,
  pose: MobPose,
) {
  switch (mobId) {
    case 1: drawSlime(ctx, pose); break;
    case 2: drawGoblin(ctx, pose); break;
    case 3: drawSkeleton(ctx, pose); break;
    case 4: drawSpider(ctx, pose); break;
    case 5: drawOrc(ctx, pose); break;
    case 6: drawShadowPhantom(ctx, pose); break;
    case 7: drawKnight(ctx, pose); break;
    case 8: drawMagmaGolem(ctx, pose); break;
    case 9: drawNecromancer(ctx, pose); break;
    case 10: drawBoneColossus(ctx, pose); break;
  }
}
