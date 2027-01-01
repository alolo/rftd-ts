import {
  PALETTE,
  drawRect,
  drawPixel,
  drawOutlineRect,
  drawGroundShadow,
} from "./palette";

export const BASELINE_Y = 56;

interface BackLegsOpts {
  leftX: number;
  rightX: number;
  hipY: number;
  legW: number;
  legColor: string;
  legShade: string;
  bootColor: string;
  soleColor?: string;
  bootH?: number;
}

/**
 * 4-РєР°РґСЂРѕРІС‹Р№ С†РёРєР» С…РѕРґСЊР±С‹ РЎРћ РЎРџРРќР« (РјРѕР± СѓС…РѕРґРёС‚ РІРІРµСЂС… РѕС‚ Р·СЂРёС‚РµР»СЏ).
 * РљРѕРіРґР° РЅРѕРіР° РѕС‚СЂС‹РІР°РµС‚СЃСЏ РѕС‚ Р·РµРјР»Рё РґР»СЏ С€Р°РіР° РІРїРµСЂРµРґ (РѕС‚ РєР°РјРµСЂС‹),
 * Р·СЂРёС‚РµР»СЋ РІРёРґРЅР° С‚РµРјРЅР°СЏ РїРѕРґРѕС€РІР°/РєР°Р±Р»СѓРє СЃР°РїРѕРіР°, Р° РѕРїРѕСЂРЅР°СЏ СЃС‚РѕРїР° СЃС‚РѕРёС‚ РЅР° РїР»РѕСЃРєРѕСЃС‚Рё y=55.
 */
function drawBackLegs(
  ctx: CanvasRenderingContext2D,
  frame: number,
  o: BackLegsOpts,
) {
  const plane = 55;
  const bootH = o.bootH ?? 4;
  const soleColor = o.soleColor ?? "#090a0f";
  const f = ((frame % 4) + 4) % 4;

  const renderSingleBackLeg = (
    x: number,
    lift: number,
    isStepping: boolean,
  ) => {
    const bottomY = plane - lift;
    const legH = Math.max(2, bottomY - o.hipY - bootH + 1);
    // Р‘РµРґСЂРѕ Рё РіРѕР»РµРЅСЊ СЃР·Р°РґРё
    drawRect(
      ctx,
      x,
      o.hipY,
      o.legW,
      legH,
      isStepping ? o.legShade : o.legColor,
    );
    // РРєСЂР° / С‚РµРЅСЊ РїРѕРґ РєРѕР»РµРЅРѕРј
    drawRect(ctx, x + 1, o.hipY + 2, Math.max(1, o.legW - 2), 2, o.legShade);
    // РЎР°РїРѕРі / СЃС‚РѕРїР°
    const bootTop = bottomY - bootH + 1;
    drawRect(ctx, x - 1, bootTop, o.legW + 2, bootH, o.bootColor);
    // Р•СЃР»Рё РЅРѕРіР° РїСЂРёРїРѕРґРЅСЏС‚Р° РІ С€Р°РіРµ РѕС‚ Р·СЂРёС‚РµР»СЏ вЂ” РїРѕРєР°Р·С‹РІР°РµРј С‚РµРјРЅСѓСЋ РїРѕРґРѕС€РІСѓ Рё РєР°Р±Р»СѓРє
    if (lift > 0) {
      drawRect(ctx, x - 1, bottomY - 1, o.legW + 2, 2, soleColor);
      drawPixel(ctx, x, bottomY - 2, o.legShade);
    } else {
      // РљР°Р±Р»СѓРє РѕРїРѕСЂРЅРѕР№ РЅРѕРіРё РЅР° РїР»РѕСЃРєРѕСЃС‚Рё y=55
      drawRect(ctx, x, plane, o.legW, 1, soleColor);
    }
  };

  if (f === 0) {
    // Р›РµРІР°СЏ РЅРѕРіР° С€Р°РіР°РµС‚ РІРїРµСЂРµРґ-РІРІРµСЂС… (РѕС‚ РЅР°СЃ), РїСЂР°РІР°СЏ РѕРїРѕСЂРЅР°СЏ РЅР° y=55
    renderSingleBackLeg(o.leftX, 4, true);
    renderSingleBackLeg(o.rightX, 0, false);
  } else if (f === 1) {
    // Р¤Р°Р·Р° РїРµСЂРµРЅРѕСЃР°: Р»РµРІР°СЏ РѕРїСѓСЃРєР°РµС‚СЃСЏ, РїСЂР°РІР°СЏ РЅР°С‡РёРЅР°РµС‚ РѕС‚СЂС‹РІ
    renderSingleBackLeg(o.leftX, 0, false);
    renderSingleBackLeg(o.rightX, 2, true);
  } else if (f === 2) {
    // РџСЂР°РІР°СЏ РЅРѕРіР° С€Р°РіР°РµС‚ РІРїРµСЂРµРґ-РІРІРµСЂС… (РѕС‚ РЅР°СЃ), Р»РµРІР°СЏ РѕРїРѕСЂРЅР°СЏ РЅР° y=55
    renderSingleBackLeg(o.leftX, 0, false);
    renderSingleBackLeg(o.rightX, 4, true);
  } else {
    // Р¤Р°Р·Р° РїРµСЂРµРЅРѕСЃР°: РїСЂР°РІР°СЏ РѕРїСѓСЃРєР°РµС‚СЃСЏ, Р»РµРІР°СЏ РЅР°С‡РёРЅР°РµС‚ РѕС‚СЂС‹РІ
    renderSingleBackLeg(o.leftX, 2, true);
    renderSingleBackLeg(o.rightX, 0, false);
  }
}

/**
 * 1. GREEN SLIME (Р—РµР»РµРЅС‹Р№ РЎР»РёР·РµРЅСЊ) вЂ” Р’РР” РЎРћ РЎРџРРќР« (СѓС…РѕРґРёС‚ РІРІРµСЂС…).
 * Р“Р»Р°Р· Рё СЂС‚Р° РЅРµ РІРёРґРЅРѕ (РѕРЅРё СЃРїРµСЂРµРґРё), РІРёРґРµРЅ Р·Р°РґРЅРёР№ Р¶РµР»РµРѕР±СЂР°Р·РЅС‹Р№ РєСѓРїРѕР»,
 * СЃРїРёРЅРЅРѕР№ РіСЂРµР±РµРЅСЊ, РїСЂРѕСЃРІРµС‡РёРІР°СЋС‰РµРµ СЃРєРІРѕР·СЊ С‚РѕР»С‰Сѓ СЏРґСЂРѕ Рё РєР°РїР»Рё СЃР»РёР·Рё РїРѕР·Р°РґРё РЅР° РїР»РѕСЃРєРѕСЃС‚Рё y=55.
 */
export function drawSlimeBack(ctx: CanvasRenderingContext2D, frame: number) {
  const p = PALETTE;
  const cx = 32;

  if (frame === 0) {
    // РЁРёСЂРѕРєРѕРµ СЂР°СЃРїР»СЋС‰РёРІР°РЅРёРµ РїРµСЂРµРґ С‚РѕР»С‡РєРѕРј РІРІРµСЂС…
    drawGroundShadow(ctx, cx, 16, 4, BASELINE_Y, 0.4);
    drawOutlineRect(ctx, 16, 40, 32, 16, p.slimeBase, p.slimeDark);
    drawRect(ctx, 18, 38, 28, 2, p.slimeDark);
    drawRect(ctx, 19, 39, 26, 2, p.slimeLight);
    // Р—Р°РґРЅСЏСЏ С‡Р°СЃС‚СЊ РєСѓРїРѕР»Р° (С‚РµРјРЅРµРµ РІРЅРёР·Сѓ Сѓ РїРѕРґРѕС€РІС‹, СЃРІРµС‚Р»РµРµ РЅР° РјР°РєСѓС€РєРµ)
    drawRect(ctx, 18, 42, 28, 12, p.slimeBase);
    drawRect(ctx, 20, 41, 24, 7, p.slimeLight);
    // Р’РЅСѓС‚СЂРµРЅРЅРµРµ СЏРґСЂРѕ РїСЂРѕСЃРІРµС‡РёРІР°РµС‚ СЃРєРІРѕР·СЊ СЃРїРёРЅРєСѓ (РїСЂРёРіР»СѓС€РµРЅРЅРѕРµ)
    drawRect(ctx, 29, 45, 6, 5, p.slimeDark);
    drawRect(ctx, 30, 46, 4, 3, p.slimeCore);
    // РЎРїРёРЅРЅРѕР№ СЃС‚СѓРґРµРЅРёСЃС‚С‹Р№ Р±Р»РёРє Рё РїСѓР·С‹СЂСЊРєРё СЃР·Р°РґРё
    drawRect(ctx, 25, 40, 14, 2, p.slimeBright);
    drawPixel(ctx, 23, 48, p.slimeBright);
    drawPixel(ctx, 40, 49, p.slimeBright);
    // РЎРєР»Р°РґРєРё Рё РєР°РїР»Рё СЃР»РёР·Рё, РѕСЃС‚Р°СЋС‰РёРµСЃСЏ РїРѕР·Р°РґРё РЅР° РїР»РѕСЃРєРѕСЃС‚Рё y=55
    drawRect(ctx, 20, 53, 24, 2, p.slimeDark);
    drawRect(ctx, 22, 55, 4, 1, p.slimeLight);
    drawRect(ctx, 38, 55, 4, 1, p.slimeLight);
  } else if (frame === 1) {
    // Р’С‹С‚СЏРіРёРІР°РЅРёРµ РІРІРµСЂС… РїСЂРё РѕС‚С‚Р°Р»РєРёРІР°РЅРёРё РѕС‚ Р·СЂРёС‚РµР»СЏ
    drawGroundShadow(ctx, cx, 12, 3, BASELINE_Y, 0.35);
    drawOutlineRect(ctx, 20, 32, 24, 24, p.slimeBase, p.slimeDark);
    drawRect(ctx, 23, 30, 18, 3, p.slimeDark);
    drawRect(ctx, 24, 31, 16, 2, p.slimeLight);
    drawRect(ctx, 22, 34, 20, 18, p.slimeBase);
    drawRect(ctx, 24, 33, 16, 10, p.slimeLight);
    // РЇРґСЂРѕ СЃРјРµСЃС‚РёР»РѕСЃСЊ РІС‹С€Рµ
    drawRect(ctx, 29, 40, 6, 6, p.slimeDark);
    drawRect(ctx, 30, 41, 4, 4, p.slimeCore);
    // Р’РµСЂС‚РёРєР°Р»СЊРЅС‹Рµ РїРѕР»РѕСЃС‹ РЅР°С‚СЏР¶РµРЅРёСЏ РіРµР»СЏ СЃРѕ СЃРїРёРЅС‹
    drawRect(ctx, 26, 35, 2, 12, p.slimeBright);
    drawRect(ctx, 36, 36, 2, 10, p.slimeLight);
    // РўСЏРЅСѓС‰РёР№СЃСЏ СЃР»РµРґ СЃР»РёР·Рё РІРЅРёР·Сѓ
    drawRect(ctx, 26, 53, 12, 3, p.slimeDark);
    drawPixel(ctx, 31, 55, p.slimeBright);
  } else if (frame === 2) {
    // РџРёРє РїСЂС‹Р¶РєР° (РІ РІРѕР·РґСѓС…Рµ, СѓР»РµС‚Р°РµС‚ РІРїРµСЂРµРґ РѕС‚ РєР°РјРµСЂС‹)
    drawGroundShadow(ctx, cx, 9, 2.5, BASELINE_Y, 0.25);
    const yOff = -6;
    drawOutlineRect(ctx, 19, 34 + yOff, 26, 22, p.slimeBase, p.slimeDark);
    drawRect(ctx, 22, 32 + yOff, 20, 3, p.slimeDark);
    drawRect(ctx, 23, 33 + yOff, 18, 2, p.slimeLight);
    drawRect(ctx, 21, 36 + yOff, 22, 16, p.slimeBase);
    drawRect(ctx, 23, 35 + yOff, 18, 9, p.slimeLight);
    // РЇРґСЂРѕ РІРЅСѓС‚СЂРё
    drawRect(ctx, 29, 41 + yOff, 6, 5, p.slimeDark);
    drawRect(ctx, 30, 42 + yOff, 4, 3, p.slimeCore);
    drawRect(ctx, 27, 34 + yOff, 10, 2, p.slimeBright);
    // РљР°РїР»Рё СЃР»РёР·Рё, РѕС‚РѕСЂРІР°РІС€РёРµСЃСЏ СЃР·Р°РґРё-СЃРЅРёР·Сѓ
    drawRect(ctx, 28, 51, 3, 3, p.slimeBase);
    drawPixel(ctx, 29, 52, p.slimeBright);
    drawRect(ctx, 35, 54, 2, 2, p.slimeLight);
  } else {
    // РџСЂРёР·РµРјР»РµРЅРёРµ РЅР° РїР»РѕСЃРєРѕСЃС‚СЊ y=55
    drawGroundShadow(ctx, cx, 15, 3.5, BASELINE_Y, 0.4);
    drawOutlineRect(ctx, 17, 37, 30, 19, p.slimeBase, p.slimeDark);
    drawRect(ctx, 19, 35, 26, 3, p.slimeDark);
    drawRect(ctx, 20, 36, 24, 2, p.slimeLight);
    drawRect(ctx, 19, 39, 26, 14, p.slimeBase);
    drawRect(ctx, 21, 38, 22, 8, p.slimeLight);
    drawRect(ctx, 29, 44, 6, 5, p.slimeDark);
    drawRect(ctx, 30, 45, 4, 3, p.slimeCore);
    drawRect(ctx, 26, 37, 12, 2, p.slimeBright);
    drawPixel(ctx, 22, 46, p.slimeBright);
    drawPixel(ctx, 41, 45, p.slimeBright);
    drawRect(ctx, 21, 53, 22, 2, p.slimeDark);
  }
}

