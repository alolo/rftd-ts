import {
  BASELINE_Y,
  INK,
  type MobPose,
  bentLimb,
  cloakPath,
  crystalShard,
  curvedHorn,
  drawShield,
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
} from "./drawHelpers";

// 31: Бес — проворный крылатый чертёнок с рогами, хвостом-пикой и вилами
function drawImp(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 1.8;
  const cx = 32;
  const cy = 34 + hover;
  const flap = Math.cos(p.wave);
  groundShadow(ctx, cx, 11, 3.0, BASELINE_Y, 0.3);

  // Крылышки летучей мыши
  if (p.dir === "side") {
    wingShape(ctx, cx - 2, cy - 4, -1, 14, 11, flap, "#7f1d1d", "#991b1b");
  } else {
    wingShape(ctx, cx - 5, cy - 4, -1, 13, 10, flap, "#7f1d1d", "#991b1b");
    wingShape(ctx, cx + 5, cy - 4, 1, 13, 10, flap, "#7f1d1d", "#991b1b");
  }

  // Хвост с треугольным жалом
  bentLimb(ctx, cx - 2, cy + 7, cx - 12, cy + 12, cx - 16, cy + 4 + p.swing * 2, 2.2, "#b91c1c");
  polyPath(ctx, [[cx - 18, cy + 2 + p.swing * 2], [cx - 13, cy + 4 + p.swing * 2], [cx - 17, cy + 7 + p.swing * 2]], "#dc2626");

  // Копытца
  limb(ctx, cx - 3.5, cy + 8, cx - 4.5, cy + 17 + p.stride * 2, 2.8, "#991b1b");
  limb(ctx, cx + 3.5, cy + 8, cx + 4.5, cy + 17 - p.stride * 2, 2.8, "#991b1b");

  // Тело
  gradEllipse(ctx, cx, cy + 1, 6.5, 8.5, 0, "#ef4444", "#991b1b");

  // Трезубец в руке
  if (p.dir !== "back") {
    const px = p.dir === "side" ? cx + 8 : cx + 10;
    limb(ctx, px, cy + 8, px + 2, cy - 12, 2.0, "#475569");
    polyPath(ctx, [[px - 2, cy - 11], [px + 2, cy - 18], [px + 6, cy - 11], [px + 2, cy - 13]], "#cbd5e1");
  }

  // Голова и рожки
  curvedHorn(ctx, cx - 3, cy - 11, cx - 8, cy - 20, cx - 8, cy - 14, 2.4, "#451a03");
  curvedHorn(ctx, cx + 3, cy - 11, cx + 8, cy - 20, cx + 8, cy - 14, 2.4, "#451a03");
  gradEllipse(ctx, cx, cy - 8, 6.2, 5.5, 0, "#ef4444", "#b91c1c");

  if (p.dir === "front") {
    eyeDot(ctx, cx - 2.3, cy - 8.5, 1.3, "#fde047");
    eyeDot(ctx, cx + 2.3, cy - 8.5, 1.3, "#fde047");
  } else if (p.dir === "side") {
    eyeDot(ctx, cx + 3.0, cy - 8.5, 1.3, "#fde047");
  }
}

