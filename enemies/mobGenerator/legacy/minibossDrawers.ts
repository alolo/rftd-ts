import type { SpriteDirection } from "../../types/mob.ts";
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
 * 41. РџРёРЅРіРІРёРЅ вЂ” РїСѓС…Р»С‹Р№ РёРјРїРµСЂР°С‚РѕСЂСЃРєРёР№ РїРёРЅРіРІРёРЅ СЃ Р»РµРґСЏРЅС‹Рј С…РѕС…РѕР»РєРѕРј, РѕСЂР°РЅР¶РµРІС‹Рј РєР»СЋРІРѕРј Рё РїРµСЂРµРІР°Р»РєРѕР№.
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

  // РћСЂР°РЅР¶РµРІС‹Рµ Р»Р°РїРєРё (С€Р°Рі РїРѕ РѕС‡РµСЂРµРґРё)
  const leftFootY = 52 + (frame === 1 ? -2 : 0);
  const rightFootY = 52 + (frame === 3 ? -2 : 0);
  if (dir === "side") {
    drawOutlineRect(ctx, 27 + stepCycle * 2, leftFootY, 9, 4, "#f97316", P_OUT);
    drawOutlineRect(ctx, 31 - stepCycle * 2, rightFootY, 10, 4, "#fb923c", P_OUT);
  } else {
    drawOutlineRect(ctx, cx - 10, leftFootY, 7, 4, "#f97316", P_OUT);
    drawOutlineRect(ctx, cx + 3, rightFootY, 7, 4, "#f97316", P_OUT);
  }

  // РўС‘РјРЅРѕ-СЃРёРЅРµРµ/РіСЂР°С„РёС‚РѕРІРѕРµ С‚РµР»Рѕ СЃ С‡С‘С‚РєРёРј РєРѕРЅС‚СѓСЂРѕРј
  const bodyW = dir === "side" ? 22 : 26;
  const bodyX = cx - Math.floor(bodyW / 2);
  drawOutlineRect(ctx, bodyX, cy - 10, bodyW, 24, "#1e293b", P_OUT);
  // Р—Р°РєСЂСѓРіР»РµРЅРёРµ РјР°РєСѓС€РєРё Рё РїР»РµС‡
  px(ctx, bodyX + 3, cy - 13, bodyW - 6, 4, P_OUT);
  px(ctx, bodyX + 4, cy - 12, bodyW - 8, 4, "#334155");
  // РЎРїРёРЅРЅРѕР№ РѕС‚Р±Р»РµСЃРє
  px(ctx, bodyX + 3, cy - 8, bodyW - 6, 18, "#1e293b");
  px(ctx, bodyX + 5, cy - 10, 6, 3, "#475569");

  // Р›РµРґСЏРЅРѕР№ С…РѕС…РѕР»РѕРє-РєРѕСЂРѕРЅР° СЃРІРµСЂС…Сѓ
  px(ctx, cx - 4, cy - 16, 8, 4, "#38bdf8");
  px(ctx, cx - 2, cy - 18, 4, 3, "#bae6fd");
  drawPixel(ctx, cx - 1, cy - 18, "#ffffff");

  if (dir === "front") {
    // Р‘РµР»РѕРµ РїСѓС…Р»РѕРµ Р±СЂСЋС€РєРѕ
    drawOutlineRect(ctx, cx - 8, cy - 2, 16, 15, "#f8fafc", "#94a3b8");
    px(ctx, cx - 6, cy, 12, 11, "#ffffff");
    // РњРѕСЂРґРѕС‡РєР° (Р±РµР»С‹Рµ С‰С‘С‡РєРё)
    px(ctx, cx - 8, cy - 9, 6, 5, "#ffffff");
    px(ctx, cx + 2, cy - 9, 6, 5, "#ffffff");
    // Р“Р»Р°Р·Р°
    px(ctx, cx - 6, cy - 8, 2, 3, P_OUT);
    px(ctx, cx + 4, cy - 8, 2, 3, P_OUT);
    drawPixel(ctx, cx - 6, cy - 8, "#ffffff");
    drawPixel(ctx, cx + 4, cy - 8, "#ffffff");
    // Р—РѕР»РѕС‚РѕР№ РѕСЂР°РЅР¶РµРІС‹Р№ РєР»СЋРІ
    drawOutlineRect(ctx, cx - 3, cy - 6, 6, 4, "#f97316", "#9a3412");
    px(ctx, cx - 1, cy - 5, 2, 1, "#fde047");
    // РљСЂС‹Р»СЊСЏ-Р»Р°СЃС‚С‹ РїРѕ Р±РѕРєР°Рј
    const wingY = cy - 4 + (frame % 2);
    drawOutlineRect(ctx, bodyX - 4, wingY, 5, 13, "#334155", P_OUT);
    drawOutlineRect(ctx, bodyX + bodyW - 1, wingY, 5, 13, "#334155", P_OUT);
  } else if (dir === "side") {
    // Р‘РµР»РѕРµ Р±СЂСЋС€РєРѕ СЃРїРµСЂРµРґРё СЃРїСЂР°РІР°
    px(ctx, cx + 1, cy - 3, 9, 15, "#f8fafc");
    px(ctx, cx + 3, cy - 1, 6, 11, "#ffffff");
    // Р‘РµР»РѕРµ РїСЏС‚РЅРѕ РЅР° С‰РµРєРµ
    px(ctx, cx + 2, cy - 9, 6, 5, "#ffffff");
    // Р“Р»Р°Р·
    px(ctx, cx + 5, cy - 8, 2, 3, P_OUT);
    drawPixel(ctx, cx + 5, cy - 8, "#ffffff");
    // Р’С‹СЃС‚СѓРїР°СЋС‰РёР№ РєР»СЋРІ РІРїСЂР°РІРѕ
    drawOutlineRect(ctx, cx + 9, cy - 7, 7, 4, "#f97316", "#9a3412");
    px(ctx, cx + 10, cy - 6, 4, 1, "#fde047");
    // РљСЂС‹Р»Рѕ-Р»Р°СЃС‚ РІР·РјР°С…РёРІР°РµС‚
    const flapX = cx - 4 + stepCycle * 2;
    drawOutlineRect(ctx, flapX, cy - 3, 7, 13, "#334155", P_OUT);
    px(ctx, flapX + 1, cy - 1, 3, 9, "#475569");
  } else {
    // back: С‚С‘РјРЅР°СЏ СЃРїРёРЅР° Рё РєРѕСЂРѕС‚РєРёР№ С…РІРѕСЃС‚РёРє
    px(ctx, bodyX + 4, cy - 9, bodyW - 8, 16, "#334155");
    drawOutlineRect(ctx, cx - 3, cy + 10, 6, 4, "#0f172a", P_OUT);
    const wingY = cy - 4 + (frame % 2);
    drawOutlineRect(ctx, bodyX - 4, wingY, 5, 13, "#1e293b", P_OUT);
    drawOutlineRect(ctx, bodyX + bodyW - 1, wingY, 5, 13, "#1e293b", P_OUT);
  }
}