/**
 * 2. GOBLIN SCOUT (Р“РѕР±Р»РёРЅ-СЂР°Р·РІРµРґС‡РёРє) вЂ” Р’РР” РЎРћ РЎРџРРќР«.
 * Р—Р°С‚С‹Р»РѕРє СЃ СѓР·Р»РѕРј Р±Р°РЅРґР°РЅС‹, Р±РѕР»СЊС€РёРµ СѓС€Рё СЃ С‚С‹Р»СЊРЅРѕР№ СЃС‚РѕСЂРѕРЅС‹, С€РЅСѓСЂРѕРІРєР° РєРѕР¶Р°РЅРѕРіРѕ Р¶РёР»РµС‚Р°
 * РЅР° СЃРїРёРЅРµ, РїРѕСЏСЃРЅР°СЏ СЃСѓРјРєР° Рё РЅРѕР¶РЅС‹, РєРёРЅР¶Р°Р» РІ РїСЂР°РІРѕР№ СЂСѓРєРµ.
 */
export function drawGoblinBack(ctx: CanvasRenderingContext2D, frame: number) {
  const p = PALETTE;
  const cx = 32;
  const bob = frame % 2 === 1 ? -1 : 0;

  drawGroundShadow(ctx, cx, 14, 3, BASELINE_Y, 0.35);

  // РќРѕРіРё СЃРѕ СЃРїРёРЅС‹ (РїРѕРєР°Р·С‹РІР°СЋС‚ С‚РµРјРЅС‹Рµ РїСЏС‚РєРё/РїРѕРґРѕС€РІС‹ РїСЂРё Р±РµРіРµ РѕС‚ Р·СЂРёС‚РµР»СЏ)
  drawBackLegs(ctx, frame, {
    leftX: 25,
    rightX: 35,
    hipY: 44,
    legW: 4,
    legColor: p.goblinSkin,
    legShade: p.goblinDark,
    bootColor: p.goblinLeather,
    soleColor: "#090a0f",
    bootH: 4,
  });

  // РљРѕР¶Р°РЅС‹Рµ С€С‚Р°РЅС‹ Рё СЂРµРјРµРЅСЊ СЃР·Р°РґРё
  drawRect(ctx, 25, 41 + bob, 14, 5, p.goblinLeather);
  drawRect(ctx, 26, 42 + bob, 12, 3, p.goblinLeatherLight);

  // РЎРїРёРЅР° РІ РєРѕР¶Р°РЅРѕРј Р¶РёР»РµС‚Рµ СЃРѕ С€РЅСѓСЂРѕРІРєРѕР№
  drawOutlineRect(ctx, 24, 31 + bob, 16, 12, p.goblinLeather, p.goblinDark);
  drawRect(ctx, 26, 32 + bob, 12, 10, p.goblinLeatherLight);
  // РџРѕР·РІРѕРЅРѕС‡РЅР°СЏ С€РЅСѓСЂРѕРІРєР° Р¶РёР»РµС‚Р° РєСЂРµСЃС‚-РЅР°РєСЂРµСЃС‚
  drawRect(ctx, 31, 32 + bob, 2, 9, p.woodBrown);
  drawPixel(ctx, 30, 34 + bob, "#d97706");
  drawPixel(ctx, 33, 34 + bob, "#d97706");
  drawPixel(ctx, 30, 37 + bob, "#d97706");
  drawPixel(ctx, 33, 37 + bob, "#d97706");
  // Р”РёР°РіРѕРЅР°Р»СЊРЅС‹Р№ СЂРµРјРµРЅСЊ Рё РїСѓСЃС‚С‹Рµ РЅРѕР¶РЅС‹ РЅР° СЃРїРёРЅРµ
  drawRect(ctx, 27, 33 + bob, 2, 7, p.woodBrown);
  drawRect(ctx, 29, 36 + bob, 2, 5, p.woodBrown);
  // РџРѕСЏСЃРЅР°СЏ СЃСѓРјРєР° СЂР°Р·РІРµРґС‡РёРєР° РЅР° РїРѕСЏСЃРЅРёС†Рµ
  drawOutlineRect(ctx, 31, 39 + bob, 7, 6, p.woodMid, "#090a0f");
  drawPixel(ctx, 34, 41 + bob, "#facc15"); // Р·Р°СЃС‚РµР¶РєР° СЃСѓРјРєРё

  // Р СѓРєРё (Р»РµРІР°СЏ Рё РїСЂР°РІР°СЏ СЃ РєРёРЅР¶Р°Р»РѕРј) РІ РїСЂРѕС‚РёРІРѕС„Р°Р·Рµ С€Р°РіР°Рј
  const leftArmSwing = frame === 0 ? 2 : frame === 2 ? -2 : 0;
  const rightArmSwing = -leftArmSwing;
  // Р›РµРІР°СЏ СЂСѓРєР°
  drawRect(ctx, 20, 33 + bob + leftArmSwing, 4, 8, p.goblinSkin);
  drawRect(ctx, 20, 39 + bob + leftArmSwing, 4, 2, p.goblinLeather);
  // РџСЂР°РІР°СЏ СЂСѓРєР° СЃ РєРёРЅР¶Р°Р»РѕРј
  drawRect(ctx, 40, 33 + bob + rightArmSwing, 4, 7, p.goblinSkin);
  drawRect(ctx, 43, 32 + bob + rightArmSwing, 2, 4, p.woodMid);
  drawRect(ctx, 42, 30 + bob + rightArmSwing, 4, 2, p.ironMid);
  drawRect(ctx, 43, 24 + bob + rightArmSwing, 2, 6, p.ironLight);
  drawPixel(ctx, 44, 23 + bob + rightArmSwing, p.white);

  // Р“РѕР»РѕРІР° СЃРѕ СЃРїРёРЅС‹ (Р·Р°С‚С‹Р»РѕРє Рё СѓС€Рё)
  const hy = 19 + bob;
  // Р›РµРІРѕРµ СѓС…Рѕ СЃ С‚С‹Р»СЊРЅРѕР№ СЃС‚РѕСЂРѕРЅС‹
  drawPixel(ctx, 17, hy + 5, p.goblinDark);
  drawRect(ctx, 18, hy + 4, 3, 4, p.goblinSkin);
  drawRect(ctx, 21, hy + 3, 3, 6, p.goblinSkin);
  drawRect(ctx, 19, hy + 6, 4, 2, p.goblinDark);
  // РџСЂР°РІРѕРµ СѓС…Рѕ СЃ С‚С‹Р»СЊРЅРѕР№ СЃС‚РѕСЂРѕРЅС‹
  drawRect(ctx, 40, hy + 3, 3, 6, p.goblinSkin);
  drawRect(ctx, 43, hy + 4, 3, 4, p.goblinSkin);
  drawPixel(ctx, 46, hy + 5, p.goblinDark);
  drawRect(ctx, 41, hy + 6, 4, 2, p.goblinDark);
  // Р—Р°С‚С‹Р»РѕРє
  drawOutlineRect(ctx, 24, hy, 16, 13, p.goblinSkin, p.goblinDark);
  drawRect(ctx, 26, hy + 1, 12, 6, p.goblinLight);
  // РўРµРЅСЊ С€РµРё Рё Р·Р°С‚С‹Р»РѕС‡РЅРѕР№ РІРїР°РґРёРЅС‹
  drawRect(ctx, 28, hy + 9, 8, 3, p.goblinDark);
  // РљРѕР¶Р°РЅР°СЏ РїРѕРІСЏР·РєР°-Р±Р°РЅРґР°РЅР° СЃ СѓР·Р»РѕРј РЅР° Р·Р°С‚С‹Р»РєРµ
  drawRect(ctx, 24, hy + 4, 16, 3, p.goblinLeather);
  drawRect(ctx, 30, hy + 5, 4, 4, p.goblinLeatherLight); // СѓР·РµР»
  drawRect(ctx, 29, hy + 8, 2, 4, p.goblinLeather); // Р»РµРІС‹Р№ С…РІРѕСЃС‚ СѓР·Р»Р°
  drawRect(ctx, 33, hy + 8, 2, 3, p.goblinLeather); // РїСЂР°РІС‹Р№ С…РІРѕСЃС‚ СѓР·Р»Р°
}

