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
  drawShield,
  drawSword,
} from "./drawHelpers";

// 11. Споровик — грибной лесной житель со шляпкой мухомора и парящими спорами
function drawSporeling(ctx: CanvasRenderingContext2D, p: MobPose) {
  const f = p.frame;
  const cx = 32;
  const squishX = [1.06, 0.96, 0.94, 1.03][f];
  const lift = f === 2 ? -3 : 0;
  const cy = 40 + lift;
  groundShadow(ctx, cx, 13 * squishX, 3.3, BASELINE_Y, f === 2 ? 0.25 : 0.36);

  // Кремовые ножки и ножка гриба
  limb(ctx, cx - 4, cy + 7, cx - 4.5, BASELINE_Y - 1 + p.stride * 2, 3.4, "#fef3c7");
  limb(ctx, cx + 4, cy + 7, cx + 4.5, BASELINE_Y - 1 - p.stride * 2, 3.4, "#fde68a");
  gradEllipse(ctx, cx, cy, 8.5 * squishX, 10, 0, "#fef9c3", "#d6b88d");
  // Моховая накидка
  cloakPath(ctx, cx, cy - 2, 12, 16, 10, p.stride, "#4d7c0f", "#14532d");

  // Красная шляпка с белыми пятнами
  ctx.save();
  const capY = cy - 11;
  const capG = ctx.createRadialGradient(cx - 5, capY - 6, 2, cx, capY, 17);
  capG.addColorStop(0, "#f87171");
  capG.addColorStop(0.6, "#dc2626");
  capG.addColorStop(1, "#7f1d1d");
  ctx.fillStyle = capG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.ellipse(cx, capY, 16 * squishX, 10.5, 0, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(cx + 16 * squishX, capY + 4, cx, capY + 3);
  ctx.quadraticCurveTo(cx - 16 * squishX, capY + 4, cx - 16 * squishX, capY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Пятна на шляпке
  radCircle(ctx, cx - 6, capY - 5, 2.8, "#ffffff", "#fef3c7");
  radCircle(ctx, cx + 5, capY - 6, 2.3, "#ffffff", "#fef3c7");
  radCircle(ctx, cx, capY - 8, 1.8, "#ffffff", "#fef3c7");

  // Споры вокруг
  radCircle(ctx, cx - 16, cy - 14 + p.stride * 2, 1.7, "#bef264", "rgba(190,242,100,0)");
  radCircle(ctx, cx + 17, cy - 10 - p.stride * 2, 1.7, "#bef264", "rgba(190,242,100,0)");

  if (p.dir === "front") {
    eyeDot(ctx, cx - 3, cy - 1, 1.8, "#14532d");
    eyeDot(ctx, cx + 3, cy - 1, 1.8, "#14532d");
  } else if (p.dir === "side") {
    eyeDot(ctx, cx + 4.5, cy - 1, 1.8, "#14532d");
  }
}

// 12. Болотная пиявка / ползун (резервный id 12)
function drawSwampCrawler(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 40 + p.bob;
  groundShadow(ctx, cx, 14, 3.3, BASELINE_Y, 0.34);
  gradEllipse(ctx, cx, cy + 2, 14, 9, p.stride * 0.08, "#10b981", "#064e3b");
  polyPath(ctx, [[cx - 6, cy - 7], [cx - 2, cy - 14], [cx + 2, cy - 7], [cx + 6, cy - 13], [cx + 9, cy - 6]], "#34d399");
  if (p.dir !== "back") {
    eyeDot(ctx, cx + (p.dir === "side" ? 8 : 4), cy, 2.0, "#fde047");
  }
}

// 13. Болотный гуль — сгорбленный вурдалак с длинными когтями и светящимися глазами
function drawSwampGhoul(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 36 + p.bob;
  const s = p.stride * 4;
  groundShadow(ctx, cx, 12, 3.2, BASELINE_Y, 0.34);

  if (p.dir === "side") {
    bentLimb(ctx, cx - 3, cy + 6, cx - 5, cy + 12, cx - 4 - s, BASELINE_Y - 1, 3.4, "#3f6212");
    bentLimb(ctx, cx + 2, cy + 6, cx + 5, cy + 12, cx + 4 + s, BASELINE_Y - 1, 3.4, "#65a30d");
    cloakPath(ctx, cx - 2, cy - 2, 11, 14, 13, -p.stride, "#365314", "#1a2e05");
    gradEllipse(ctx, cx + 1, cy - 1, 8, 9, 0.35, "#84cc16", "#3f6212");
    gradEllipse(ctx, cx + 6, cy - 9, 6.2, 5.8, 0.2, "#a3e635", "#4d7c0f");
    eyeDot(ctx, cx + 9, cy - 9.5, 1.8, "#fef08a");
    bentLimb(ctx, cx + 4, cy - 1, cx + 12, cy + 2, cx + 14, cy + 7 + p.swing * 2, 3.0, "#84cc16");
    curvedHorn(ctx, cx + 14, cy + 7 + p.swing * 2, cx + 18, cy + 11 + p.swing * 2, cx + 17, cy + 8, 1.8, "#fef9c3");
  } else {
    limb(ctx, cx - 4.5, cy + 7, cx - 5, BASELINE_Y - 1 + p.stride * 2, 3.4, "#3f6212");
    limb(ctx, cx + 4.5, cy + 7, cx + 5, BASELINE_Y - 1 - p.stride * 2, 3.4, "#65a30d");
    cloakPath(ctx, cx, cy, 13, 17, 13, p.stride, "#365314", "#1a2e05");
    gradEllipse(ctx, cx, cy - 2, 8.5, 8.5, 0, "#84cc16", "#3f6212");
    gradEllipse(ctx, cx, cy - 10, 6.5, 6, 0, "#a3e635", "#4d7c0f");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 2.5, cy - 10, 1.8, "#fef08a");
      eyeDot(ctx, cx + 2.5, cy - 10, 1.8, "#fef08a");
    }
    bentLimb(ctx, cx - 7, cy - 2, cx - 12, cy + 4, cx - 11, cy + 10 + p.stride * 2, 2.8, "#65a30d");
    bentLimb(ctx, cx + 7, cy - 2, cx + 12, cy + 4, cx + 11, cy + 10 - p.stride * 2, 2.8, "#65a30d");
  }
}