// 32: Охотник пустоты — ловкий ассасин в капюшоне с двумя фиолетовыми клинками
function drawVoidStalker(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 34 + p.bob * 0.8;
  const s = p.stride * 4;
  groundShadow(ctx, cx, 12, 3.2, BASELINE_Y, 0.35);

  // Плащ пустоты и шарф
  cloakPath(ctx, cx, cy - 7, 11, 17, 23, p.swing * 1.5, "#3b0764", "#0f0720", "#a855f7");

  // Ноги в стремительном шаге
  limb(ctx, cx - 4, cy + 9, cx - 6 - s * 0.6, BASELINE_Y - 1, 3.2, "#1e1b4b");
  limb(ctx, cx + 4, cy + 9, cx + 6 + s * 0.6, BASELINE_Y - 1, 3.2, "#312e81");

  // Тёмный доспех ассасина
  roundBox(ctx, cx - 6, cy - 6, 12, 15, 3, "#4c1d95", "#1e1b4b");

  // Два изогнутых пустотных клинка
  if (p.dir !== "back") {
    softGlow(ctx, cx - 11, cy + 3, 6, "rgba(192,132,252,0.45)", "rgba(0,0,0,0)");
    softGlow(ctx, cx + 11, cy + 3, 6, "rgba(192,132,252,0.45)", "rgba(0,0,0,0)");
    drawSword(ctx, cx - 10, cy + 4 + p.swing, 14, -0.65, "#f0abfc", "#7e22ce", "#1e1b4b");
    drawSword(ctx, cx + 10, cy + 4 - p.swing, 14, 0.65, "#f0abfc", "#7e22ce", "#1e1b4b");
  }

  // Остроконечный капюшон
  polyPath(
    ctx,
    [
      [cx - 7, cy - 7],
      [cx, cy - 22],
      [cx + 7, cy - 7],
    ],
    "#3b0764",
  );
  if (p.dir === "front") {
    gradEllipse(ctx, cx, cy - 11, 4.5, 4.2, 0, "#09090b", "#09090b", INK, 1);
    eyeDot(ctx, cx - 1.9, cy - 11.5, 1.3, "#e879f9");
    eyeDot(ctx, cx + 1.9, cy - 11.5, 1.3, "#e879f9");
  } else if (p.dir === "side") {
    gradEllipse(ctx, cx + 2, cy - 11, 3.8, 4.2, 0, "#09090b", "#09090b", INK, 1);
    eyeDot(ctx, cx + 3.5, cy - 11.5, 1.3, "#e879f9");
  }
}

// 33: Адская гончая — мускулистая обсидиановая гончая с огненной гривой
function drawHellhound(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 36 + p.bob * 0.8;
  const s = p.stride * 5.5;

  if (p.dir === "side") {
    groundShadow(ctx, cx, 18, 3.8, BASELINE_Y, 0.38);
    // Пылающий хвост
    bentLimb(ctx, cx - 14, cy - 2, cx - 22, cy - 8, cx - 25, cy - 3 + p.swing * 2, 3.2, "#f97316");

    // Дальние лапы
    bentLimb(ctx, cx - 9, cy + 5, cx - 12 - s * 0.5, cy + 12, cx - 10 - s, BASELINE_Y - 1, 3.2, "#1c1917");
    bentLimb(ctx, cx + 9, cy + 5, cx + 11 + s * 0.5, cy + 12, cx + 12 + s, BASELINE_Y - 1, 3.2, "#1c1917");

    // Огненная грива вдоль спины
    polyPath(
      ctx,
      [
        [cx - 8, cy - 5],
        [cx - 2, cy - 12],
        [cx + 3, cy - 7],
        [cx + 9, cy - 15],
        [cx + 14, cy - 7],
      ],
      "#f97316",
    );

    // Тело
    gradEllipse(ctx, cx, cy + 1, 15, 7.2, -0.06, "#44403c", "#0c0a09");

    // Ближние лапы
    bentLimb(ctx, cx - 10, cy + 5, cx - 9 + s * 0.5, cy + 12, cx - 7 + s, BASELINE_Y - 1, 3.5, "#292524");
    bentLimb(ctx, cx + 9, cy + 5, cx + 11 - s * 0.5, cy + 12, cx + 9 - s, BASELINE_Y - 1, 3.5, "#292524");

    // Рогатая морда гончей
    curvedHorn(ctx, cx + 11, cy - 11, cx + 5, cy - 19, cx + 8, cy - 16, 2.8, "#d6d3d1");
    gradEllipse(ctx, cx + 14, cy - 7, 7, 5, 0.08, "#292524", "#0c0a09");
    polyPath(ctx, [[cx + 17, cy - 9], [cx + 25, cy - 7], [cx + 24, cy - 4], [cx + 16, cy - 4]], "#1c1917");
    eyeDot(ctx, cx + 16.5, cy - 8, 1.5, "#ef4444");
  } else {
    groundShadow(ctx, cx, 13, 3.5, BASELINE_Y, 0.36);
    limb(ctx, cx - 6, cy + 5, cx - 7, BASELINE_Y - 1 + s * 0.4, 3.6, "#292524");
    limb(ctx, cx + 6, cy + 5, cx + 7, BASELINE_Y - 1 - s * 0.4, 3.6, "#292524");
    gradEllipse(ctx, cx, cy, 10, 9, 0, "#292524", "#0c0a09");
    gradEllipse(ctx, cx, cy - 5, 11, 6, 0, "#f97316", "#b91c1c");
    curvedHorn(ctx, cx - 5, cy - 11, cx - 10, cy - 19, cx - 9, cy - 15, 2.8, "#d6d3d1");
    curvedHorn(ctx, cx + 5, cy - 11, cx + 10, cy - 19, cx + 9, cy - 15, 2.8, "#d6d3d1");
    gradEllipse(ctx, cx, cy - 8, 7.5, 6.2, 0, "#292524", "#0c0a09");
    if (p.dir === "front") {
      eyeDot(ctx, cx - 3, cy - 8.5, 1.5, "#ef4444");
      eyeDot(ctx, cx + 3, cy - 8.5, 1.5, "#ef4444");
    }
  }
}