/**
 * 42. РџРѕРЅРё вЂ” Р±РѕРµРІРѕР№ Р·РѕР»РѕС‚РёСЃС‚Рѕ-РєР°С€С‚Р°РЅРѕРІС‹Р№ РїРѕРЅРё СЃ РіСЂРёРІРѕР№, С…РІРѕСЃС‚РѕРј Рё РєРѕСЂРѕР»РµРІСЃРєРѕР№ РїРѕРїРѕРЅРѕР№.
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
    // Р—Р°РґРЅРёРµ/РґР°Р»СЊРЅРёРµ РЅРѕРіРё
    drawOutlineRect(ctx, 20 - stride, 43, 5, 12, "#92400e", P_OUT);
    px(ctx, 20 - stride, 52, 5, 3, "#1e293b");
    drawOutlineRect(ctx, 36 + stride, 43, 5, 12, "#92400e", P_OUT);
    px(ctx, 36 + stride, 52, 5, 3, "#1e293b");

    // РҐРІРѕСЃС‚ РІРѕР»РЅРѕР№
    const tailY = 30 + bob + (frame % 2);
    drawOutlineRect(ctx, 11, tailY, 8, 12, "#f59e0b", P_OUT);
    px(ctx, 13, tailY + 2, 4, 8, "#fde047");

    // РљРѕСЂРїСѓСЃ
    drawOutlineRect(ctx, 18, 29 + bob, 26, 15, "#d97706", P_OUT);
    px(ctx, 20, 31 + bob, 22, 6, "#f59e0b");
    // Р‘РѕРµРІР°СЏ Р°Р»Р°СЏ РїРѕРїРѕРЅР° СЃ Р·РѕР»РѕС‚РѕР№ РєР°Р№РјРѕР№
    drawOutlineRect(ctx, 22, 28 + bob, 16, 11, "#dc2626", "#7f1d1d");
    px(ctx, 23, 36 + bob, 14, 2, "#fde047");

    // РџРµСЂРµРґРЅРёРµ РЅРѕРіРё
    drawOutlineRect(ctx, 22 + stride, 43, 5, 13, "#d97706", P_OUT);
    px(ctx, 22 + stride, 53, 5, 3, "#090a0f");
    drawOutlineRect(ctx, 38 - stride, 43, 5, 13, "#d97706", P_OUT);
    px(ctx, 38 - stride, 53, 5, 3, "#090a0f");

    // РЁРµСЏ Рё РіРѕР»РѕРІР° СЃРїСЂР°РІР°
    drawOutlineRect(ctx, 37, 17 + bob, 9, 15, "#d97706", P_OUT);
    // Р“СЂРёРІР°
    drawOutlineRect(ctx, 34, 15 + bob, 5, 14, "#f59e0b", P_OUT);
    px(ctx, 35, 17 + bob, 3, 10, "#fde047");
    // РЈС€Рё
    drawOutlineRect(ctx, 40, 11 + bob, 4, 5, "#b45309", P_OUT);
    // РњРѕСЂРґР°
    drawOutlineRect(ctx, 39, 15 + bob, 14, 9, "#d97706", P_OUT);
    px(ctx, 41, 16 + bob, 9, 4, "#f59e0b");
    px(ctx, 49, 18 + bob, 4, 5, "#fbbf24");
    // Р“Р»Р°Р· Рё СѓР·РґРµС‡РєР°
    px(ctx, 45, 17 + bob, 2, 2, P_OUT);
    drawPixel(ctx, 45, 17 + bob, "#ffffff");
    px(ctx, 42, 20 + bob, 9, 2, "#fde047");
  } else if (dir === "front") {
    // РќРѕРіРё СЃРїРµСЂРµРґРё
    drawOutlineRect(ctx, 23, 42 + (frame === 1 ? -2 : 0), 5, 13, "#d97706", P_OUT);
    drawOutlineRect(ctx, 36, 42 + (frame === 3 ? -2 : 0), 5, 13, "#d97706", P_OUT);
    px(ctx, 23, 52 + (frame === 1 ? -2 : 0), 5, 3, "#090a0f");
    px(ctx, 36, 52 + (frame === 3 ? -2 : 0), 5, 3, "#090a0f");

    // Р“СЂСѓРґСЊ Рё РїРѕРїРѕРЅР°
    drawOutlineRect(ctx, 21, 28 + bob, 22, 16, "#d97706", P_OUT);
    px(ctx, 24, 30 + bob, 16, 10, "#f59e0b");
    drawOutlineRect(ctx, 25, 32 + bob, 14, 7, "#dc2626", "#7f1d1d");
    px(ctx, 27, 37 + bob, 10, 2, "#fde047");

    // Р“РѕР»РѕРІР° Рё РіСЂРёРІР° РїРѕ С†РµРЅС‚СЂСѓ
    drawOutlineRect(ctx, 24, 13 + bob, 16, 16, "#d97706", P_OUT);
    px(ctx, 23, 9 + bob, 4, 5, "#b45309");
    px(ctx, 37, 9 + bob, 4, 5, "#b45309");
    // Р—РѕР»РѕС‚Р°СЏ С‡С‘Р»РєР°
    drawOutlineRect(ctx, 28, 10 + bob, 8, 7, "#fbbf24", P_OUT);
    px(ctx, 29, 11 + bob, 6, 4, "#fde047");
    // РњРѕСЂРґР° Рё РіР»Р°Р·Р°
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
    // РњР°РєСѓС€РєР° + РіСЂРёРІР° СЃР·Р°РґРё
    drawOutlineRect(ctx, 25, 13 + bob, 14, 14, "#d97706", P_OUT);
    px(ctx, 28, 13 + bob, 8, 14, "#f59e0b");
    // РџС‹С€РЅС‹Р№ С…РІРѕСЃС‚
    const tx = 28 + (frame % 2 === 0 ? -1 : 1);
    drawOutlineRect(ctx, tx, 31 + bob, 8, 16, "#f59e0b", P_OUT);
    px(ctx, tx + 2, 33 + bob, 4, 11, "#fde047");
  }
}

/**
 * 43. Р“РёРіР°РЅС‚СЃРєР°СЏ Р»СЏРіСѓС€РєР° вЂ” С€РёСЂРѕРєР°СЏ Р±РѕР»РѕС‚РЅР°СЏ Р¶Р°Р±Р° СЃ СЂР°Р·РґСѓРІР°РµРјС‹Рј РіРѕСЂР»РѕРј Рё РїСЂС‹Р¶РєР°РјРё.
 */