// 14. Болотный скорпион — панцирь, клешни и загнутый ядовитый хвост
function drawScorpion(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 41 + Math.abs(p.stride) * -1;
  groundShadow(ctx, cx, 16, 3.8, BASELINE_Y, 0.34);

  if (p.dir === "side") {
    for (let i = 0; i < 4; i++) {
      const lx = cx - 6 + i * 4.5;
      const move = ((p.frame + i) % 4) - 1.5;
      bentLimb(ctx, lx, cy + 2, lx + 1, cy - 3, lx + move * 2, BASELINE_Y - 1, 2.2, "#115e59");
    }
    // Сегментированный хвост дугой
    const tailSway = Math.sin(p.wave) * 1.8;
    bentLimb(ctx, cx - 8, cy, cx - 18, cy - 11, cx - 4, cy - 16 + tailSway * 0.4, 3.8, "#0f766e");
    let tipX = cx - 4;
    let tipY = cy - 16 + tailSway * 0.4;
    for (let t = 0; t < 4; t++) {
      const frac = t / 3;
      const a = 2.75 - frac * 1.65;
      const tx = cx - 7 + Math.cos(a) * 10.5;
      const ty = cy - 4 - Math.sin(a) * 11.5 + tailSway * frac * 0.5;
      radCircle(ctx, tx, ty, 3.6 - t * 0.3, "#2dd4bf", "#134e4a", INK, 1.2);
      tipX = tx;
      tipY = ty;
    }
    curvedHorn(ctx, tipX, tipY - 1, tipX + 7, tipY + 3, tipX + 4, tipY - 4, 2.8, "#a3e635");
    // Тело и клешня
    gradEllipse(ctx, cx, cy + 1, 10, 6.5, 0, "#14b8a6", "#115e59");
    bentLimb(ctx, cx + 8, cy + 2, cx + 14, cy + 1, cx + 17, cy - 2, 2.8, "#2dd4bf");
    radCircle(ctx, cx + 18, cy - 3, 4.2, "#2dd4bf", "#0f766e", INK, 1.4);
    eyeDot(ctx, cx + 8, cy - 1, 1.5, "#fde047");
  } else {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const yOff = -2 + i * 3;
        bentLimb(ctx, cx + side * 7, cy + yOff, cx + side * 14, cy - 3 + yOff, cx + side * 15, BASELINE_Y - 1 + (i % 2 ? p.stride * 2 : -p.stride * 2), 2.2, "#115e59");
      }
      bentLimb(ctx, cx + side * 6, cy + 3, cx + side * 13, cy + 6, cx + side * 13, cy + 11, 2.8, "#2dd4bf");
      radCircle(ctx, cx + side * 13, cy + 11, 3.8, "#2dd4bf", "#0f766e", INK, 1.3);
    }
    gradEllipse(ctx, cx, cy + 1, 10, 8, 0, "#14b8a6", "#115e59");
    // Хвост над головой
    gradEllipse(ctx, cx, cy - 9, 4.5, 7, 0, "#2dd4bf", "#0f766e");
    curvedHorn(ctx, cx, cy - 14, cx, cy - 21, cx + 3, cy - 18, 2.8, "#a3e635");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 3, cy + 3, 1.6, "#fde047");
      eyeDot(ctx, cx + 3, cy + 3, 1.6, "#fde047");
    }
  }
}