// 34: Рыцарь Ада — чёрно-бронзовый латник с пылающим мечом и шипастым щитом
function drawHellKnight(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 33 + p.bob * 0.7;
  const s = p.stride * 2.8;

  if (p.dir === "side") {
    groundShadow(ctx, cx, 12, 3.6, BASELINE_Y, 0.38);
    cloakPath(ctx, cx - 3, cy - 6, 9, 13, 24, p.swing * 1.2, "#991b1b", "#450a0a", "#f97316");
    roundBox(ctx, cx - 3, cy + 10 - s * 0.5, 5.5, 11, 2, "#27272a", "#09090b");
    roundBox(ctx, cx - 5, cy - 8, 11, 19, 3.5, "#3f3f46", "#09090b");
    roundBox(ctx, cx - 2, cy + 10 + s * 0.5, 5.5, 11, 2, "#52525b", "#18181b");
    drawSword(ctx, cx + 10, cy + 4 + p.swing, 20, 0.5, "#fef08a", "#ea580c", "#fbbf24");
    curvedHorn(ctx, cx, cy - 16, cx - 6, cy - 26, cx - 6, cy - 20, 3.0, "#d6d3d1");
    curvedHorn(ctx, cx + 3, cy - 16, cx + 9, cy - 25, cx + 8, cy - 19, 2.8, "#d6d3d1");
    roundBox(ctx, cx - 4, cy - 20, 10, 11, 3, "#52525b", "#18181b");
    eyeDot(ctx, cx + 4, cy - 14, 1.4, "#ef4444");
    drawShield(ctx, cx + 3, cy + 2, 5.2, 7.5, "#f97316", "#27272a", "#09090b", "#ef4444");
    return;
  }

  groundShadow(ctx, cx, 14, 3.8, BASELINE_Y, 0.38);
  cloakPath(ctx, cx, cy - 6, 13, 18, 24, p.swing * 1.2, "#991b1b", "#450a0a", "#f97316");

  roundBox(ctx, cx - 8, cy + 10 + s * 0.4, 6, 11, 2, "#3f3f46", "#18181b");
  roundBox(ctx, cx + 2, cy + 10 - s * 0.4, 6, 11, 2, "#3f3f46", "#18181b");

  // Броня с раскалённым знаком
  roundBox(ctx, cx - 9, cy - 8, 18, 19, 4, "#3f3f46", "#09090b");
  roundBox(ctx, cx - 12, cy - 9, 7, 7, 2.5, "#52525b", "#18181b");
  roundBox(ctx, cx + 5, cy - 9, 7, 7, 2.5, "#52525b", "#18181b");
  if (p.dir === "front") {
    softGlow(ctx, cx, cy + 1, 5, "rgba(249,115,22,0.5)", "rgba(0,0,0,0)");
  }

  // Пылающий двуручник
  if (p.dir !== "back") {
    drawSword(ctx, cx + 12, cy + 4 + p.swing, 21, 0.22, "#fef08a", "#ea580c", "#fbbf24");
  }

  // Рогатый шлем
  curvedHorn(ctx, cx - 5, cy - 15, cx - 12, cy - 25, cx - 11, cy - 19, 3.2, "#d6d3d1");
  curvedHorn(ctx, cx + 5, cy - 15, cx + 12, cy - 25, cx + 11, cy - 19, 3.2, "#d6d3d1");
  roundBox(ctx, cx - 6, cy - 20, 12, 12, 3.5, "#52525b", "#18181b");

  if (p.dir === "front") {
    eyeDot(ctx, cx - 2.3, cy - 14, 1.4, "#ef4444");
    eyeDot(ctx, cx + 2.3, cy - 14, 1.4, "#ef4444");
    drawShield(ctx, cx - 11, cy + 2, 6, 7.5, "#f97316", "#27272a", "#09090b", "#ef4444");
  }
}

