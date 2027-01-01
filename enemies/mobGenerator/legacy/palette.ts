// Retro pixel art palette constants and canvas drawing helpers

export const PALETTE = {
  // Shared outlines & shadows
  outlineDark: '#090a0f',
  shadowFloor: 'rgba(0, 0, 0, 0.28)',
  
  // Slime
  slimeDark: '#14532d',
  slimeBase: '#16a34a',
  slimeLight: '#22c55e',
  slimeBright: '#86efac',
  slimeCore: '#4ade80',
  slimeEye: '#052e16',
  white: '#ffffff',

  // Goblin
  goblinDark: '#1e3a1e',
  goblinSkin: '#4d7c0f',
  goblinLight: '#65a30d',
  goblinLeather: '#78350f',
  goblinLeatherLight: '#92400e',
  goblinNose: '#3f6212',
  ironDark: '#334155',
  ironMid: '#64748b',
  ironLight: '#94a3b8',

  // Skeleton
  boneDark: '#64748b',
  boneMid: '#cbd5e1',
  boneLight: '#f1f5f9',
  boneEye: '#06b6d4',
  boneEyeGlow: '#67e8f9',
  woodBrown: '#451a03',
  woodMid: '#78350f',

  // Spider
  spiderCarapaceDark: '#1e1b4b',
  spiderCarapace: '#312e81',
  spiderCarapaceLight: '#4338ca',
  spiderBelly: '#581c87',
  spiderGlow: '#a855f7',
  toxicGreen: '#22c55e',
  spiderEye: '#ef4444',
  spiderEyeGlow: '#fca5a5',

  // Orc
  orcSkinDark: '#14532d',
  orcSkin: '#15803d',
  orcSkinLight: '#22c55e',
  orcHair: '#b91c1c',
  orcTusk: '#fef08a',
  orcArmor: '#1e293b',
  orcSpike: '#94a3b8',
  orcBloodStripe: '#dc2626',

  // Wraith
  wraithDeep: '#020617',
  wraithDark: '#0f172a',
  wraithMid: '#1e293b',
  wraithLight: '#38bdf8',
  wraithGlow: '#7dd3fc',
  wraithEye: '#e0f2fe',
  lanternGold: '#d97706',
  soulFire: '#06b6d4',
  soulFireLight: '#a5f3fc',

  // Knight
  knightPlatesDark: '#1e293b',
  knightPlatesMid: '#475569',
  knightPlatesLight: '#94a3b8',
  knightPlatesShine: '#e2e8f0',
  knightGold: '#eab308',
  knightGoldBright: '#fef08a',
  shieldRedDark: '#7f1d1d',
  shieldRed: '#dc2626',
  shieldRedLight: '#ef4444',
  visorGlow: '#38bdf8',

  // Magma Brute
  obsidianDark: '#0c0a09',
  obsidianMid: '#292524',
  obsidianLight: '#57534e',
  lavaDeep: '#9a3412',
  lavaMid: '#ea580c',
  lavaBright: '#f97316',
  lavaHot: '#fde047',
  lavaWhite: '#fef9c3',

  // Necromancer
  necroRobeDark: '#1e1b4b',
  necroRobeMid: '#4c1d95',
  necroRobeLight: '#6d28d9',
  necroGold: '#ca8a04',
  necroGoldLight: '#facc15',
  voidDark: '#3b0764',
  voidGlow: '#a855f7',
  voidCore: '#e9d5ff',
  skullMask: '#e2e8f0',

  // Boss: Bone Colossus
  bossBoneDark: '#334155',
  bossBoneMid: '#94a3b8',
  bossBoneLight: '#f8fafc',
  bossCrownGold: '#ca8a04',
  bossCrownGlow: '#fef08a',
  bossRuby: '#e11d48',
  bossNecroFlameDark: '#14532d',
  bossNecroFlameMid: '#16a34a',
  bossNecroFlameBright: '#4ade80',
  bossSoulGlow: '#bbf7d0',
  bossBladeDark: '#0f172a',
  bossBladeSteel: '#475569',
  bossCapeDark: '#450a0a',
  bossCapeRed: '#991b1b',
  bossCapeLight: '#dc2626',

  // ===== TIER 2: Deep Forest / Thicket (Р›РµСЃРЅР°СЏ С‡Р°С‰Р°) =====
  sandOutline: '#0f2415',          // РњРѕС…/РєРѕСЃС‹ РґСЂРёР°РґС‹: РѕР±РІРѕРґРєР°
  sandDark: '#1e3a24',             // РњРѕС…: С‚РµРјРЅС‹Р№
  sandBase: '#2d5a3a',             // РњРѕС…: Р±Р°Р·РёСЃ
  sandMid: '#4c8c5f',              // РњРѕС…: СЃРІРµС‚Р»С‹Р№
  sandLight: '#93c5a4',            // РљРѕР¶Р° РґСЂРёР°РґС‹, С„РµР№
  sandBright: '#a7f3d0',           // РР·СѓРјСЂСѓРґРЅС‹Р№ СЃРІРµС‚
  scarabDark: '#1b120d',           // РќРѕР¶РєР° РіСЂРёР±Р°: С‚РµРјРЅР°СЏ
  scarabBase: '#9f1d1d',           // РљСЂР°СЃРЅР°СЏ С€Р»СЏРїРєР° РіСЂРёР±Р°
  scarabMid: '#dc2626',            // РђР»С‹Р№ РіСЂРёР±
  scarabLight: '#fca5a5',          // РЎРїРѕСЂС‹, РїСЏС‚РЅР° РіСЂРёР±Р°
  scarabGold: '#fbbf24',           // РЇРЅС‚Р°СЂРЅС‹Р№ СЃРІРµС‚ С„РµР№
  mummyDark: '#1f120d',            // РљРѕСЂР° РєРѕСЂРЅСЏ: С‚РµРјРЅР°СЏ
  mummyShade: '#442912',           // РљРѕСЂРЅРё Р“СѓР»СЏ: РєРѕСЂР°
  mummyBase: '#7a4e29',            // РЎСѓС…Р°СЏ РіРЅРёР»СЊ
  mummyLight: '#b48a58',           // РљРѕСЂРёС‡РЅРµРІС‹Р№ РјРѕС… РЅР° РєРѕСЂРЅСЏС…
  mummyEye: '#fbbf24',             // РўР»РµСЋС‰РёР№ РѕРіРѕРЅСЊ РёР·РЅСѓС‚СЂРё РєРѕСЂРЅРµР№
  scorpionDark: '#042f2e',         // Р‘РѕР»РѕС‚Рѕ: С‚РµРјРЅРѕРµ
  scorpionBase: '#134e4a',         // РўРёРЅР°
  scorpionMid: '#115e59',          // Р›Р°РїС‹ Р±РѕР»РѕС‚РЅРѕР№ С‚РІР°СЂРё
  scorpionLight: '#14b8a6',        // РЎРІРµС‚РёР»СЊРЅРёРє
  scorpionAmber: '#67e8f9',        // Р“Р»Р°Р·Р° СЂС‹СЃРё РІРѕРґСЏРЅС‹С… РѕРіРѕРЅСЊРєРѕРІ
  basiliskDark: '#111c16',         // Р›РµСЃРЅР°СЏ СЂС‹СЃСЊ: С‚РµРјРЅР°СЏ С€РµСЂСЃС‚СЊ
  basiliskBase: '#2d3d26',         // РћСЃРЅРѕРІР° РІРѕР»РєР°
  basiliskMid: '#5c7b43',          // РњРѕС… РЅР° СЃРїРёРЅРµ
  basiliskLight: '#a3b98f',        // Р›Р°РїС‹ Рё РјРѕСЂРґР° СЂС‹СЃРё
  basiliskEye: '#4ade80',          // РЎРІРµС‚ Р·РµР»РµРЅРѕРіРѕ РІРѕР»С€РµР±СЃС‚РІР°
  basiliskJade: '#46b69a',
  anubisDark: '#111827',           // Р РѕРіР°, РєРѕРіС‚Рё Р›РµСЃРЅРѕРіРѕ СЃС‚СЂР°Р¶Р°
  anubisBlue: '#334155',           // РЁРµСЂСЃС‚СЊ РѕР»РµРЅСЏ
  anubisLight: '#94a3b8',          // РљРѕСЃС‚СЏРЅС‹Рµ СѓРєСЂР°С€РµРЅРёСЏ, РіР»Р°Р·Р° РІРµРґСЊРјС‹
  anubisGold: '#a16207',           // Р”РµСЂРµРІСЏРЅРЅС‹Рµ РѕР»РµРЅСЊРё СЂРѕРіР°
  anubisBright: '#fef08a',
  djinnDark: '#042f2e',            // Р”СѓС… Р±РѕР»РѕС‚ (СЃРІРµС‚Р»СЏС‡РєРё)
  djinnBlue: '#134e4a',            // РўРµР»Рѕ РјР°РЅРґСЂР°РіРѕСЂР°
  djinnLight: '#14b8a6',           // РљРѕР»РѕРєРѕР»СЊС‡РёРє/РіР»Р°Р·РѕРє РґСѓС…Р°
  djinnGlow: '#67e8f9',            // РЎРёРЅРёР№ СЃРёРЅРёР№ РѕРіРѕРЅРµРє
  djinnGold: '#fbbf24',
  sarcophagusDark: '#1a1a0a',      // Р“РЅРѕРј-РіРѕР»РµРј: С‚РµРјРЅР°СЏ Р·РµРјР»СЏ
  sarcophagusBase: '#3f6212',      // РћСЃРЅРѕРІРЅРѕР№ РјРѕС… Р’СЊСЋРЅРєР°
  sarcophagusLight: '#84a24b',     // РњРѕС… СЃРІРµС‚Р»С‹Р№, Р»РёСЃС‚РІР°
  sarcophagusGold: '#fbbf24',
  sunPriestDark: '#1e3a24',        // Р’РµРґСЊРјР°: РіР»СѓР±РѕРєРёР№ Р»РµСЃ
  sunPriestBlue: '#2c4c26',        // РџР»Р°С‰ РІРµРґСЊРјС‹
  sunPriestLight: '#5f7f40',       // РљРѕР¶Р° РІРµРґСЊРјС‹, РјРѕС…
  sunPriestGold: '#a16207',        // РљРѕСЃС‚СЏРЅС‹Рµ РјР°СЃРєРёСЂРѕРІРєРё, Р±СѓР±РЅС‹
  sunGlow: '#fef08a',              // РЎРІРµС‚ Р·РµР»СЊСЏ
  pharaohDark: '#121c14',          // Р’РµСЂС…РЅРёР№ Р‘РѕСЃСЃ Р­РЅС‚-РєРѕСЂРµРЅСЊ: С‚СЊРјР°
  pharaohBlue: '#232d15',          // Р’РµС‚РєРё, С‚РѕР»С‡РєРё Р±РѕСЃСЃР°
  pharaohLight: '#3b4d1f',         // РўРѕР»СЃС‚Р°СЏ РєРѕСЂР° СЃРѕ СЃРїРёРЅС‹
  pharaohGold: '#a16207',          // Р–РёРІС‹Рµ СЂРѕРіР°-РІРµС‚РєРё, Р±РѕСЂРѕРґР°
  pharaohBright: '#fbbf24',
  pharaohRuby: '#dc2626',          // РљСЂР°СЃРЅС‹Рµ РјСѓС…РѕРјРѕСЂС‹ РЅР° Р±РѕСЃСЃРµ Р­РЅС‚Рµ
  pharaohSoulDark: '#052e16',
  pharaohSoul: '#16a34a',          // Р”СЂРµРІРЅРµР№С€РёР№ Р·РµР»РµРЅС‹Р№ РґСѓС… Р­РЅС‚Р°
  pharaohSoulBright: '#4ade80',
};

// Precise canvas drawing helpers for pixel art (no anti-aliasing)
export function drawPixel(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
}

export function drawRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

export function drawOutlineRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fillColor: string,
  outlineColor: string
) {
  ctx.fillStyle = outlineColor;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  if (w > 2 && h > 2) {
    ctx.fillStyle = fillColor;
    ctx.fillRect(Math.floor(x + 1), Math.floor(y + 1), Math.floor(w - 2), Math.floor(h - 2));
  }
}

export function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  rx: number,
  ry: number = 3,
  baseline: number = 56,
  alpha: number = 0.3
) {
  ctx.save();
  ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(Math.floor(cx), Math.floor(baseline + 1), rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