// 15. Рысь — грациозная лесная хищница с кисточками на ушах и прыжком
function drawLynx(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 38 + p.bob;
  const s = p.stride * 5;
  groundShadow(ctx, cx, p.dir === "side" ? 15 : 10, 3.2, BASELINE_Y, 0.32);

  if (p.dir === "side") {
    bentLimb(ctx, cx - 8, cy + 5, cx - 10 - s * 0.4, cy + 10, cx - 11 - s, BASELINE_Y - 1, 3.0, "#b45309");
    bentLimb(ctx, cx + 7, cy + 5, cx + 9 + s * 0.4, cy + 10, cx + 10 + s, BASELINE_Y - 1, 3.2, "#f59e0b");
    gradEllipse(ctx, cx - 1, cy + 2, 11.5, 6.2, 0.05, "#fbbf24", "#b45309");
    // Хвост
    bentLimb(ctx, cx - 11, cy, cx - 16, cy - 3, cx - 17, cy - 7 + p.swing * 2, 3.0, "#d97706");
    // Голова + уши с кисточками
    gradEllipse(ctx, cx + 11, cy - 4, 6.2, 5.5, 0, "#fde68a", "#d97706");
    polyPath(ctx, [[cx + 7, cy - 8], [cx + 9, cy - 16], [cx + 13, cy - 9]], "#d97706");
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + 9, cy - 16);
    ctx.lineTo(cx + 9, cy - 19);
    ctx.stroke();
    eyeDot(ctx, cx + 14, cy - 5, 1.7, "#84cc16");
    // Пятна рыси
    ctx.fillStyle = "#92400e";
    ctx.beginPath();
    ctx.arc(cx - 4, cy + 1, 1.4, 0, Math.PI * 2);
    ctx.arc(cx + 2, cy + 2, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    limb(ctx, cx - 4.5, cy + 6, cx - 5, BASELINE_Y - 1 + p.stride * 2.5, 3.2, "#d97706");
    limb(ctx, cx + 4.5, cy + 6, cx + 5, BASELINE_Y - 1 - p.stride * 2.5, 3.2, "#f59e0b");
    gradEllipse(ctx, cx, cy + 2, 8.5, 8, 0, "#fbbf24", "#b45309");
    gradEllipse(ctx, cx, cy - 7, 7, 6.2, 0, "#fde68a", "#d97706");
    polyPath(ctx, [[cx - 6, cy - 11], [cx - 8, cy - 19], [cx - 2, cy - 12]], "#d97706");
    polyPath(ctx, [[cx + 6, cy - 11], [cx + 8, cy - 19], [cx + 2, cy - 12]], "#d97706");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 2.6, cy - 7.5, 1.7, "#84cc16");
      eyeDot(ctx, cx + 2.6, cy - 7.5, 1.7, "#84cc16");
    }
  }
}