// 35: Око пустоты — парящий бехолдер со стебельками-глазами и гигантской радужкой
function drawEyeOfVoid(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 2.2;
  const cx = 32;
  const cy = 31 + hover;
  groundShadow(ctx, cx, 13, 3.4, BASELINE_Y, 0.3);
  softGlow(ctx, cx, cy, 20, "rgba(168,85,247,0.35)", "rgba(0,0,0,0)");

  // Щупальца с маленькими глазками
  const stalks = [
    [-10, -10, -17, -19],
    [-4, -12, -7, -23],
    [4, -12, 7, -23],
    [10, -10, 17, -19],
    [0, -12, 0, -25],
  ];
  for (let i = 0; i < stalks.length; i++) {
    const [sx, sy, ex, ey] = stalks[i];
    const sway = Math.sin(p.wave + i * 1.1) * 2.2;
    bentLimb(ctx, cx + sx, cy + sy, cx + sx + sway, cy + sy - 6, cx + ex + sway, cy + ey, 2.4, "#6b21a8");
    radCircle(ctx, cx + ex + sway, cy + ey, 2.4, "#f0abfc", "#7e22ce", INK, 1.1);
  }

  // Основная сфера
  radCircle(ctx, cx, cy, 13, "#9333ea", "#3b0764", INK, 1.8);

  if (p.dir === "front") {
    radCircle(ctx, cx, cy - 1, 6.2, "#fef08a", "#db2777", INK, 1.4);
    gradEllipse(ctx, cx, cy - 1, 1.5, 4.4, 0, "#09090b", "#09090b", null, 0);
    specHighlight(ctx, cx - 2.2, cy - 3.2, 1.5, 1.2, 0, 0.75);
    // Зубастая пасть снизу
    polyPath(ctx, [[cx - 6, cy + 7], [cx + 6, cy + 7], [cx + 4, cy + 10.5], [cx - 4, cy + 10.5]], "#1e1b4b");
    polyPath(ctx, [[cx - 4, cy + 7], [cx - 2.5, cy + 9.5], [cx - 1, cy + 7]], "#f8fafc", null, 0);
    polyPath(ctx, [[cx + 1, cy + 7], [cx + 2.5, cy + 9.5], [cx + 4, cy + 7]], "#f8fafc", null, 0);
  } else if (p.dir === "side") {
    radCircle(ctx, cx + 6, cy - 1, 5.2, "#fef08a", "#db2777", INK, 1.3);
    gradEllipse(ctx, cx + 7, cy - 1, 1.2, 3.8, 0, "#09090b", "#09090b", null, 0);
  } else {
    // Затылок в чешуе и шипах
    crystalShard(ctx, cx, cy - 2, 5, 9, 0, "#c084fc", "#4c1d95");
    crystalShard(ctx, cx - 6, cy + 2, 4, 7, -0.4, "#c084fc", "#4c1d95");
    crystalShard(ctx, cx + 6, cy + 2, 4, 7, 0.4, "#c084fc", "#4c1d95");
  }
}