function drawGiantFrog(
  ctx: CanvasRenderingContext2D,
  frame: number,
  dir: SpriteDirection,
) {
  // 4 С„Р°Р·С‹ РїСЂС‹Р¶РєР°: 0 РїСЂРёСЃРµРґ, 1 С‚РѕР»С‡РѕРє РІРІРµСЂС…, 2 РїРёРє РїСЂС‹Р¶РєР°, 3 РїСЂРёР·РµРјР»РµРЅРёРµ
  const jumpY = [2, -3, -6, 1][frame];
  const throatPulse = frame === 0 || frame === 3 ? 3 : 0;
  drawGroundShadow(ctx, 32, 16 - (frame === 2 ? 3 : 0), 4, 56, frame === 2 ? 0.24 : 0.4);

  const cy = 38 + jumpY;

  if (dir === "side") {
    // Р—Р°РґРЅСЏСЏ РјРѕС‰РЅР°СЏ Р»Р°РїР°
    const legExtend = frame === 1 || frame === 2 ? 4 : 0;
    drawOutlineRect(ctx, 13 - legExtend, 41 + jumpY, 15, 13, "#15803d", P_OUT);
    px(ctx, 14 - legExtend, 51 + jumpY, 12, 4, "#166534");
    // РџРµСЂРµРґРЅСЏСЏ Р»Р°РїР°
    drawOutlineRect(ctx, 38, 43 + jumpY, 7, 11, "#16a34a", P_OUT);
    // РЁРёСЂРѕРєРёР№ РєРѕСЂРїСѓСЃ
    drawOutlineRect(ctx, 19, cy - 8, 28, 20, "#16a34a", P_OUT);
    px(ctx, 21, cy - 6, 22, 8, "#22c55e");
    // РўС‘РјРЅС‹Рµ Р±РѕР»РѕС‚РЅС‹Рµ РїСЏС‚РЅР°
    px(ctx, 23, cy - 5, 5, 4, "#14532d");
    px(ctx, 31, cy - 3, 4, 3, "#14532d");
    // РЎРІРµС‚Р»С‹Р№ РіРѕСЂР»РѕРІРѕР№ РјРµС€РѕРє СЃРїСЂР°РІР°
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
    // Р’С‹РїСѓРєР»С‹Р№ Р·РѕР»РѕС‚РѕР№ РіР»Р°Р· РЅР° РјР°РєСѓС€РєРµ
    drawOutlineRect(ctx, 37, cy - 13, 8, 8, "#eab308", P_OUT);
    px(ctx, 40, cy - 11, 3, 4, P_OUT);
    drawPixel(ctx, 40, cy - 11, "#ffffff");
  } else if (dir === "front") {
    // Р—Р°РґРЅРёРµ Р»Р°РїС‹ РїРѕ Р±РѕРєР°Рј
    drawOutlineRect(ctx, 11, cy + 2, 9, 13, "#15803d", P_OUT);
    drawOutlineRect(ctx, 44, cy + 2, 9, 13, "#15803d", P_OUT);
    // РЁРёСЂРѕРєРѕРµ РїСЂРёР·РµРјРёСЃС‚РѕРµ С‚РµР»Рѕ
    drawOutlineRect(ctx, 16, cy - 7, 32, 21, "#16a34a", P_OUT);
    px(ctx, 19, cy - 5, 26, 7, "#22c55e");
    // РџРµСЂРµРґРЅРёРµ Р»Р°РїРєРё
    drawOutlineRect(ctx, 18, cy + 8, 7, 9, "#22c55e", P_OUT);
    drawOutlineRect(ctx, 39, cy + 8, 7, 9, "#22c55e", P_OUT);
    // РћРіСЂРѕРјРЅС‹Р№ СЂР°Р·РґСѓРІР°РµРјС‹Р№ Р·РѕР±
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
    // РЁРёСЂРѕРєРёР№ СЂРѕС‚
    px(ctx, 20, cy - 2, 24, 2, "#14532d");
    // Р”РІР° РєСЂСѓРїРЅС‹С… Р·РѕР»РѕС‚С‹С… РіР»Р°Р·Р° РЅР° РјР°РєСѓС€РєРµ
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
    // РџСЏС‚РЅР° Рё РіСЂРµР±РµРЅСЊ РЅР° СЃРїРёРЅРµ
    px(ctx, 22, cy - 3, 6, 5, "#14532d");
    px(ctx, 34, cy - 2, 7, 5, "#14532d");
    px(ctx, 27, cy + 4, 9, 4, "#14532d");
    drawOutlineRect(ctx, 19, cy - 13, 8, 6, "#15803d", P_OUT);
    drawOutlineRect(ctx, 37, cy - 13, 8, 6, "#15803d", P_OUT);
  }
}