// 16. Страж леса — рогатый друид-латник в дубовых доспехах со щитом и алебардой
function drawForestGuardian(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 32 + p.bob;
  const s = p.stride * 3.5;
  groundShadow(ctx, cx, 14, 3.8, BASELINE_Y, 0.38);

  if (p.dir === "side") {
    limb(ctx, cx - 3, cy + 9, cx - 4 - s, BASELINE_Y - 1, 4.4, "#3f6212");
    limb(ctx, cx + 3, cy + 9, cx + 4 + s, BASELINE_Y - 1, 4.4, "#4d7c0f");
    cloakPath(ctx, cx - 4, cy - 6, 10, 15, 22, -p.stride, "#16a34a", "#14532d");
    roundBox(ctx, cx - 8, cy - 6, 16, 17, 5, "#854d0e", "#451a03");
    gradEllipse(ctx, cx + 1, cy - 15, 7, 6.5, 0, "#a16207", "#451a03");
    curvedHorn(ctx, cx, cy - 20, cx - 6, cy - 28, cx - 1, cy - 25, 2.5, "#fde68a");
    eyeDot(ctx, cx + 5, cy - 15, 1.8, "#4ade80");
    drawShield(ctx, cx - 1, cy + 2, 6.5, 9, "#84cc16", "#78350f", "#451a03", "#4ade80");
    drawSword(ctx, cx + 11, cy + 3, 20, 0.45, "#bef264", "#4d7c0f", "#78350f");
  } else {
    limb(ctx, cx - 5.5, cy + 9, cx - 6, BASELINE_Y - 1 + p.stride * 2, 4.4, "#3f6212");
    limb(ctx, cx + 5.5, cy + 9, cx + 6, BASELINE_Y - 1 - p.stride * 2, 4.4, "#4d7c0f");
    if (p.dir === "back") {
      cloakPath(ctx, cx, cy - 6, 17, 22, 24, p.stride, "#16a34a", "#14532d", "#bef264");
    }
    roundBox(ctx, cx - 10, cy - 6, 20, 17, 5, "#854d0e", "#451a03");
    gradEllipse(ctx, cx - 11, cy - 4, 5.5, 4.5, -0.3, "#65a30d", "#14532d");
    gradEllipse(ctx, cx + 11, cy - 4, 5.5, 4.5, 0.3, "#65a30d", "#14532d");
    gradEllipse(ctx, cx, cy - 15, 7.2, 6.8, 0, "#a16207", "#451a03");
    curvedHorn(ctx, cx - 4, cy - 20, cx - 11, cy - 28, cx - 10, cy - 22, 2.4, "#fde68a");
    curvedHorn(ctx, cx + 4, cy - 20, cx + 11, cy - 28, cx + 10, cy - 22, 2.4, "#fde68a");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 2.6, cy - 15, 1.8, "#4ade80");
      eyeDot(ctx, cx + 2.6, cy - 15, 1.8, "#4ade80");
      drawShield(ctx, cx - 11, cy + 2, 6, 8.5, "#84cc16", "#78350f", "#451a03", "#4ade80");
      drawSword(ctx, cx + 13, cy + 2, 20, 0.2, "#bef264", "#4d7c0f", "#78350f");
    }
  }
}

// 17. Болотный огонёк / Болотный дух — парящий болотный дух с ядром и орбитами лозы
function drawSwampWisp(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 3;
  const cx = 32;
  const cy = 32 + hover;
  groundShadow(ctx, cx, 11, 3, BASELINE_Y, 0.24);
  softGlow(ctx, cx, cy, 22, "rgba(132, 204, 22, 0.55)", "rgba(20, 83, 45, 0)");

  // Плавное плазменное пламя-хвост вверх
  polyPath(
    ctx,
    [
      [cx - 11, cy + 3],
      [cx - 7, cy - 12],
      [cx + p.stride * 3, cy - 23],
      [cx + 8, cy - 11],
      [cx + 11, cy + 3],
      [cx, cy + 12],
    ],
    "rgba(74, 222, 128, 0.65)",
    "#14532d",
    1.4,
  );
  radCircle(ctx, cx, cy, 8.5, "#ecfccb", "#22c55e", "#14532d", 1.3);
  specHighlight(ctx, cx - 2.5, cy - 3, 2.5, 1.5, -0.4, 0.7);
  if (p.dir === "front") {
    eyeDot(ctx, cx - 3, cy, 1.6, "#052e16");
    eyeDot(ctx, cx + 3, cy, 1.6, "#052e16");
  } else if (p.dir === "side") {
    eyeDot(ctx, cx + 3.5, cy, 1.7, "#052e16");
  }
  // Танцующие огоньки-светлячки
  for (let i = 0; i < 3; i++) {
    const a = p.wave + (i * Math.PI * 2) / 3;
    radCircle(ctx, cx + Math.cos(a) * 16, cy + Math.sin(a) * 7, 2.3, "#fef08a", "rgba(132,204,22,0)");
  }
}