// 36: Джаггернаут — гигантская осадная бронемашина на ногах с купольным шлемом
function drawJuggernaut(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 32 + p.bob * 0.6;
  const s = p.stride * 2.3;
  groundShadow(ctx, cx, 17, 4.2, BASELINE_Y, 0.42);

  // Ноги-колонны
  roundBox(ctx, cx - 11, cy + 9 + s * 0.4, 8, 13, 2, "#7f1d1d", "#27272a");
  roundBox(ctx, cx + 3, cy + 9 - s * 0.4, 8, 13, 2, "#7f1d1d", "#27272a");

  // Огромный корпус с куполом шлема прямо в плечах
  roundBox(ctx, cx - 15, cy - 11, 30, 22, 6, "#991b1b", "#450a0a");
  // Огромные шипастые наплечники
  gradEllipse(ctx, cx - 14, cy - 8, 7, 8, -0.3, "#52525b", "#18181b");
  gradEllipse(ctx, cx + 14, cy - 8, 7, 8, 0.3, "#52525b", "#18181b");

  // Купольный шлем внутри плеч
  gradEllipse(ctx, cx + (p.dir === "side" ? 2 : 0), cy - 12, 7.5, 6.5, 0, "#71717a", "#27272a");
  if (p.dir === "front") {
    roundBox(ctx, cx - 4.5, cy - 13, 9, 2.5, 1, "#fbbf24", "#ea580c", INK, 1.0);
    // Пылающая решётка печи на груди
    roundBox(ctx, cx - 6, cy - 3, 12, 8, 2, "#f97316", "#7c2d12");
  } else if (p.dir === "side") {
    roundBox(ctx, cx + 1, cy - 13, 6, 2.5, 1, "#fbbf24", "#ea580c", INK, 1.0);
  }

  // Кулаки-таран
  roundBox(ctx, cx - 20, cy - 1 - s * 0.5, 6.5, 15, 2.5, "#52525b", "#18181b");
  roundBox(ctx, cx + 13.5, cy - 1 + s * 0.5, 6.5, 15, 2.5, "#52525b", "#18181b");
}

// 37: Пожиратель душ — жнец-призрак с грудной клеткой из захваченных изумрудных душ и косой
function drawSoulDevourer(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 2.0;
  const cx = 32;
  const cy = 31 + hover;
  groundShadow(ctx, cx, 12, 3.2, BASELINE_Y, 0.28);
  softGlow(ctx, cx, cy, 17, "rgba(16,185,129,0.35)", "rgba(0,0,0,0)");

  cloakPath(ctx, cx, cy - 8, 12, 19, 27, p.swing * 1.6, "#1e293b", "#090d16", "#10b981");

  // Призрачная коса жнеца
  const sx = p.dir === "side" ? cx + 10 : cx + 13;
  limb(ctx, sx, cy + 12, sx - 2, cy - 16, 2.2, "#78350f");
  curvedHorn(ctx, sx - 2, cy - 15, sx - 15, cy - 11, sx - 9, cy - 22, 4.2, "#6ee7b7");

  // Грудная клетка со светящимися душами
  if (p.dir !== "back") {
    softGlow(ctx, cx + (p.dir === "side" ? 2 : 0), cy + 1, 7, "rgba(52,211,153,0.75)", "rgba(16,185,129,0)");
    eyeDot(ctx, cx - 1.5, cy, 1.8, "#a7f3d0");
    eyeDot(ctx, cx + 2, cy + 2, 1.5, "#6ee7b7");
    limb(ctx, cx - 4, cy - 2, cx + 4, cy - 2, 1.4, "#cbd5e1");
    limb(ctx, cx - 3.5, cy + 2, cx + 3.5, cy + 2, 1.4, "#cbd5e1");
  }

  // Когтистые руки
  if (p.dir !== "side") {
    bentLimb(ctx, cx - 9, cy - 4, cx - 15, cy + 2, cx - 13, cy + 9 + p.swing, 2.8, "#94a3b8");
  }
  bentLimb(ctx, cx + 8, cy - 3, cx + 13, cy + 2, sx, cy + 3, 2.8, "#94a3b8");

  // Глубокий капюшон без лица, лишь огни душ
  gradEllipse(ctx, cx, cy - 13, 6.5, 7, 0, "#334155", "#09090b");
  if (p.dir === "front") {
    eyeDot(ctx, cx - 2.2, cy - 13, 1.5, "#34d399");
    eyeDot(ctx, cx + 2.2, cy - 13, 1.5, "#34d399");
  } else if (p.dir === "side") {
    eyeDot(ctx, cx + 3.4, cy - 13, 1.5, "#34d399");
  }
}