/**
 * 3. SKELETON INFANTRY (РЎРєРµР»РµС‚-РїРµС…РѕС‚РёРЅРµС†) вЂ” Р’РР” РЎРћ РЎРџРРќР«.
 * Р“Р»Р°РґРєРёР№ Р·Р°С‚С‹Р»РѕРє С‡РµСЂРµРїР° СЃ С‚СЂРµС‰РёРЅРѕР№-С€РІРѕРј, РґРµС‚Р°Р»СЊРЅС‹Р№ РїРѕР·РІРѕРЅРѕС‡РЅРёРє Рё Р»РѕРїР°С‚РєРё РЅР° СЃРїРёРЅРµ,
 * С‰РёС‚ СЃ РІРЅСѓС‚СЂРµРЅРЅРµР№ СЃС‚РѕСЂРѕРЅС‹ (РґРѕСЃРєРё Рё СЂРµРјРЅРё РєСЂРµРїР»РµРЅРёСЏ), РјРµС‡ РІ РїСЂР°РІРѕР№ СЂСѓРєРµ.
 */
export function drawSkeletonBack(ctx: CanvasRenderingContext2D, frame: number) {
  const p = PALETTE;
  const cx = 32;
  const bob = frame % 2 === 1 ? -1 : 0;

  drawGroundShadow(ctx, cx, 14, 3, BASELINE_Y, 0.35);

  // РљРѕСЃС‚СЏРЅС‹Рµ РЅРѕРіРё СЃРѕ СЃРїРёРЅС‹
  drawBackLegs(ctx, frame, {
    leftX: 27,
    rightX: 35,
    hipY: 43,
    legW: 3,
    legColor: p.boneLight,
    legShade: p.boneDark,
    bootColor: p.boneMid,
    soleColor: p.boneDark,
    bootH: 3,
  });

  // РљСЂРµСЃС‚РµС† Рё С‚Р°Р·РѕРІС‹Рµ РєРѕСЃС‚Рё СЃР·Р°РґРё
  drawRect(ctx, 27, 40 + bob, 11, 4, p.boneMid);
  drawRect(ctx, 31, 40 + bob, 3, 4, p.boneLight); // РєСЂРµСЃС‚РµС† РїРѕ С†РµРЅС‚СЂСѓ
  drawPixel(ctx, 29, 42 + bob, p.boneDark);
  drawPixel(ctx, 35, 42 + bob, p.boneDark);

  // РЎРїРёРЅР°: СЂРµР±СЂР°, Р»РѕРїР°С‚РєРё Рё РїРѕР·РІРѕРЅРѕС‡РЅС‹Р№ СЃС‚РѕР»Р±
  const ry = 28 + bob;
  // РўРµРјРЅР°СЏ РїРѕР»РѕСЃС‚СЊ РІРЅСѓС‚СЂРё РіСЂСѓРґРЅРѕР№ РєР»РµС‚РєРё
  drawRect(ctx, 26, ry + 1, 13, 10, "#0f172a");
  // Р—Р°РґРЅРёРµ РґСѓРіРё СЂРµР±РµСЂ
  drawRect(ctx, 25, ry + 2, 15, 2, p.boneMid);
  drawRect(ctx, 25, ry + 5, 15, 2, p.boneMid);
  drawRect(ctx, 27, ry + 8, 11, 2, p.boneDark);
  // Р”РІРµ С‚СЂРµСѓРіРѕР»СЊРЅС‹Рµ Р»РѕРїР°С‚РєРё (scapulae) РЅР° СЃРїРёРЅРµ
  drawRect(ctx, 26, ry + 1, 4, 5, p.boneLight);
  drawRect(ctx, 35, ry + 1, 4, 5, p.boneLight);
  // Р¦РµРЅС‚СЂР°Р»СЊРЅС‹Р№ РїРѕР·РІРѕРЅРѕС‡РЅРёРє СЃ РѕСЃС‚РёСЃС‚С‹РјРё РѕС‚СЂРѕСЃС‚РєР°РјРё (РІС‹СЃС‚СѓРїР°РµС‚ РїРѕРІРµСЂС… СЂРµР±РµСЂ)
  drawRect(ctx, 31, ry - 1, 3, 13, p.boneLight);
  for (let y = 0; y < 12; y += 2) {
    drawPixel(ctx, 32, ry + y, p.white);
    drawPixel(ctx, 31, ry + y + 1, p.boneDark);
  }

  // Р—Р°С‚С‹Р»РѕРє С‡РµСЂРµРїР° (Р±РµР· РіР»Р°Р·РЅРёС†!)
  const sy = 14 + bob;
  drawOutlineRect(ctx, 25, sy, 15, 14, p.boneMid, p.boneDark);
  drawRect(ctx, 26, sy + 1, 13, 10, p.boneLight);
  // Р§РµСЂРµРїРЅРѕР№ С€РѕРІ / С‚СЂРµС‰РёРЅР° РЅР° Р·Р°С‚С‹Р»РєРµ
  drawPixel(ctx, 32, sy + 3, p.boneDark);
  drawPixel(ctx, 32, sy + 4, p.boneDark);
  drawPixel(ctx, 31, sy + 5, p.boneDark);
  drawPixel(ctx, 33, sy + 5, p.boneDark);
  drawPixel(ctx, 30, sy + 6, p.boneDark);
  drawPixel(ctx, 34, sy + 6, p.boneDark);
  // Р—Р°С‚С‹Р»РѕС‡РЅРѕРµ РѕСЃРЅРѕРІР°РЅРёРµ Рё С€РµР№РЅС‹Рµ РїРѕР·РІРѕРЅРєРё
  drawRect(ctx, 27, sy + 11, 11, 2, p.boneDark);
  drawRect(ctx, 31, sy + 12, 3, 3, p.boneLight);

  // Р©РёС‚ РЅР° Р»РµРІРѕР№ СЂСѓРєРµ (РІРёРґ СЃ РІРЅСѓС‚СЂРµРЅРЅРµР№ СЃС‚РѕСЂРѕРЅС‹: РґРѕСЃРєРё Рё РєРѕР¶Р°РЅС‹Р№ СЂРµРјРµРЅСЊ РґР»СЏ СЂСѓРєРё)
  const shSwing = frame === 0 ? 1 : frame === 2 ? -1 : 0;
  const shY = 28 + bob + shSwing;
  drawOutlineRect(ctx, 15, shY, 10, 14, p.woodBrown, p.ironDark);
  drawRect(ctx, 17, shY + 2, 6, 10, p.woodMid);
  // Р–РµР»РµР·РЅС‹Рµ СЃРєРѕР±С‹ Рё СЂРµРјРµРЅСЊ С…РІР°С‚Р° РІРЅСѓС‚СЂРё С‰РёС‚Р°
  drawRect(ctx, 16, shY + 4, 8, 2, p.ironDark);
  drawRect(ctx, 16, shY + 9, 8, 2, p.ironDark);
  drawRect(ctx, 19, shY + 3, 3, 8, p.boneLight); // РєРѕСЃС‚СЏРЅР°СЏ РєРёСЃС‚СЊ РІ СЂРµРјРЅРµ

  // РњРµС‡ РІ РїСЂР°РІРѕР№ СЂСѓРєРµ
  const swBob = frame === 0 || frame === 1 ? -2 : 2;
  const swX = 41;
  const swY = 22 + bob + swBob;
  drawRect(ctx, swX + 2, swY - 8, 3, 14, p.ironLight);
  drawPixel(ctx, swX + 3, swY - 9, p.white);
  drawRect(ctx, swX, swY + 6, 7, 2, p.ironMid);
  drawRect(ctx, swX + 2, swY + 8, 3, 4, p.woodBrown);
  drawRect(ctx, 39, swY + 8, 4, 3, p.boneLight); // РєРѕСЃС‚СЏРЅР°СЏ РєРёСЃС‚СЊ
}

/**
 * 4. TOXIC SPIDER (РџРµС‰РµСЂРЅС‹Р№ РїР°СѓРє) вЂ” Р’РР” РЎРћ РЎРџРРќР« (СѓС…РѕРґРёС‚ РІРІРµСЂС…).
 * РљСЂСѓРїРЅРѕРµ Р±СЂСЋС€РєРѕ РЅР° РїРµСЂРµРґРЅРµРј РїР»Р°РЅРµ РїРµСЂРµРґ РєР°РјРµСЂРѕР№ СЃ РїР°СѓС‚РёРЅРЅС‹РјРё Р±РѕСЂРѕРґР°РІРєР°РјРё
 * Рё РєР°РїР»РµР№ СЏРґР° СЃР·Р°РґРё, РіРѕР»РѕРІРѕРіСЂСѓРґСЊ С‡Р°СЃС‚РёС‡РЅРѕ РІРёРґРЅР° СЃРїРµСЂРµРґРё-СЃРІРµСЂС…Сѓ, 8 Р»Р°Рї РїРѕ Р±РѕРєР°Рј.
 */