// 18. Деревянный голем — мощный голем из коры, сучьев и светящегося янтарного ядра
function drawWoodGolem(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 32 + p.bob;
  const s = p.stride * 3.5;
  groundShadow(ctx, cx, 14, 3.8, BASELINE_Y, 0.38);

  if (p.dir === "side") {
    limb(ctx, cx - 3, cy + 9, cx - 4 - s, BASELINE_Y - 1, 5.2, "#451a03");
    limb(ctx, cx + 3, cy + 9, cx + 4 + s, BASELINE_Y - 1, 5.2, "#78350f");
    gradEllipse(ctx, cx, cy, 10.5, 12, 0.1, "#92400e", "#451a03");
    gradEllipse(ctx, cx, cy - 11, 7, 6.5, 0, "#a16207", "#451a03");
    radCircle(ctx, cx + 3, cy, 3.5, "#fde047", "#d97706");
    eyeDot(ctx, cx + 6, cy - 11, 1.9, "#bef264");
    limb(ctx, cx + 3, cy - 2, cx + 11, cy + 7 + p.swing * 2.5, 4.8, "#78350f");
    radCircle(ctx, cx - 4, cy - 9, 4.2, "#22c55e", "#14532d", INK, 1.2);
  } else {
    limb(ctx, cx - 6, cy + 9, cx - 6.5, BASELINE_Y - 1 + p.stride * 2, 5.4, "#451a03");
    limb(ctx, cx + 6, cy + 9, cx + 6.5, BASELINE_Y - 1 - p.stride * 2, 5.4, "#78350f");
    gradEllipse(ctx, cx, cy, 12, 12, 0, "#92400e", "#451a03");
    gradEllipse(ctx, cx - 12, cy - 4, 6, 5, -0.35, "#22c55e", "#14532d");
    gradEllipse(ctx, cx + 12, cy - 4, 6, 5, 0.35, "#78350f", "#451a03");
    gradEllipse(ctx, cx, cy - 12, 7.2, 6.5, 0, "#a16207", "#451a03");
    curvedHorn(ctx, cx - 4, cy - 17, cx - 8, cy - 24, cx - 8, cy - 19, 2.5, "#78350f");
    if (p.dir === "front") {
      radCircle(ctx, cx, cy, 3.8, "#fde047", "#d97706");
      eyeDot(ctx, cx - 2.6, cy - 12, 1.9, "#bef264");
      eyeDot(ctx, cx + 2.6, cy - 12, 1.9, "#bef264");
    }
    limb(ctx, cx - 11, cy - 2, cx - 14, cy + 8 + p.stride * 2, 4.4, "#78350f");
    limb(ctx, cx + 11, cy - 2, cx + 14, cy + 8 - p.stride * 2, 4.4, "#78350f");
  }
}

// 19. Болотная ведьма — старуха в остроконечной шляпе с посохом и зельем
function drawSwampWitch(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 35 + p.bob * 0.7;
  groundShadow(ctx, cx, 12, 3.2, BASELINE_Y, 0.34);

  if (p.dir === "side") {
    cloakPath(ctx, cx - 1, cy - 7, 11, 20, 27, -p.stride * 1.8, "#3f6212", "#1a2e05", "#a855f7");
    gradEllipse(ctx, cx + 1, cy - 11, 6, 6, 0, "#bef264", "#4d7c0f");
    // Остроконечная шляпа
    polyPath(ctx, [[cx - 10, cy - 14], [cx + 12, cy - 14], [cx + 1, cy - 17]], "#3b0764");
    polyPath(ctx, [[cx - 5, cy - 15], [cx - 2, cy - 28], [cx + 6, cy - 15]], "#581c87");
    eyeDot(ctx, cx + 5, cy - 11, 1.6, "#facc15");
    drawStaff(ctx, cx + 10, cy, 30, 0.14 + p.swing * 0.08, "#78350f", "#a3e635", "#15803d");
  } else {
    cloakPath(ctx, cx, cy - 7, 13, 22, 27, p.stride * 1.3, "#3f6212", "#1a2e05", "#a855f7");
    gradEllipse(ctx, cx, cy - 11, 6.2, 6, 0, "#bef264", "#4d7c0f");
    polyPath(ctx, [[cx - 12, cy - 14], [cx + 12, cy - 14], [cx, cy - 17]], "#3b0764");
    polyPath(ctx, [[cx - 6, cy - 15], [cx + 2, cy - 28], [cx + 6, cy - 15]], "#581c87");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 2.3, cy - 11, 1.6, "#facc15");
      eyeDot(ctx, cx + 2.3, cy - 11, 1.6, "#facc15");
      drawStaff(ctx, cx + 12, cy, 30, 0.12, "#78350f", "#a3e635", "#15803d");
    }
  }
}