// 38: Чародей Хаоса — рогатый багрово-золотой чернокнижник с пламенем хаоса
function drawChaosSorcerer(ctx: CanvasRenderingContext2D, p: MobPose) {
  const cx = 32;
  const cy = 33 + p.bob * 0.6;
  groundShadow(ctx, cx, 13, 3.5, BASELINE_Y, 0.35);

  cloakPath(ctx, cx, cy - 6, 13, 21, 25, p.swing * 1.4, "#9f1239", "#4c0519", "#fbbf24");
  // Высокий воротник хаоса
  polyPath(ctx, [[cx - 9, cy - 6], [cx - 12, cy - 16], [cx - 3, cy - 8]], "#881337");
  polyPath(ctx, [[cx + 9, cy - 6], [cx + 12, cy - 16], [cx + 3, cy - 8]], "#881337");

  // Пылающая сфера Хаоса в левой руке
  const orbX = p.dir === "side" ? cx + 11 : cx - 13;
  const orbY = cy - 4 + p.swing * 1.5;
  softGlow(ctx, orbX, orbY, 8, "rgba(251,146,60,0.7)", "rgba(239,68,68,0)");
  radCircle(ctx, orbX, orbY, 3.6, "#fef08a", "#ef4444", INK, 1.1);

  // Рогатый шлем чернокнижника
  curvedHorn(ctx, cx - 4, cy - 16, cx - 11, cy - 27, cx - 10, cy - 22, 2.8, "#fbbf24");
  curvedHorn(ctx, cx + 4, cy - 16, cx + 11, cy - 27, cx + 10, cy - 22, 2.8, "#fbbf24");
  gradEllipse(ctx, cx, cy - 12, 6, 6.5, 0, "#52525b", "#18181b");

  if (p.dir === "front") {
    eyeDot(ctx, cx - 2.1, cy - 12, 1.4, "#fde047");
    eyeDot(ctx, cx + 2.1, cy - 12, 1.4, "#fde047");
  } else if (p.dir === "side") {
    eyeDot(ctx, cx + 3.0, cy - 12, 1.4, "#fde047");
  }
}

// 39: Маг Забвения — архимаг в золотом нимбе затмения и космическом одеянии
function drawOblivionMage(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 2.0;
  const cx = 32;
  const cy = 32 + hover;
  groundShadow(ctx, cx, 12, 3.2, BASELINE_Y, 0.3);

  // Затменный золотой нимб за спиной/головой
  ctx.save();
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 11, 13, 13, 0, 0.25, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();

  cloakPath(ctx, cx, cy - 6, 12, 20, 26, p.swing * 1.3, "#312e81", "#0f172a", "#818cf8");

  // Левитирующая сфера затмения перед магом
  if (p.dir !== "back") {
    const ox = p.dir === "side" ? cx + 10 : cx + 11;
    softGlow(ctx, ox, cy, 8, "rgba(129,140,248,0.65)", "rgba(0,0,0,0)");
    radCircle(ctx, ox, cy, 3.8, "#1e1b4b", "#020617", "#fbbf24", 1.3);
  }

  // Голова с золотой повязкой на глазах
  gradEllipse(ctx, cx, cy - 12, 6, 6.2, 0, "#4338ca", "#1e1b4b");
  if (p.dir !== "back") {
    roundBox(ctx, cx - 5.5, cy - 13.5, 11, 3, 1, "#fbbf24", "#b45309", INK, 1.0);
  }
}