export function drawSpiderBack(ctx: CanvasRenderingContext2D, frame: number) {
  const p = PALETTE;
  const cx = 32;
  const bob = frame % 2 === 1 ? 1 : 0;

  drawGroundShadow(ctx, cx, 20, 4, BASELINE_Y, 0.4);

  // 8 С‡Р»РµРЅРёСЃС‚С‹С… Р»Р°Рї СЂР°СЃС…РѕРґСЏС‚СЃСЏ РІР»РµРІРѕ Рё РІРїСЂР°РІРѕ, РєР°СЃР°СЏСЃСЊ РїР»РѕСЃРєРѕСЃС‚Рё y=55
  const groupA = frame === 0 || frame === 1;
  const drawSpiderSideLeg = (
    side: -1 | 1,
    attachY: number,
    kneeSpan: number,
    footSpan: number,
    footY: number,
    planted: boolean,
  ) => {
    const ax = side === -1 ? 23 : 40;
    const kx = ax + side * kneeSpan;
    const fx = ax + side * footSpan;
    const lift = planted ? 0 : 4;
    const actualFootY = footY - lift;
    // Р‘РµРґСЂРѕ РІРІРµСЂС…-РІР±РѕРє
    drawRect(
      ctx,
      Math.min(ax, kx),
      attachY - 3 + bob,
      Math.abs(kx - ax) + 2,
      3,
      p.spiderCarapaceDark,
    );
    // Р“РѕР»РµРЅСЊ Рє Р·РµРјР»Рµ
    drawRect(
      ctx,
      side === -1 ? fx : kx,
      attachY - 1 + bob,
      3,
      Math.max(4, actualFootY - (attachY - 1 + bob)),
      p.spiderCarapaceLight,
    );
    // Р›Р°РїРєР° РЅР° РїР»РѕСЃРєРѕСЃС‚Рё y=55
    drawRect(
      ctx,
      fx - 1,
      actualFootY - 1,
      4,
      2,
      planted ? p.toxicGreen : p.spiderCarapaceLight,
    );
  };

  // Р›РµРІС‹Рµ 4 Р»Р°РїС‹
  drawSpiderSideLeg(-1, 30, 6, 13, 55, groupA);
  drawSpiderSideLeg(-1, 33, 8, 15, 55, !groupA);
  drawSpiderSideLeg(-1, 36, 7, 12, 55, groupA);
  drawSpiderSideLeg(-1, 39, 5, 9, 55, !groupA);

  // РџСЂР°РІС‹Рµ 4 Р»Р°РїС‹
  drawSpiderSideLeg(1, 30, 6, 13, 55, !groupA);
  drawSpiderSideLeg(1, 33, 8, 15, 55, groupA);
  drawSpiderSideLeg(1, 36, 7, 12, 55, !groupA);
  drawSpiderSideLeg(1, 39, 5, 9, 55, groupA);

  // РџРµСЂРµРґРЅСЏСЏ РіРѕР»РѕРІРѕРіСЂСѓРґСЊ (РІРёРґРЅР° СЃРІРµСЂС…Сѓ РґР°Р»СЊС€Рµ РѕС‚ Р·СЂРёС‚РµР»СЏ, Р±РµР· РіР»Р°Р·)
  const cy = 22 + bob;
  drawOutlineRect(ctx, 25, cy, 14, 10, p.spiderCarapace, p.spiderCarapaceDark);
  drawRect(ctx, 27, cy + 2, 10, 5, p.spiderCarapaceLight);

  // РљСЂСѓРїРЅРѕРµ С€Р°СЂРѕРѕР±СЂР°Р·РЅРѕРµ Р±СЂСЋС€РєРѕ РќРђ РџР•Р Р•Р”РќР•Рњ РџР›РђРќР• (Р±Р»РёР¶Рµ Рє Р·СЂРёС‚РµР»СЋ)
  const by = 28 + bob;
  drawOutlineRect(ctx, 20, by, 24, 18, p.spiderBelly, p.spiderCarapaceDark);
  drawRect(ctx, 22, by + 2, 20, 14, p.spiderCarapace);
  // РЇРґРѕРІРёС‚С‹Р№ РЅРµРѕРЅРѕРІС‹Р№ С‡РµСЂРµРї/РїРµСЃРѕС‡РЅС‹Рµ С‡Р°СЃС‹ РЅР° СЃРїРёРЅРµ Р±СЂСЋС€РєР°
  drawRect(ctx, 29, by + 3, 6, 2, p.toxicGreen);
  drawRect(ctx, 30, by + 5, 4, 3, "#86efac");
  drawRect(ctx, 28, by + 8, 8, 3, p.toxicGreen);
  drawPixel(ctx, 26, by + 6, p.spiderGlow);
  drawPixel(ctx, 37, by + 6, p.spiderGlow);

  // РџР°СѓС‚РёРЅРЅС‹Рµ Р±РѕСЂРѕРґР°РІРєРё (spinnerets) СЃР·Р°РґРё-СЃРЅРёР·Сѓ Р±СЂСЋС€РєР° + РєР°РїР»СЏ С‚РѕРєСЃРёРЅР°
  drawRect(ctx, 29, by + 17, 2, 3, p.spiderCarapaceDark);
  drawRect(ctx, 33, by + 17, 2, 3, p.spiderCarapaceDark);
  if (frame === 1 || frame === 3) {
    drawRect(ctx, 31, by + 18, 2, 3, p.toxicGreen);
    drawPixel(ctx, 31, by + 21, "#86efac");
  }
}

/**
 * 5. ORC BERSERKER (РћСЂРє-Р±РµСЂСЃРµСЂРє) вЂ” Р’РР” РЎРћ РЎРџРРќР«.
 * РњРѕС‰РЅР°СЏ СЃРїРёРЅР° СЃ РїРµСЂРµРєСЂРµСЃС‚РЅС‹РјРё СЂРµРјРЅСЏРјРё Рё РєРѕР»СЊС†РѕРј, РєСЂР°СЃРЅС‹Р№ РёСЂРѕРєРµР· РІРґРѕР»СЊ Р·Р°С‚С‹Р»РєР°,
 * С€РёРїР°СЃС‚С‹Р№ РЅР°РїР»РµС‡РЅРёРє СЃР»РµРІР°, РјРµС…РѕРІР°СЏ РЅР°Р±РµРґСЂРµРЅРЅР°СЏ РїРѕРІСЏР·РєР° СЃР·Р°РґРё Рё РјРѕСЂРіРµРЅС€С‚РµСЂРЅ СЃРїСЂР°РІР°.
 */
export function drawOrcBack(ctx: CanvasRenderingContext2D, frame: number) {
  const p = PALETTE;
  const cx = 32;
  const bob = frame % 2 === 1 ? -1 : 0;

  drawGroundShadow(ctx, cx, 16, 4, BASELINE_Y, 0.45);

  // РўСЏР¶РµР»С‹Рµ РЅРѕРіРё РІ РєРѕРІР°РЅС‹С… СЃР°РїРѕРіР°С… СЃРѕ СЃРїРёРЅС‹
  drawBackLegs(ctx, frame, {
    leftX: 24,
    rightX: 34,
    hipY: 43,
    legW: 6,
    legColor: p.orcArmor,
    legShade: "#0f172a",
    bootColor: p.ironMid,
    soleColor: "#090a0f",
    bootH: 4,
  });

  // РњРµС…РѕРІР°СЏ РїРѕРІСЏР·РєР° Рё С‚СЏР¶РµР»С‹Р№ РїРѕСЏСЃ СЃРѕ СЃРїРёРЅС‹
  drawRect(ctx, 22, 40 + bob, 20, 5, p.orcArmor);
  drawRect(ctx, 25, 42 + bob, 14, 4, p.goblinLeather);

  // РЁРёСЂРѕРєР°СЏ РјСѓСЃРєСѓР»РёСЃС‚Р°СЏ СЃРїРёРЅР°
  const ty = 25 + bob;
  drawOutlineRect(ctx, 21, ty, 22, 16, p.orcSkin, p.orcSkinDark);
  drawRect(ctx, 23, ty + 2, 18, 12, p.orcSkinLight);
  // Р РµР»СЊРµС„ Р»РѕРїР°С‚РѕРє Рё РїРѕР·РІРѕРЅРѕС‡РЅРѕР№ Р»РѕР¶Р±РёРЅРєРё РЅР° СЃРїРёРЅРµ
  drawRect(ctx, 31, ty + 2, 2, 12, p.orcSkinDark);
  drawRect(ctx, 24, ty + 6, 5, 2, p.orcSkinDark);
  drawRect(ctx, 35, ty + 6, 5, 2, p.orcSkinDark);

  // РџРµСЂРµРєСЂРµСЃС‚РЅС‹Рµ РєРѕР¶Р°РЅС‹Рµ СЂРµРјРЅРё Р±РµСЂСЃРµСЂРєР° РЅР° СЃРїРёРЅРµ СЃ Р¶РµР»РµР·РЅС‹Рј РєРѕР»СЊС†РѕРј РІ С†РµРЅС‚СЂРµ
  drawRect(ctx, 24, ty + 2, 3, 3, p.goblinLeather);
  drawRect(ctx, 27, ty + 5, 3, 3, p.goblinLeather);
  drawRect(ctx, 34, ty + 5, 3, 3, p.goblinLeather);
  drawRect(ctx, 37, ty + 2, 3, 3, p.goblinLeather);
  drawRect(ctx, 25, ty + 10, 3, 3, p.goblinLeather);
  drawRect(ctx, 36, ty + 10, 3, 3, p.goblinLeather);
  drawOutlineRect(ctx, 29, ty + 6, 6, 5, p.ironMid, p.ironDark); // РєРѕР»СЊС†Рѕ РЅР° СЃРїРёРЅРµ

  // РЁРёРїР°СЃС‚С‹Р№ Р¶РµР»РµР·РЅС‹Р№ РЅР°РїР»РµС‡РЅРёРє РЅР° Р»РµРІРѕРј РїР»РµС‡Рµ
  drawOutlineRect(ctx, 16, ty - 1, 8, 8, p.ironMid, p.ironDark);
  drawPixel(ctx, 15, ty - 2, p.orcSpike);
  drawPixel(ctx, 19, ty - 3, p.orcSpike);
  drawPixel(ctx, 22, ty - 2, p.orcSpike);

  // Р›РµРІР°СЏ СЂСѓРєР°
  const armSwing = frame === 0 ? 2 : frame === 2 ? -2 : 0;
  drawRect(ctx, 17, ty + 7 + armSwing, 5, 7, p.orcSkin);
  drawRect(ctx, 17, ty + 12 + armSwing, 5, 2, p.orcArmor);

  // Р—Р°С‚С‹Р»РѕРє Рё РєСЂР°СЃРЅС‹Р№ РёСЂРѕРєРµР·
  const hy = 13 + bob;
  drawOutlineRect(ctx, 24, hy, 16, 13, p.orcSkin, p.orcSkinDark);
  drawRect(ctx, 26, hy + 2, 12, 8, p.orcSkinLight);
  // РЈС€Рё РѕСЂРєР° РїРѕ Р±РѕРєР°Рј
  drawRect(ctx, 22, hy + 4, 2, 4, p.orcSkin);
  drawRect(ctx, 40, hy + 4, 2, 4, p.orcSkin);
  // РњРѕС‰РЅС‹Р№ РєСЂР°СЃРЅС‹Р№ РёСЂРѕРєРµР· РёРґРµС‚ РїСЂСЏРјРѕ РІРґРѕР»СЊ Р·Р°С‚С‹Р»РєР° СЃРІРµСЂС…Сѓ РІРЅРёР· РґРѕ С€РµРё!
  drawRect(ctx, 30, hy - 5, 4, 17, p.orcHair);
  drawRect(ctx, 31, hy - 6, 2, 16, "#ef4444");

  // РџСЂР°РІР°СЏ СЂСѓРєР° СЃ С€РёРїР°СЃС‚С‹Рј РјРѕСЂРіРµРЅС€С‚РµСЂРЅРѕРј
  const wy = frame === 0 || frame === 1 ? 16 + bob : 20 + bob;
  drawRect(ctx, 42, ty + 3 - armSwing, 5, 7, p.orcSkin);
  drawRect(ctx, 45, wy, 3, 18, p.woodMid);
  drawOutlineRect(ctx, 42, wy - 6, 9, 8, p.ironMid, p.ironDark);
  drawPixel(ctx, 46, wy - 8, p.orcSpike);
  drawPixel(ctx, 40, wy - 3, p.orcSpike);
  drawPixel(ctx, 52, wy - 3, p.orcSpike);
}

/**
 * 6. CRYPT WRAITH (РџСЂРёР·СЂР°Рє С‚РµРЅРµР№) вЂ” Р’РР” РЎРћ РЎРџРРќР«.
 * Р“Р»СѓР±РѕРєРёР№ РєР°РїСЋС€РѕРЅ СЃРѕ СЃРїРёРЅС‹ СЃ РґР»РёРЅРЅС‹Рј РєР°С‡Р°СЋС‰РёРјСЃСЏ С…РІРѕСЃС‚РѕРј-С€Р»РµР№С„РѕРј РјРµР¶РґСѓ Р»РѕРїР°С‚РѕРє,
 * СЃРІРµС‚СЏС‰РёРµСЃСЏ СЂСѓРЅС‹ РЅР° СЃРїРёРЅРµ РїР»Р°С‰Р°, СЂР°Р·РґРІРѕРµРЅРЅС‹Р№ РїСЂРёР·СЂР°С‡РЅС‹Р№ С€Р»РµР№С„ РєР°СЃР°РµС‚СЃСЏ y=55,
 * С„РѕРЅР°СЂСЊ РґСѓС€ СЃРїСЂР°РІР°.
 */