/**
 * 44. Р‘Р»СѓР¶РґР°СЋС‰РёР№ РґСѓС… вЂ” Wisp РёР· Warcraft 3: СЃРІРµС‚СЏС‰РµРµСЃСЏ СЏРґСЂРѕ, СЂСѓРЅРёС‡РµСЃРєРёР№ РѕСЂРµРѕР» Рё РѕСЂР±РёС‚Р°Р»СЊРЅС‹Рµ РѕРіРѕРЅСЊРєРё.
 */
function drawWisp(
  ctx: CanvasRenderingContext2D,
  frame: number,
  dir: SpriteDirection,
) {
  const bob = [0, -2, 0, 2][frame];
  const cx = 32;
  const cy = 32 + bob;

  // РњСЏРіРєРѕРµ СЃРІРµС‡РµРЅРёРµ РЅР° Р·РµРјР»Рµ
  drawGroundShadow(ctx, cx, 11, 3, 55, 0.2);
  ctx.save();
  const floorGlow = ctx.createRadialGradient(cx, 55, 1, cx, 55, 13);
  floorGlow.addColorStop(0, "rgba(34, 211, 238, 0.45)");
  floorGlow.addColorStop(1, "rgba(34, 211, 238, 0)");
  ctx.fillStyle = floorGlow;
  ctx.beginPath();
  ctx.ellipse(cx, 55, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Р’РЅРµС€РЅРµРµ РїР»Р°Р·РјРµРЅРЅРѕРµ СЃРёСЏРЅРёРµ
  const coreGlow = ctx.createRadialGradient(cx, cy, 3, cx, cy, 24);
  coreGlow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  coreGlow.addColorStop(0.35, "rgba(103, 232, 249, 0.78)");
  coreGlow.addColorStop(0.7, "rgba(6, 182, 212, 0.32)");
  coreGlow.addColorStop(1, "rgba(6, 182, 212, 0)");
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  // Р СѓРЅРёС‡РµСЃРєРёР№ РІСЂР°С‰Р°СЋС‰РёР№СЃСЏ РѕСЂРµРѕР» (4 СЃРµРіРјРµРЅС‚Р° СЃРґРІРёРіР°СЋС‚СЃСЏ РЅР° 90В° Р·Р° РєР°РґСЂ)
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

  // РћСЂР±РёС‚Р°Р»СЊРЅС‹Рµ РёСЃРєРѕСЂРєРё (СЃРѕСЂС‚РёСЂРѕРІРєР°: СЃРЅР°С‡Р°Р»Р° С‚Рµ, С‡С‚Рѕ Р·Р° СЏРґСЂРѕРј, РїРѕС‚РѕРј СЏРґСЂРѕ, РїРѕС‚РѕРј РїРµСЂРµРґРЅРёРµ)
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

  // РЎРІРµС‚СЏС‰РµРµСЃСЏ СЏРґСЂРѕ РґСѓС…Р°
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

  // Р’С‹СЂР°Р¶РµРЅРёРµ / СЂСѓРЅС‹ СЏРґСЂР° (С‚РѕР»СЊРєРѕ front / side РґР»СЏ РѕСЂРёРµРЅС‚Р°С†РёРё)
  if (dir === "front") {
    ctx.fillStyle = "#083344";
    ctx.fillRect(cx - 4, cy - 2, 2, 3);
    ctx.fillRect(cx + 2, cy - 2, 2, 3);
  } else if (dir === "side") {
    ctx.fillStyle = "#083344";
    ctx.fillRect(cx + 2, cy - 2, 2, 3);
    // РҐРІРѕСЃС‚ РїР»Р°Р·РјС‹ РїРѕР·Р°РґРё РїСЂРё РґРІРёР¶РµРЅРёРё РІРїСЂР°РІРѕ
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