// 40: Владыка бездны (Босс) — исполинский крылатый демон Бездны с пылающей короной
function drawAbyssLord(ctx: CanvasRenderingContext2D, p: MobPose) {
  const hover = Math.sin(p.wave) * 1.6;
  const cx = 32;
  const cy = 31 + hover;
  const flap = Math.cos(p.wave);
  groundShadow(ctx, cx, 20, 4.5, BASELINE_Y, 0.44);
  softGlow(ctx, cx, cy, 24, "rgba(168,85,247,0.38)", "rgba(0,0,0,0)");

  // Огромные демонические крылья
  if (p.dir === "side") {
    wingShape(ctx, cx - 3, cy - 5, -1, 22, 19, flap, "#312e81", "#581c87");
  } else {
    wingShape(ctx, cx - 7, cy - 5, -1, 21, 18, flap, "#312e81", "#581c87");
    wingShape(ctx, cx + 7, cy - 5, 1, 21, 18, flap, "#312e81", "#581c87");
  }

  // Могучие ноги в обсидиановых латах
  roundBox(ctx, cx - 9, cy + 10, 6.5, 13, 2, "#3b0764", "#09090b");
  roundBox(ctx, cx + 2.5, cy + 10, 6.5, 13, 2, "#3b0764", "#09090b");

  // Торс Владыки с разломом Бездны в груди
  roundBox(ctx, cx - 12, cy - 8, 24, 20, 5, "#4c1d95", "#09090b");
  if (p.dir === "front") {
    softGlow(ctx, cx, cy + 1, 7, "rgba(232,121,249,0.85)", "rgba(0,0,0,0)");
    crystalShard(ctx, cx, cy + 1, 5, 9, 0, "#f0abfc", "#7e22ce");
  }

  // Огромный рунный клинок Бездны
  if (p.dir !== "back") {
    drawSword(ctx, cx + 14, cy + 4 + p.swing, 25, 0.25, "#f0abfc", "#581c87", "#fbbf24");
  }

  // Исполинские витые рога и пылающая корона
  curvedHorn(ctx, cx - 5, cy - 16, cx - 14, cy - 28, cx - 13, cy - 21, 3.8, "#1e1b4b");
  curvedHorn(ctx, cx + 5, cy - 16, cx + 14, cy - 28, cx + 13, cy - 21, 3.8, "#1e1b4b");
  polyPath(ctx, [[cx - 5, cy - 18], [cx - 3, cy - 24], [cx, cy - 20], [cx + 3, cy - 24], [cx + 5, cy - 18]], "#f97316");
  gradEllipse(ctx, cx, cy - 13, 7.2, 6.5, 0, "#581c87", "#09090b");

  if (p.dir === "front") {
    eyeDot(ctx, cx - 2.6, cy - 13, 1.5, "#f0abfc");
    eyeDot(ctx, cx + 2.6, cy - 13, 1.5, "#f0abfc");
  } else if (p.dir === "side") {
    eyeDot(ctx, cx + 3.4, cy - 13, 1.5, "#f0abfc");
  }
}

export function drawTier4Smooth(
  ctx: CanvasRenderingContext2D,
  mobId: number,
  pose: MobPose,
): boolean {
  switch (mobId) {
    case 31:
      drawImp(ctx, pose);
      return true;
    case 32:
      drawVoidStalker(ctx, pose);
      return true;
    case 33:
      drawHellhound(ctx, pose);
      return true;
    case 34:
      drawHellKnight(ctx, pose);
      return true;
    case 35:
      drawEyeOfVoid(ctx, pose);
      return true;
    case 36:
      drawJuggernaut(ctx, pose);
      return true;
    case 37:
      drawSoulDevourer(ctx, pose);
      return true;
    case 38:
      drawChaosSorcerer(ctx, pose);
      return true;
    case 39:
      drawOblivionMage(ctx, pose);
      return true;
    case 40:
      drawAbyssLord(ctx, pose);
      return true;
    default:
      return false;
  }
}