export function drawWraithBack(ctx: CanvasRenderingContext2D, frame: number) {
  const p = PALETTE;
  const cx = 32;
  const floatY = Math.round(Math.sin((frame / 4) * Math.PI * 2) * 2);
  const sway = frame === 0 ? -2 : frame === 2 ? 2 : 0;

  drawGroundShadow(ctx, cx, 15, 3.5, BASELINE_Y, 0.25);

  // РќРёР¶РЅРёР№ РїСЂРёР·СЂР°С‡РЅС‹Р№ С€Р»РµР№С„ РјР°РЅС‚РёРё РєР°СЃР°РµС‚СЃСЏ РїР»РѕСЃРєРѕСЃС‚Рё y=55
  drawRect(ctx, 25 + sway, 45 + floatY, 14, 6, p.wraithDark);
  drawRect(ctx, 27 + sway, 50, 4, 5, p.wraithMid);
  drawRect(ctx, 33 + sway, 49, 4, 6, p.wraithMid);
  drawPixel(ctx, 28 + sway, 55, p.wraithLight);
  drawPixel(ctx, 35 + sway, 55, p.wraithLight);

  // РЎРїРёРЅР° СЃР°РІР°РЅР° СЃ РІРµСЂС‚РёРєР°Р»СЊРЅС‹РјРё СЃРєР»Р°РґРєР°РјРё Рё РЅРµРєСЂРѕ-СѓР·РѕСЂРѕРј
  const by = 25 + floatY;
  drawOutlineRect(ctx, 21, by, 22, 22, p.wraithDark, p.wraithDeep);
  drawRect(ctx, 23, by + 2, 18, 18, p.wraithMid);
  // РЎРєР»Р°РґРєРё РїР»Р°С‰Р° СЃРѕ СЃРїРёРЅС‹
  drawRect(ctx, 26, by + 3, 2, 16, p.wraithDeep);
  drawRect(ctx, 36, by + 3, 2, 16, p.wraithDeep);
  // РЎРІРµС‚СЏС‰РёР№СЃСЏ СЌС„РёСЂРЅС‹Р№ РїРѕР·РІРѕРЅРѕС‡РЅС‹Р№ СЂСѓРЅРЅС‹Р№ Р·РЅР°Рє РЅР° СЃРїРёРЅРµ
  drawRect(ctx, 31, by + 4, 2, 13, p.wraithLight);
  drawRect(ctx, 28, by + 7, 8, 2, p.wraithLight);
  drawPixel(ctx, 31, by + 7, p.wraithEye);

  // РљР°РїСЋС€РѕРЅ СЃРѕ СЃРїРёРЅС‹ (Р±РµР· Р»РёС†Р°!) СЃ РґР»РёРЅРЅС‹Рј С…РІРѕСЃС‚РѕРј РєР°РїСЋС€РѕРЅР°
  const hy = 11 + floatY;
  drawOutlineRect(ctx, 23, hy, 18, 15, p.wraithDark, p.wraithDeep);
  drawRect(ctx, 25, hy + 2, 14, 11, p.wraithMid);
  // РћСЃС‚СЂС‹Р№ С…РІРѕСЃС‚ РєР°РїСЋС€РѕРЅР° СЃРІРёСЃР°РµС‚ РЅР° СЃРїРёРЅСѓ Рё РєР°С‡Р°РµС‚СЃСЏ РїСЂРё РїРѕР»РµС‚Рµ
  drawRect(ctx, 29 + sway, hy + 8, 6, 11, p.wraithDark);
  drawRect(ctx, 30 + sway, hy + 10, 4, 8, p.wraithLight);
  drawPixel(ctx, 31 + sway, hy + 19, p.wraithGlow);

  // Р¤РѕРЅР°СЂСЊ РґСѓС€ СЃРїСЂР°РІР° РЅР° С†РµРїРё
  const lx = 45 + sway;
  const ly = 24 + floatY;
  drawPixel(ctx, lx, ly - 4, p.ironMid);
  drawPixel(ctx, lx, ly - 2, p.ironLight);
  drawRect(ctx, lx - 3, ly, 7, 2, p.lanternGold);
  drawRect(ctx, lx - 4, ly + 2, 9, 8, "#0f172a");
  drawRect(ctx, lx - 2, ly + 3, 5, 6, p.soulFire);
  drawPixel(ctx, lx, ly + 5, p.soulFireLight);
  drawRect(ctx, lx - 3, ly + 10, 7, 2, p.lanternGold);
}

/**
 * 7. IRONCLAD KNIGHT (Р‘СЂРѕРЅРёСЂРѕРІР°РЅРЅС‹Р№ СЂС‹С†Р°СЂСЊ) вЂ” Р’РР” РЎРћ РЎРџРРќР«.
 * Р—Р°С‚С‹Р»РѕРє С‚РѕРїС…РµР»РјР° СЃ Р·РѕР»РѕС‚С‹Рј СЃСѓР»С‚Р°РЅРѕРј, РЅРёСЃРїР°РґР°СЋС‰РёРј РЅР°Р·Р°Рґ, Р°Р»С‹Р№ РіРµСЂР°Р»СЊРґРёС‡РµСЃРєРёР№ РїР»Р°С‰
 * СЃ Р·РѕР»РѕС‚С‹Рј РєСЂРµСЃС‚РѕРј РїРѕРІРµСЂС… СЃС‚Р°Р»СЊРЅРѕР№ СЃРїРёРЅС‹, РІРЅСѓС‚СЂРµРЅРЅСЏСЏ СЃС‚РѕСЂРѕРЅР° С‰РёС‚Р° СЃР»РµРІР° Рё Р±СѓР»Р°РІР° СЃРїСЂР°РІР°.
 */
export function drawKnightBack(ctx: CanvasRenderingContext2D, frame: number) {
  const p = PALETTE;
  const cx = 32;
  const bob = frame % 2 === 1 ? -1 : 0;

  drawGroundShadow(ctx, cx, 16, 4, BASELINE_Y, 0.45);

  // РўСЏР¶РµР»С‹Рµ Р»Р°С‚РЅС‹Рµ РїРѕРЅРѕР¶Рё Рё СЃР°Р±Р°С‚РѕРЅС‹ СЃРѕ СЃРїРёРЅС‹
  drawBackLegs(ctx, frame, {
    leftX: 25,
    rightX: 34,
    hipY: 44,
    legW: 5,
    legColor: p.knightPlatesMid,
    legShade: p.knightPlatesDark,
    bootColor: p.knightPlatesLight,
    soleColor: "#090a0f",
    bootH: 4,
  });

  // РЎС‚Р°Р»СЊРЅР°СЏ РєРёСЂР°СЃР° Рё РЅР°РїР»РµС‡РЅРёРєРё СЃРѕ СЃРїРёРЅС‹
  const cy = 24 + bob;
  drawOutlineRect(ctx, 22, cy, 20, 20, p.knightPlatesMid, p.knightPlatesDark);
  drawRect(ctx, 24, cy + 2, 16, 16, p.knightPlatesLight);
  // Р›Р°С‚РЅС‹Рµ РЅР°РїР»РµС‡РЅРёРєРё
  drawOutlineRect(ctx, 19, cy, 6, 8, p.knightPlatesLight, p.knightPlatesDark);
  drawOutlineRect(ctx, 39, cy, 6, 8, p.knightPlatesLight, p.knightPlatesDark);

  // Р“РµСЂР°Р»СЊРґРёС‡РµСЃРєРёР№ Р°Р»С‹Р№ РїР»Р°С‰ РІРѕ РІСЃСЋ СЃРїРёРЅСѓ СЃ Р·РѕР»РѕС‚С‹Рј РєСЂРµСЃС‚РѕРј
  const capeSway = frame === 0 ? -1 : frame === 2 ? 1 : 0;
  drawOutlineRect(
    ctx,
    24 + capeSway,
    cy + 2,
    16,
    19,
    p.shieldRed,
    p.knightPlatesDark,
  );
  drawRect(ctx, 26 + capeSway, cy + 4, 12, 15, p.shieldRedDark);
  // Р—РѕР»РѕС‚РѕР№ РѕСЂРґРµРЅСЃРєРёР№ РєСЂРµСЃС‚ РЅР° РїР»Р°С‰Рµ
  drawRect(ctx, 31 + capeSway, cy + 6, 2, 11, p.knightGold);
  drawRect(ctx, 28 + capeSway, cy + 9, 8, 2, p.knightGold);
  drawPixel(ctx, 31 + capeSway, cy + 9, p.knightGoldBright);

  // Р‘Р°С€РµРЅРЅС‹Р№ С‰РёС‚ СЃР»РµРІР° (РІРёРґ СЃРѕ СЃРїРёРЅС‹ вЂ” РІРёРґРµРЅ СЃС‚Р°Р»СЊРЅРѕР№ РѕР±РѕРґ Рё СЂРµРјРЅРё)
  const shY = 23 + bob;
  drawOutlineRect(ctx, 13, shY, 8, 21, p.knightPlatesMid, p.knightPlatesDark);
  drawRect(ctx, 15, shY + 2, 4, 17, p.woodBrown);
  drawRect(ctx, 14, shY + 6, 6, 2, p.knightGold);
  drawRect(ctx, 14, shY + 14, 6, 2, p.knightGold);

  // РЁР»РµРј-С‚РѕРїС…РµР»Рј СЃРѕ СЃРїРёРЅС‹ (Р±РµР· Р·Р°Р±СЂР°Р»Р°!) + РїС‹С€РЅС‹Р№ Р·РѕР»РѕС‚РѕР№ СЃСѓР»С‚Р°РЅ
  const hy = 11 + bob;
  drawOutlineRect(ctx, 25, hy, 14, 14, p.knightPlatesMid, p.knightPlatesDark);
  drawRect(ctx, 27, hy + 2, 10, 10, p.knightPlatesLight);
  // Р—Р°С‚С‹Р»РѕС‡РЅС‹Р№ РІРµСЂС‚РёРєР°Р»СЊРЅС‹Р№ С€РѕРІ Рё Р·Р°РєР»РµРїРєРё С€Р»РµРјР°
  drawRect(ctx, 31, hy + 2, 2, 10, p.knightPlatesDark);
  drawPixel(ctx, 29, hy + 5, p.knightPlatesShine);
  drawPixel(ctx, 34, hy + 5, p.knightPlatesShine);
  // Р—РѕР»РѕС‚РѕР№ СЃСѓР»С‚Р°РЅ РЅРёСЃРїР°РґР°РµС‚ РїРѕ Р·Р°С‚С‹Р»РєСѓ С€Р»РµРјР°
  drawRect(ctx, 29, hy - 5, 6, 6, p.knightGold);
  drawRect(ctx, 30, hy - 6, 4, 4, p.knightGoldBright);
  drawRect(ctx, 30, hy + 1, 4, 7, p.knightGold);

  // РџРµСЂС‡Р°С‚РєР° Рё Р±СѓР»Р°РІР° РІ РїСЂР°РІРѕР№ СЂСѓРєРµ
  const my = frame === 0 || frame === 1 ? 18 + bob : 22 + bob;
  drawRect(ctx, 43, my, 3, 16, p.knightPlatesMid);
  drawOutlineRect(
    ctx,
    41,
    my - 6,
    7,
    7,
    p.knightPlatesLight,
    p.knightPlatesDark,
  );
  drawPixel(ctx, 44, my - 7, p.knightPlatesShine);
  drawPixel(ctx, 40, my - 3, p.knightPlatesShine);
  drawPixel(ctx, 48, my - 3, p.knightPlatesShine);
}