// 20. Энт (Босс) — исполинский древень с пышной зелёной кроной и корнями
function drawTreantBoss(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 31 + p.bob * 0.8;
  const s = p.stride * 3;
  groundShadow(ctx, cx, 17, 4.5, BASELINE_Y, 0.42);

  if (p.dir === "side") {
    limb(ctx, cx - 4, cy + 10, cx - 5 - s, BASELINE_Y - 1, 5.4, "#451a03");
    limb(ctx, cx + 4, cy + 10, cx + 5 + s, BASELINE_Y - 1, 5.4, "#78350f");
    gradEllipse(ctx, cx, cy + 1, 11, 14, 0, "#92400e", "#451a03");
    // Пышная крона сверху
    gradEllipse(ctx, cx - 4, cy - 15, 11, 9, 0, "#22c55e", "#14532d");
    gradEllipse(ctx, cx + 5, cy - 17, 9.5, 8, 0, "#4ade80", "#15803d");
    eyeDot(ctx, cx + 6, cy - 5, 2.2, "#fde047");
    bentLimb(ctx, cx + 4, cy, cx + 13, cy + 4, cx + 15, cy + 11 + p.swing * 2, 4.5, "#78350f");
  } else {
    limb(ctx, cx - 7, cy + 10, cx - 8, BASELINE_Y - 1 + p.stride * 2, 5.4, "#451a03");
    limb(ctx, cx + 7, cy + 10, cx + 8, BASELINE_Y - 1 - p.stride * 2, 5.4, "#78350f");
    gradEllipse(ctx, cx, cy + 1, 12.5, 14, 0, "#92400e", "#451a03");
    // Лиственная корона из 3 крон
    gradEllipse(ctx, cx - 10, cy - 14, 9.5, 8, 0, "#22c55e", "#14532d");
    gradEllipse(ctx, cx + 10, cy - 14, 9.5, 8, 0, "#22c55e", "#14532d");
    gradEllipse(ctx, cx, cy - 19, 11, 9.5, 0, "#4ade80", "#15803d");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 4, cy - 5, 2.1, "#fde047");
      eyeDot(ctx, cx + 4, cy - 5, 2.1, "#fde047");
      radCircle(ctx, cx, cy + 4, 3.6, "#fef08a", "#d97706");
    }
    bentLimb(ctx, cx - 11, cy - 1, cx - 16, cy + 4, cx - 15, cy + 11 + p.stride * 2, 4.4, "#78350f");
    bentLimb(ctx, cx + 11, cy - 1, cx + 16, cy + 4, cx + 15, cy + 11 - p.stride * 2, 4.4, "#78350f");
  }
}

export function drawTier2Smooth(
  ctx: CanvasRenderingContext2D,
  mobId: number,
  pose: MobPose,
) {
  switch (mobId) {
    case 11: drawSporeling(ctx, pose); break;
    case 12: drawSwampCrawler(ctx, pose); break;
    case 13: drawSwampGhoul(ctx, pose); break;
    case 14: drawScorpion(ctx, pose); break;
    case 15: drawLynx(ctx, pose); break;
    case 16: drawForestGuardian(ctx, pose); break;
    case 17: drawSwampWisp(ctx, pose); break;
    case 18: drawWoodGolem(ctx, pose); break;
    case 19: drawSwampWitch(ctx, pose); break;
    case 20: drawTreantBoss(ctx, pose); break;
  }
}