/**
 * 8. MAGMA BRUTE (РњР°РіРјР°С‚РёС‡РµСЃРєРёР№ РіРѕР»РµРј) вЂ” Р’РР” РЎРћ РЎРџРРќР«.
 * РњР°СЃСЃРёРІРЅС‹Р№ Р±Р°Р·Р°Р»СЊС‚РѕРІС‹Р№ РіРѕСЂР± СЃ 3 РїС‹Р»Р°СЋС‰РёРјРё РІСѓР»РєР°РЅРёС‡РµСЃРєРёРјРё РєСЂР°С‚РµСЂР°РјРё РЅР° СЃРїРёРЅРµ,
 * Р»Р°РІРѕРІС‹Рµ С‚СЂРµС‰РёРЅС‹ РІРґРѕР»СЊ РїРѕР·РІРѕРЅРѕС‡РЅРёРєР°, СЂР°СЃРїР»Р°РІР»РµРЅРЅС‹Рµ СЃР»РµРґС‹ РѕС‚ РїСЏС‚РѕРє РЅР° РїР»РѕСЃРєРѕСЃС‚Рё y=55.
 */
export function drawMagmaBruteBack(
  ctx: CanvasRenderingContext2D,
  frame: number,
) {
  const p = PALETTE;
  const cx = 32;
  const bob = frame % 2 === 1 ? -1 : 0;

  drawGroundShadow(ctx, cx, 18, 4.5, BASELINE_Y, 0.5);

  // Р‘Р°Р·Р°Р»СЊС‚РѕРІС‹Рµ РЅРѕРіРё-РєРѕР»РѕРЅРЅС‹ СЃРѕ СЃРїРёРЅС‹
  drawBackLegs(ctx, frame, {
    leftX: 22,
    rightX: 35,
    hipY: 42,
    legW: 7,
    legColor: p.obsidianMid,
    legShade: p.obsidianDark,
    bootColor: p.obsidianLight,
    soleColor: p.lavaBright,
    bootH: 5,
  });
  // РџС‹Р»Р°СЋС‰РёРµ СЃР»РµРґС‹ Р»Р°РІС‹ РѕС‚ РїСЏС‚РѕРє РЅР° РїР»РѕСЃРєРѕСЃС‚Рё y=55
  if (frame === 0) drawRect(ctx, 34, 55, 9, 1, p.lavaHot);
  if (frame === 2) drawRect(ctx, 21, 55, 9, 1, p.lavaHot);

  // РЁРёСЂРѕРєР°СЏ РєР°РјРµРЅРЅР°СЏ СЃРїРёРЅР° СЃ РІСѓР»РєР°РЅРёС‡РµСЃРєРёРјРё СЂР°Р·Р»РѕРјР°РјРё
  const ty = 22 + bob;
  drawOutlineRect(ctx, 19, ty, 26, 21, p.obsidianMid, p.obsidianDark);
  drawRect(ctx, 21, ty + 2, 22, 17, p.obsidianDark);
  // РљР°РјРµРЅРЅС‹Рµ СЃРїРёРЅРЅС‹Рµ РїР»РёС‚С‹
  drawRect(ctx, 22, ty + 3, 7, 6, p.obsidianLight);
  drawRect(ctx, 35, ty + 3, 7, 6, p.obsidianLight);
  drawRect(ctx, 23, ty + 12, 6, 5, p.obsidianMid);
  drawRect(ctx, 35, ty + 12, 6, 5, p.obsidianMid);

  // Y-РѕР±СЂР°Р·РЅС‹Р№ РјР°РіРјР°С‚РёС‡РµСЃРєРёР№ СЂР°Р·Р»РѕРј РІРґРѕР»СЊ С…СЂРµР±С‚Р° Рё СЃРїРёРЅРЅС‹Рµ РєСЂР°С‚РµСЂС‹
  drawRect(ctx, 30, ty + 4, 4, 14, p.lavaDeep);
  drawRect(ctx, 31, ty + 5, 2, 12, p.lavaBright);
  drawRect(ctx, 26, ty + 8, 12, 3, p.lavaMid);
  drawRect(ctx, 29, ty + 7, 6, 5, p.lavaHot);
  drawPixel(ctx, 31, ty + 9, p.lavaWhite);
  drawPixel(ctx, 32, ty + 9, p.lavaWhite);

  // Р—Р°С‚С‹Р»РѕРє РєР°РјРµРЅРЅРѕР№ РіРѕР»РѕРІС‹ Рё Р»Р°РІРѕРІС‹Рµ СЂРѕРіР° (Р±РµР· РіР»Р°Р·РЅРѕР№ С‰РµР»Рё!)
  const hy = 11 + bob;
  drawRect(ctx, 22, hy - 4, 3, 5, p.lavaDeep);
  drawPixel(ctx, 21, hy - 5, p.lavaBright);
  drawRect(ctx, 39, hy - 4, 3, 5, p.lavaDeep);
  drawPixel(ctx, 42, hy - 5, p.lavaBright);
  drawOutlineRect(ctx, 25, hy, 14, 12, p.obsidianMid, p.obsidianDark);
  drawRect(ctx, 27, hy + 2, 10, 8, p.obsidianDark);
  // Р—Р°С‚С‹Р»РѕС‡РЅРѕРµ Р¶РµСЂР»Рѕ СЃ Р»Р°РІРѕР№
  drawRect(ctx, 30, hy + 4, 4, 4, p.lavaBright);
  drawPixel(ctx, 31, hy + 5, p.lavaHot);

  // РћРіСЂРѕРјРЅС‹Рµ Р±Р°Р·Р°Р»СЊС‚РѕРІС‹Рµ РєСѓР»Р°РєРё РїРѕ Р±РѕРєР°Рј
  const armSwing = frame === 0 ? 2 : frame === 2 ? -2 : 0;
  drawOutlineRect(
    ctx,
    13,
    ty + 5 + armSwing,
    7,
    10,
    p.obsidianMid,
    p.obsidianDark,
  );
  drawRect(ctx, 15, ty + 8 + armSwing, 3, 3, p.lavaBright);
  drawOutlineRect(
    ctx,
    44,
    ty + 5 - armSwing,
    7,
    10,
    p.obsidianMid,
    p.obsidianDark,
  );
  drawRect(ctx, 46, ty + 8 - armSwing, 3, 3, p.lavaBright);

  // Р’Р·Р»РµС‚Р°СЋС‰РёРµ СЃРѕ СЃРїРёРЅС‹ РёСЃРєСЂС‹
  const sparkY = (frame * 3) % 10;
  drawPixel(ctx, 28, ty - 2 - sparkY, p.lavaHot);
  drawPixel(ctx, 36, ty - 4 - sparkY, p.lavaBright);
}

/**
 * 9. VOID NECROMANCER (Р§СѓРјРЅРѕР№ РќРµРєСЂРѕРјР°РЅС‚) вЂ” Р’РР” РЎРћ РЎРџРРќР«.
 * Р’С‹СЃРѕРєРёР№ РѕСЃС‚СЂРѕРєРѕРЅРµС‡РЅС‹Р№ РєР°РїСЋС€РѕРЅ СЃР·Р°РґРё (Р±РµР· РјР°СЃРєРё С‡РµСЂРµРїР°!), РјР°РЅС‚РёСЏ СЃ РІС‹С€РёС‚С‹Рј
 * Р·РѕР»РѕС‚С‹Рј РЎРёРјРІРѕР»РѕРј РћРєР° Р‘РµР·РґРЅС‹ РЅР° СЃРїРёРЅРµ, РїРѕСЃРѕС… СЃ РїР°СЂСЏС‰РµР№ СЃС„РµСЂРѕР№ СЃРїСЂР°РІР°.
 */
export function drawNecromancerBack(
  ctx: CanvasRenderingContext2D,
  frame: number,
) {
  const p = PALETTE;
  const cx = 32;
  const bob = frame % 2 === 1 ? -1 : 0;

  drawGroundShadow(ctx, cx, 15, 3.5, BASELINE_Y, 0.4);

  // РЁР°РіРё СЃР°РїРѕРі РїРѕРґ РїРѕРґРѕР»РѕРј РјР°РЅС‚РёРё РЅР° РїР»РѕСЃРєРѕСЃС‚Рё y=55
  drawBackLegs(ctx, frame, {
    leftX: 26,
    rightX: 34,
    hipY: 47,
    legW: 4,
    legColor: p.necroRobeDark,
    legShade: "#090a0f",
    bootColor: p.skullMask,
    soleColor: "#090a0f",
    bootH: 3,
  });

  // РћРєРєСѓР»СЊС‚РЅР°СЏ РјР°РЅС‚РёСЏ СЃРѕ СЃРїРёРЅС‹
  const ry = 24 + bob;
  drawOutlineRect(ctx, 21, ry, 20, 29, p.necroRobeDark, "#090a0f");
  drawRect(ctx, 23, ry + 2, 16, 25, p.necroRobeMid);
  // РЁРёСЂРѕРєР°СЏ Р·РѕР»РѕС‚Р°СЏ СЃС‚Рѕola Рё СЂСѓРЅРёС‡РµСЃРєРёР№ СѓР·РѕСЂ РћРєР° Р‘РµР·РґРЅС‹ РЅР° СЃРїРёРЅРµ РјР°РЅС‚РёРё
  drawRect(ctx, 29, ry + 2, 4, 25, p.necroGold);
  drawOutlineRect(ctx, 26, ry + 6, 10, 8, p.voidDark, p.necroGoldLight);
  drawRect(ctx, 29, ry + 8, 4, 4, p.voidGlow);
  drawPixel(ctx, 30, ry + 9, p.voidCore);
  drawPixel(ctx, 30, ry + 16, p.necroGoldLight);
  drawPixel(ctx, 31, ry + 21, p.necroGoldLight);

  // РљР°РїСЋС€РѕРЅ СЃРѕ СЃРїРёРЅС‹ СЃ Р·РѕР»РѕС‚С‹РјРё СЂРѕР¶РєР°РјРё
  const hy = 10 + bob;
  drawRect(ctx, 23, hy, 2, 6, p.necroGold);
  drawRect(ctx, 39, hy, 2, 6, p.necroGold);
  drawOutlineRect(ctx, 24, hy, 14, 15, p.necroRobeDark, "#090a0f");
  drawRect(ctx, 26, hy + 2, 10, 11, p.necroRobeMid);
  // Р—РѕР»РѕС‚РѕР№ С€РѕРІ РєР°РїСЋС€РѕРЅР° Рё РѕСЃС‚СЂС‹Р№ РєРѕРЅС‡РёРє СЃР·Р°РґРё
  drawRect(ctx, 30, hy + 2, 2, 11, p.necroGold);
  drawRect(ctx, 23, hy + 13, 16, 2, p.necroGold);

  // РџРѕСЃРѕС… Р‘РµР·РґРЅС‹ РІ РїСЂР°РІРѕР№ СЂСѓРєРµ
  const staffBob = frame === 0 || frame === 1 ? -1 : 1;
  const sx = 44;
  const sy = 16 + bob + staffBob;
  drawRect(ctx, sx + 2, sy + 6, 2, 34, p.woodBrown);
  drawRect(ctx, sx, sy + 4, 6, 3, p.skullMask);
  const orbY = sy - 4 + (frame % 2 === 0 ? -1 : 1);
  drawOutlineRect(ctx, sx - 2, orbY, 9, 9, p.voidDark, p.voidGlow);
  drawRect(ctx, sx - 1, orbY + 1, 7, 7, p.voidGlow);
  drawRect(ctx, sx, orbY + 2, 5, 5, p.voidCore);
  drawPixel(ctx, sx + 2, orbY + 3, p.white);
  const orbitX = Math.round(Math.cos(frame * 1.57) * 7);
  drawPixel(ctx, sx + 2 + orbitX, orbY + 4, p.necroGoldLight);
}

/**
 * 10. BOSS: BONE COLOSSUS (Р‘РћРЎРЎ: РљРѕСЃС‚СЏРЅРѕР№ РљРѕР»РѕСЃСЃ) вЂ” Р’РР” РЎРћ РЎРџРРќР«.
 * Р“СЂРѕРјР°РґРЅС‹Р№ 64x64 СЃРёР»СѓСЌС‚ СЃРѕ СЃРїРёРЅС‹: СЂРѕРіР°С‚С‹Р№ Р·Р°С‚С‹Р»РѕРє С‡РµСЂРµРїР° СЃ Р·РѕР»РѕС‚РѕР№ РєРѕСЂРѕРЅРѕР№,
 * РёСЃРїРѕР»РёРЅСЃРєРёРµ С€РёРїР°СЃС‚С‹Рµ РЅР°РїР»РµС‡РЅРёРєРё, С€РёСЂРѕРєРёР№ СЂРІР°РЅС‹Р№ Р±Р°РіСЂРѕРІС‹Р№ РїР»Р°С‰ РЅР° РїРµСЂРµРґРЅРµРј РїР»Р°РЅРµ
 * СЃ РїС‹Р»Р°СЋС‰РёРј СЃРєРІРѕР·СЊ Р±СЂРѕРЅСЋ РёР·СѓРјСЂСѓРґРЅС‹Рј РЅРµРєСЂРѕ-РїРѕР·РІРѕРЅРѕС‡РЅРёРєРѕРј Рё РіРёРіР°РЅС‚СЃРєРёРј Р СѓРЅРЅС‹Рј РљР»РёРЅРєРѕРј СЃРїСЂР°РІР°.
 */
export function drawBoneColossusBack(
  ctx: CanvasRenderingContext2D,
  frame: number,
) {
  const p = PALETTE;
  const cx = 32;
  const bob = frame % 2 === 1 ? -1 : 0;

  drawGroundShadow(ctx, cx, 24, 6, BASELINE_Y, 0.55);

  // РўРёС‚Р°РЅРёС‡РµСЃРєРёРµ РєРѕСЃС‚СЏРЅС‹Рµ РЅРѕРіРё СЃРѕ СЃРїРёРЅС‹ (РІРёРґРЅС‹ РїРѕРґ СЂРІР°РЅС‹Рј РєСЂР°РµРј РїР»Р°С‰Р°)
  drawBackLegs(ctx, frame, {
    leftX: 20,
    rightX: 36,
    hipY: 41,
    legW: 8,
    legColor: p.bossBoneMid,
    legShade: p.bossBoneDark,
    bootColor: p.bossBoneLight,
    soleColor: "#090a0f",
    bootH: 5,
  });
  // РР·СѓРјСЂСѓРґРЅС‹Рµ СЂР°СЃРєРѕР»С‹ Р·РµРјР»Рё РїРѕРґ РїСЏС‚РєР°РјРё РЅР° РїР»РѕСЃРєРѕСЃС‚Рё y=55
  if (frame === 0) drawRect(ctx, 33, 55, 14, 1, p.bossNecroFlameBright);
  if (frame === 2) drawRect(ctx, 17, 55, 14, 1, p.bossNecroFlameBright);

  // РЁРёСЂРѕРєР°СЏ СЃРїРёРЅР° Р±СЂРѕРЅРёСЂРѕРІР°РЅРЅРѕРіРѕ СЃРєРµР»РµС‚Р°-С‚РёС‚Р°РЅР°
  const by = 20 + bob;
  drawOutlineRect(ctx, 18, by, 28, 22, p.bossBoneMid, p.bossBoneDark);

  // Р¦Р°СЂСЃРєРёР№ СЂРІР°РЅС‹Р№ Р±Р°РіСЂРѕРІС‹Р№ РїР»Р°С‰ РќРђ РџР•Р Р•Р”РќР•Рњ РџР›РђРќР• (Р·Р°РєСЂС‹РІР°РµС‚ СЃРїРёРЅСѓ Р±РѕСЃСЃР°)
  const capeWave = frame === 0 ? -2 : frame === 2 ? 2 : 0;
  drawOutlineRect(
    ctx,
    16 + capeWave,
    by + 2,
    32,
    27,
    p.bossCapeDark,
    "#090a0f",
  );
  drawRect(ctx, 18 + capeWave, by + 4, 28, 22, p.bossCapeRed);
  drawRect(ctx, 21 + capeWave, by + 6, 22, 18, p.bossCapeDark);
  // Р РІР°РЅС‹Рµ Р·СѓР±СЊСЏ РїРѕРґРѕР»Р° РїР»Р°С‰Р°
  drawRect(ctx, 17 + capeWave, by + 27, 5, 4, p.bossCapeLight);
  drawRect(ctx, 25 + capeWave, by + 28, 6, 4, p.bossCapeRed);
  drawRect(ctx, 34 + capeWave, by + 28, 6, 4, p.bossCapeRed);
  drawRect(ctx, 42 + capeWave, by + 27, 5, 4, p.bossCapeLight);

  // РР·СѓРјСЂСѓРґРЅС‹Р№ РЅРµРєСЂРѕС‚РёС‡РµСЃРєРёР№ РїРѕР·РІРѕРЅРѕС‡РЅРёРє Рё СЂСѓРЅС‹ Р РѕРєР°, РїС‹Р»Р°СЋС‰РёРµ РїРѕРІРµСЂС… С…СЂРµР±С‚Р° РїР»Р°С‰Р°
  const glow = frame % 2 === 0 ? p.bossNecroFlameBright : p.bossSoulGlow;
  drawOutlineRect(ctx, 28 + capeWave, by + 3, 8, 19, p.bossBoneDark, "#090a0f");
  drawRect(ctx, 30 + capeWave, by + 4, 4, 17, p.bossNecroFlameMid);
  for (let y = 0; y < 16; y += 3) {
    drawRect(ctx, 29 + capeWave, by + 5 + y, 6, 2, glow);
    drawPixel(ctx, 31 + capeWave, by + 5 + y, p.white);
  }

  // РСЃРїРѕР»РёРЅСЃРєРёРµ С€РёРїР°СЃС‚С‹Рµ РЅР°РїР»РµС‡РЅРёРєРё-Р±Р°С€РЅРё СЃРѕ СЃРїРёРЅС‹
  const sy = 16 + bob;
  drawOutlineRect(ctx, 10, sy, 12, 11, p.bossBoneMid, p.bossBoneDark);
  drawRect(ctx, 12, sy + 2, 8, 6, p.bossBoneLight);
  drawPixel(ctx, 10, sy - 3, p.bossBoneLight);
  drawPixel(ctx, 14, sy - 5, p.bossBoneLight);
  drawPixel(ctx, 18, sy - 4, p.bossBoneLight);

  drawOutlineRect(ctx, 42, sy, 12, 11, p.bossBoneMid, p.bossBoneDark);
  drawRect(ctx, 44, sy + 2, 8, 6, p.bossBoneLight);
  drawPixel(ctx, 45, sy - 4, p.bossBoneLight);
  drawPixel(ctx, 49, sy - 5, p.bossBoneLight);
  drawPixel(ctx, 53, sy - 3, p.bossBoneLight);

  // Р“РёРіР°РЅС‚СЃРєРёР№ СЂРѕРіР°С‚С‹Р№ С‡РµСЂРµРї Рё Р·РѕР»РѕС‚Р°СЏ РєРѕСЂРѕРЅР° РЎРћ РЎРџРРќР« (y=6)
  const hy = 6 + bob;
  // Р”РµРјРѕРЅРёС‡РµСЃРєРёРµ СЂРѕРіР° СЂР°СЃС…РѕРґСЏС‚СЃСЏ РІ СЃС‚РѕСЂРѕРЅС‹
  drawRect(ctx, 18, hy, 4, 7, p.bossBoneMid);
  drawRect(ctx, 14, hy - 4, 5, 5, p.bossBoneLight);
  drawPixel(ctx, 13, hy - 5, p.bossBoneLight);
  drawRect(ctx, 42, hy, 4, 7, p.bossBoneMid);
  drawRect(ctx, 45, hy - 4, 5, 5, p.bossBoneLight);
  drawPixel(ctx, 50, hy - 5, p.bossBoneLight);

  // РљРѕСЂРѕРЅР° Р’Р»Р°РґС‹РєРё СЃРѕ СЃРїРёРЅС‹
  drawRect(ctx, 24, hy - 2, 16, 4, p.bossCrownGold);
  drawPixel(ctx, 24, hy - 4, p.bossCrownGlow);
  drawPixel(ctx, 28, hy - 5, p.bossCrownGlow);
  drawPixel(ctx, 32, hy - 6, p.bossCrownGlow);
  drawPixel(ctx, 36, hy - 5, p.bossCrownGlow);
  drawPixel(ctx, 40, hy - 4, p.bossCrownGlow);
  drawPixel(ctx, 32, hy - 2, p.bossRuby);

  // Р—Р°С‚С‹Р»РѕРє С‡РµСЂРµРїР° (Р±РµР· РіР»Р°Р· Рё Р·СѓР±РѕРІ!) СЃ РјРѕС‰РЅС‹Рј Р·Р°С‚С‹Р»РѕС‡РЅС‹Рј РіСЂРµР±РЅРµРј
  drawOutlineRect(ctx, 24, hy + 2, 16, 14, p.bossBoneMid, p.bossBoneDark);
  drawRect(ctx, 26, hy + 4, 12, 9, p.bossBoneLight);
  drawRect(ctx, 31, hy + 3, 2, 11, p.bossBoneDark); // Р·Р°С‚С‹Р»РѕС‡РЅС‹Р№ С€РѕРІ
  drawRect(ctx, 28, hy + 8, 8, 2, p.bossBoneMid);

  // РљРѕР»РѕСЃСЃР°Р»СЊРЅС‹Р№ Р СѓРЅРёС‡РµСЃРєРёР№ РљР»РёРЅРѕРє РІ РїСЂР°РІРѕР№ СЂСѓРєРµ
  const wy = frame === 0 || frame === 1 ? 14 + bob : 18 + bob;
  const wx = 52;
  drawRect(ctx, wx, wy - 8, 4, 34, p.bossBladeDark);
  drawRect(ctx, wx + 1, wy - 6, 2, 30, p.bossBladeSteel);
  drawPixel(ctx, wx - 1, wy - 2, p.bossNecroFlameBright);
  drawPixel(ctx, wx - 1, wy + 4, p.bossNecroFlameBright);
  drawPixel(ctx, wx - 1, wy + 10, p.bossNecroFlameBright);
  drawPixel(ctx, wx - 1, wy + 16, p.bossNecroFlameBright);
  drawPixel(ctx, wx + 1, wy - 9, p.bossSoulGlow);
  drawRect(ctx, wx - 2, wy + 26, 8, 3, p.bossCrownGold);
  drawRect(ctx, wx, wy + 28, 5, 4, p.bossBoneLight);
}

/**
 * Р¤СЂРѕРЅС‚Р°Р»СЊРЅС‹Рµ (Front View вЂ” РёРґСѓС‚ РІРЅРёР· РЅР° Р·СЂРёС‚РµР»СЏ) РІРµСЂСЃРёРё РјРѕР±РѕРІ РўРёСЂР° 1
 * РґР»СЏ РїРѕРґРґРµСЂР¶РєРё РІСЃРµС… 3 СЂР°РєСѓСЂСЃРѕРІ (РЎРїРёРЅР° / Р‘РѕРє / Р¤СЂРѕРЅС‚).
 */
export function drawTier1Front(
  ctx: CanvasRenderingContext2D,
  mobId: number,
  frame: number,
) {
  const p = PALETTE;
  const cx = 32;
  const bob = frame % 2 === 1 ? -1 : 0;

  if (mobId === 1) {
    // Slime Front
    const yOff = frame === 2 ? -6 : 0;
    drawGroundShadow(ctx, cx, frame === 2 ? 9 : 15, 3.5, BASELINE_Y, 0.38);
    drawOutlineRect(ctx, 17, 38 + yOff, 30, 18, p.slimeBase, p.slimeDark);
    drawRect(ctx, 19, 40 + yOff, 26, 13, p.slimeLight);
    drawRect(ctx, 21, 41 + yOff, 9, 3, p.slimeBright);
    drawRect(ctx, 29, 45 + yOff, 6, 6, p.slimeCore);
    drawRect(ctx, 24, 44 + yOff, 3, 4, p.slimeEye);
    drawPixel(ctx, 24, 44 + yOff, p.white);
    drawRect(ctx, 37, 44 + yOff, 3, 4, p.slimeEye);
    drawPixel(ctx, 37, 44 + yOff, p.white);
    return;
  }

  if (mobId === 2) {
    // Goblin Front
    drawGroundShadow(ctx, cx, 14, 3, BASELINE_Y, 0.35);
    drawBackLegs(ctx, frame, {
      leftX: 26,
      rightX: 34,
      hipY: 45,
      legW: 4,
      legColor: p.goblinSkin,
      legShade: p.goblinDark,
      bootColor: p.goblinLeather,
    });
    drawOutlineRect(ctx, 25, 32 + bob, 14, 13, p.goblinSkin, p.goblinDark);
    drawRect(ctx, 26, 33 + bob, 3, 10, p.goblinLeather);
    drawRect(ctx, 35, 33 + bob, 3, 10, p.goblinLeather);
    const hy = 19 + bob;
    drawRect(ctx, 18, hy + 4, 6, 4, p.goblinSkin);
    drawRect(ctx, 40, hy + 4, 6, 4, p.goblinSkin);
    drawOutlineRect(ctx, 24, hy, 16, 14, p.goblinSkin, p.goblinDark);
    drawRect(ctx, 27, hy + 4, 3, 3, "#facc15");
    drawPixel(ctx, 28, hy + 5, "#000000");
    drawRect(ctx, 34, hy + 4, 3, 3, "#facc15");
    drawPixel(ctx, 35, hy + 5, "#000000");
    drawRect(ctx, 30, hy + 7, 4, 3, p.goblinNose);
    drawRect(ctx, 41, 27 + bob, 2, 9, p.ironLight);
    return;
  }

  if (mobId === 3) {
    // Skeleton Front
    drawGroundShadow(ctx, cx, 14, 3, BASELINE_Y, 0.35);
    drawBackLegs(ctx, frame, {
      leftX: 27,
      rightX: 35,
      hipY: 43,
      legW: 3,
      legColor: p.boneLight,
      legShade: p.boneDark,
      bootColor: p.boneMid,
    });
    drawRect(ctx, 31, 28 + bob, 3, 14, p.boneMid);
    drawRect(ctx, 25, 30 + bob, 15, 2, p.boneLight);
    drawRect(ctx, 25, 34 + bob, 15, 2, p.boneLight);
    drawRect(ctx, 27, 38 + bob, 11, 2, p.boneMid);
    const sy = 14 + bob;
    drawOutlineRect(ctx, 25, sy, 15, 14, p.boneMid, p.boneDark);
    drawRect(ctx, 26, sy + 1, 13, 8, p.boneLight);
    drawRect(ctx, 27, sy + 7, 3, 3, p.boneEye);
    drawPixel(ctx, 28, sy + 8, p.boneEyeGlow);
    drawRect(ctx, 35, sy + 7, 3, 3, p.boneEye);
    drawPixel(ctx, 36, sy + 8, p.boneEyeGlow);
    drawOutlineRect(ctx, 16, 28 + bob, 9, 14, p.woodMid, p.ironDark);
    drawRect(ctx, 43, 18 + bob, 3, 14, p.ironLight);
    return;
  }

  if (mobId === 4) {
    // Spider Front
    drawSpiderBack(ctx, frame);
    const cy = 33 + (frame % 2);
    drawOutlineRect(
      ctx,
      25,
      cy,
      14,
      11,
      p.spiderCarapace,
      p.spiderCarapaceDark,
    );
    drawRect(ctx, 28, cy + 3, 2, 2, p.spiderEye);
    drawRect(ctx, 31, cy + 2, 2, 2, p.spiderEye);
    drawRect(ctx, 34, cy + 3, 2, 2, p.spiderEye);
    drawRect(ctx, 29, cy + 9, 2, 4, "#e2e8f0");
    drawRect(ctx, 33, cy + 9, 2, 4, "#e2e8f0");
    return;
  }

  if (mobId === 5) {
    // Orc Front
    drawOrcBack(ctx, frame);
    const hy = 13 + bob;
    drawOutlineRect(ctx, 24, hy, 16, 13, p.orcSkin, p.orcSkinDark);
    drawRect(ctx, 27, hy + 5, 3, 2, "#dc2626");
    drawRect(ctx, 34, hy + 5, 3, 2, "#dc2626");
    drawRect(ctx, 27, hy + 8, 3, 4, p.orcTusk);
    drawRect(ctx, 34, hy + 8, 3, 4, p.orcTusk);
    return;
  }

  if (mobId === 6) {
    // Wraith Front
    drawWraithBack(ctx, frame);
    const floatY = Math.round(Math.sin((frame / 4) * Math.PI * 2) * 2);
    const hy = 11 + floatY;
    drawRect(ctx, 26, hy + 5, 12, 8, p.wraithDeep);
    drawRect(ctx, 28, hy + 7, 3, 2, p.wraithLight);
    drawRect(ctx, 33, hy + 7, 3, 2, p.wraithLight);
    return;
  }

  if (mobId === 7) {
    // Knight Front
    drawKnightBack(ctx, frame);
    const hy = 11 + bob;
    drawRect(ctx, 27, hy + 7, 10, 2, "#090a0f");
    drawRect(ctx, 31, hy + 7, 2, 5, "#090a0f");
    drawPixel(ctx, 29, hy + 7, p.visorGlow);
    drawPixel(ctx, 34, hy + 7, p.visorGlow);
    return;
  }

  if (mobId === 8) {
    // Magma Brute Front
    drawMagmaBruteBack(ctx, frame);
    const hy = 11 + bob;
    drawRect(ctx, 28, hy + 5, 8, 3, p.lavaHot);
    drawPixel(ctx, 29, hy + 6, p.lavaWhite);
    drawPixel(ctx, 34, hy + 6, p.lavaWhite);
    return;
  }

  if (mobId === 9) {
    // Necromancer Front
    drawNecromancerBack(ctx, frame);
    const hy = 10 + bob;
    drawRect(ctx, 27, hy + 5, 10, 7, p.skullMask);
    drawRect(ctx, 30, hy + 10, 4, 4, p.skullMask);
    drawRect(ctx, 28, hy + 7, 2, 2, p.voidGlow);
    drawRect(ctx, 34, hy + 7, 2, 2, p.voidGlow);
    return;
  }

  // Boss #10 Front
  drawBoneColossusBack(ctx, frame);
  const hy = 6 + bob;
  drawRect(ctx, 27, hy + 7, 3, 3, p.bossNecroFlameBright);
  drawPixel(ctx, 28, hy + 8, p.bossSoulGlow);
  drawRect(ctx, 34, hy + 7, 3, 3, p.bossNecroFlameBright);
  drawPixel(ctx, 35, hy + 8, p.bossSoulGlow);
  drawRect(ctx, 28, hy + 12, 8, 3, p.bossBoneDark);
}

/**
 * Р”РёСЃРїР°С‚С‡РµСЂ РѕС‚СЂРёСЃРѕРІРєРё РўРёСЂР° 1 РЎРћ РЎРџРРќР« (mobs 1..10).
 */
export function drawTier1Back(
  ctx: CanvasRenderingContext2D,
  mobId: number,
  frame: number,
) {
  switch (mobId) {
    case 1:
      drawSlimeBack(ctx, frame);
      break;
    case 2:
      drawGoblinBack(ctx, frame);
      break;
    case 3:
      drawSkeletonBack(ctx, frame);
      break;
    case 4:
      drawSpiderBack(ctx, frame);
      break;
    case 5:
      drawOrcBack(ctx, frame);
      break;
    case 6:
      drawWraithBack(ctx, frame);
      break;
    case 7:
      drawKnightBack(ctx, frame);
      break;
    case 8:
      drawMagmaBruteBack(ctx, frame);
      break;
    case 9:
      drawNecromancerBack(ctx, frame);
      break;
    case 10:
      drawBoneColossusBack(ctx, frame);
      break;
    default:
      drawSlimeBack(ctx, frame);
  }
}
