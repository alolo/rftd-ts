import * as Phaser from "phaser";
import {
  CtxGraphics,
  type FxAtlasPacker,
  acquireFxImage,
  releaseFxImage,
} from "./fxAtlas";

/**
 * Визуальные стили основной (обычной) атаки башен.
 * Снаряды и эффекты попадания запекаются однократно в общий атлас fx_atlas
 * и рендерятся пулом Image-спрайтов вместо создания Graphics на каждый выстрел.
 */

export interface BasicAttackParams {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  level: number;
  variant: number;
  name: string;
  damageType: number;
  levelColor: number;
  /** Индекс цели при мультиатаке — чтобы снаряды разлетались веером. */
  index?: number;
  total?: number;
  /** Вызывается в момент визуального попадания снаряда. */
  onImpact?: () => void;
}

type ProjectileKind =
  | "arrow"
  | "bolt"
  | "orb"
  | "leaf"
  | "feather"
  | "coin"
  | "bomb"
  | "boulder"
  | "hammer"
  | "ice"
  | "blade"
  | "dagger"
  | "slash"
  | "claw"
  | "star"
  | "note"
  | "snowball"
  | "egg"
  | "shell"
  | "rune"
  | "tongue"
  | "beam"
  | "airstrike";

type ImpactKind =
  | "spark"
  | "splash"
  | "burst"
  | "explosion"
  | "frost"
  | "poison"
  | "shadow"
  | "lightning"
  | "light"
  | "slash"
  | "quake"
  | "nature"
  | "blood"
  | "void"
  | "wave"
  | "star";

interface AttackSpec {
  kind: ProjectileKind;
  impact: ImpactKind;
  color: number;
  accent: number;
  duration?: number;
  arc?: number;
  spin?: number;
  scale?: number;
  trail?: number;
  jagged?: boolean;
}

const SPECS: Record<string, AttackSpec> = {
  // 1 ферма
  "Стрелковая башня": { kind: "arrow", impact: "spark", color: 0xf0dcae, accent: 0xfff6d6, duration: 120 },
  "Грут": { kind: "boulder", impact: "nature", color: 0x8f6b4a, accent: 0x6fe06a, duration: 230, arc: 22 },
  "Пони": { kind: "star", impact: "star", color: 0xff8fd8, accent: 0xfff07a, duration: 160, trail: 2 },
  "Мурлок": { kind: "orb", impact: "splash", color: 0x4fd6ff, accent: 0xc8f6ff, duration: 180, trail: 2 },
  "Гоблин": { kind: "dagger", impact: "spark", color: 0x9be36b, accent: 0x2e6b34, duration: 115, spin: 1.5 },
  "Призрак": { kind: "orb", impact: "light", color: 0xb9a8ff, accent: 0xffffff, duration: 175, trail: 3, scale: 0.95 },
  "Лягушка": { kind: "tongue", impact: "splash", color: 0x5fe06a, accent: 0xb8ff7a, duration: 90 },
  // 2
  "Курица": { kind: "egg", impact: "spark", color: 0xfff4d6, accent: 0xffc84a, duration: 95, arc: 16 },
  "Черепаха": { kind: "shell", impact: "burst", color: 0x6fbf73, accent: 0x2f6b4a, duration: 200, arc: 12, spin: 2 },
  "Дриада": { kind: "leaf", impact: "nature", color: 0x7ee06a, accent: 0x2fa65a, duration: 150, trail: 2 },
  "Сирена": { kind: "note", impact: "wave", color: 0x7ee8ff, accent: 0xff8fd8, duration: 210, trail: 2 },
  "Защитная башня": { kind: "rune", impact: "light", color: 0xffe27a, accent: 0xffffff, duration: 145, trail: 1 },
  "Наездник": { kind: "blade", impact: "spark", color: 0xd9c7a0, accent: 0xff6a5a, duration: 120 },
  "Сапёр": { kind: "bomb", impact: "explosion", color: 0x33363f, accent: 0xff8a3a, duration: 320, arc: 50 },
  // 3
  "Овечка": { kind: "orb", impact: "burst", color: 0xfff6e6, accent: 0xffc2e0, duration: 175, arc: 26, trail: 2 },
  "Индюк": { kind: "feather", impact: "burst", color: 0xffb85a, accent: 0xff6b4a, duration: 145, trail: 2 },
  "Снеговик": { kind: "snowball", impact: "frost", color: 0xf2fbff, accent: 0x7fe7ff, duration: 175, arc: 20 },
  "Осадная башня": { kind: "boulder", impact: "explosion", color: 0x6b6f7a, accent: 0xffb04a, duration: 270, arc: 30 },
  "Охотница": { kind: "slash", impact: "slash", color: 0xffd86a, accent: 0xffffff, duration: 120, spin: 2, trail: 2 },
  "Дирижабль, ага": { kind: "airstrike", impact: "explosion", color: 0x4a4f5c, accent: 0xffb04a },
  "Краб": { kind: "claw", impact: "slash", color: 0xff6a5a, accent: 0xffd0a0, duration: 105 },
  // 4
  "Гигант": { kind: "boulder", impact: "quake", color: 0x8a7a68, accent: 0xffd06a, duration: 260, arc: 22, scale: 1.3 },
  "Обелиск": { kind: "beam", impact: "light", color: 0xffd86a, accent: 0x9ad8ff },
  "Пулемёт": { kind: "bolt", impact: "spark", color: 0xfff0a0, accent: 0xffa640, duration: 50 },
  "Лёд": { kind: "ice", impact: "frost", color: 0xaef4ff, accent: 0xffffff, duration: 155, trail: 2 },
  "Корова": { kind: "orb", impact: "wave", color: 0xfff8ec, accent: 0x9adfff, duration: 195, trail: 2, scale: 1.05 },
  "Катапульта": { kind: "boulder", impact: "explosion", color: 0x7a5a44, accent: 0xff8a2a, duration: 380, arc: 72, scale: 1.15 },
  "Сова": { kind: "feather", impact: "wave", color: 0xd8b98a, accent: 0xfff0a0, duration: 150, trail: 2 },
  // 5
  "Призрачная сова": { kind: "orb", impact: "burst", color: 0xbfeaff, accent: 0xffffff, duration: 155, trail: 3, scale: 1.1 },
  "Молот": { kind: "hammer", impact: "quake", color: 0xb08a5a, accent: 0xffe27a, duration: 250, arc: 18, spin: 2, scale: 1.25 },
  "Свинка": { kind: "orb", impact: "wave", color: 0xffa8c8, accent: 0xfff0a0, duration: 230, arc: 14, trail: 2, scale: 1.2 },
  "Летающий змей": { kind: "orb", impact: "explosion", color: 0xff5a2a, accent: 0xffd05a, duration: 230, trail: 4, scale: 1.2 },
  "Минный завод": { kind: "bomb", impact: "explosion", color: 0x3a3f4a, accent: 0xffd05a, duration: 370, arc: 58, scale: 1.15 },
  "Замок": { kind: "rune", impact: "light", color: 0xffd27a, accent: 0xc8e8ff, duration: 155, trail: 2, scale: 1.1 },
  "Скорпион": { kind: "dagger", impact: "poison", color: 0x8be05a, accent: 0x2a7a3a, duration: 120, trail: 2 },
  // 6
  "Камень душ": { kind: "orb", impact: "burst", color: 0x7fe8ff, accent: 0xffffff, duration: 145, trail: 3, scale: 1.15 },
  "Врата ада": { kind: "orb", impact: "explosion", color: 0xff5a1a, accent: 0xffe06a, duration: 210, trail: 4, scale: 1.3 },
  "Врата боли": { kind: "beam", impact: "shadow", color: 0xff3040, accent: 0x8a0018, jagged: true },
  "Глыба льда": { kind: "ice", impact: "frost", color: 0xa8f0ff, accent: 0xffffff, duration: 185, trail: 3, scale: 1.25 },
  "Цитадель тьмы": { kind: "orb", impact: "shadow", color: 0x7a3aa8, accent: 0x2a0a40, duration: 195, trail: 3, scale: 1.1 },
  "Сгусток магии": { kind: "orb", impact: "burst", color: 0xc86cff, accent: 0xffffff, duration: 175, trail: 3, scale: 1.15 },
  "Магическая статуя": { kind: "beam", impact: "light", color: 0xfff0a0, accent: 0x9ad8ff },
  "Шаровая молния": { kind: "orb", impact: "lightning", color: 0x8fe8ff, accent: 0xffffff, duration: 165, trail: 3, scale: 1.15 },
  "Высший демон": { kind: "claw", impact: "blood", color: 0xff4a4a, accent: 0xffb04a, duration: 115, scale: 1.2 },
  "Король вампиров": { kind: "orb", impact: "blood", color: 0xd61f3a, accent: 0xff8a9a, duration: 175, trail: 3, scale: 1.1 },
  "Дух леса": { kind: "leaf", impact: "nature", color: 0x6be87a, accent: 0xfff07a, duration: 165, trail: 3, scale: 1.2 },
  "Монетка": { kind: "coin", impact: "light", color: 0xffd84a, accent: 0xfff4b0, duration: 165, spin: 3, trail: 2, scale: 1.1 },
  "Король Душ": { kind: "orb", impact: "shadow", color: 0xa05aff, accent: 0x7fffb0, duration: 185, trail: 4, scale: 1.2 },
  "Ифрит": { kind: "orb", impact: "explosion", color: 0xff7a1a, accent: 0xffe06a, duration: 205, trail: 4, scale: 1.25 },
  "Король гномов": { kind: "hammer", impact: "quake", color: 0xffd86a, accent: 0xffffff, duration: 190, arc: 12, spin: 2, scale: 1.15 },
  "Рыцарь-Герой": { kind: "slash", impact: "slash", color: 0xfff0a0, accent: 0x7fd8ff, duration: 125, trail: 3, scale: 1.15 },
  "Черная Дыра": { kind: "orb", impact: "void", color: 0x6a2a9a, accent: 0x1a0028, duration: 240, trail: 3, scale: 1.25 },
  "Мировое древо": { kind: "leaf", impact: "nature", color: 0x5fd66a, accent: 0xffd86a, duration: 155, trail: 3, scale: 1.25 },
  "Призрачный маг": { kind: "orb", impact: "burst", color: 0xb8f0ff, accent: 0xe0b8ff, duration: 155, trail: 3, scale: 1.1 },
  "Алтарь смерти": { kind: "beam", impact: "shadow", color: 0xff2a2a, accent: 0x3a0010, jagged: true },
  "Статуя бога Яда": { kind: "orb", impact: "poison", color: 0x7be83a, accent: 0xd8ff6a, duration: 195, arc: 22, trail: 3, scale: 1.25 },
};

const DAMAGE_FALLBACK: Array<[number, number]> = [
  [0xffffff, 0xe0e0e0],
  [0xffd95a, 0xffffff],
  [0x7fe7ff, 0xffffff],
  [0xffa64d, 0xffe0a0],
  [0xc58cff, 0xffffff],
  [0x8bd66a, 0xfff4a0],
  [0xfff0a0, 0xffffff],
  [0xc06cff, 0xe0a8ff],
];

const EVENT_DEPTH = 15;
const PROJECTILE_DEPTH = 16;
const IMPACT_DEPTH = 17;

function getSpec(name: string, damageType: number): AttackSpec {
  const found = SPECS[name];
  if (found) return found;
  const [color, accent] = DAMAGE_FALLBACK[damageType] || DAMAGE_FALLBACK[1];
  return { kind: "orb", impact: "spark", color, accent, duration: 160, trail: 1 };
}

function projKey(spec: AttackSpec): string {
  return `proj_${spec.kind}_${spec.color.toString(16)}_${spec.accent.toString(16)}_${Math.round((spec.scale ?? 1) * 100)}`;
}

function impKey(spec: AttackSpec): string {
  return `imp_${spec.impact}_${spec.color.toString(16)}_${spec.accent.toString(16)}`;
}

function fillPolygon(
  g: CtxGraphics,
  pts: Array<[number, number]>,
  color: number,
  alpha = 1,
): void {
  g.fillStyle(color, alpha);
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fillPath();
}

function strokePolygon(
  g: CtxGraphics,
  pts: Array<[number, number]>,
  color: number,
  width: number,
  alpha = 1,
): void {
  g.lineStyle(width, color, alpha);
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.strokePath();
}

function starPoints(outer: number, inner: number, points = 5): Array<[number, number]> {
  const res: Array<[number, number]> = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    res.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return res;
}

function drawProjectileShape(g: CtxGraphics, spec: AttackSpec): void {
  const s = spec.scale ?? 1;
  const c = spec.color;
  const a = spec.accent;

  switch (spec.kind) {
    case "arrow": {
      g.lineStyle(2.4 * s, c, 1);
      g.lineBetween(-13 * s, 0, 8 * s, 0);
      fillPolygon(g, [[11 * s, 0], [3 * s, -4 * s], [5 * s, 0], [3 * s, 4 * s]], a);
      g.lineStyle(1.8 * s, a, 0.95);
      g.lineBetween(-13 * s, 0, -9 * s, -3 * s);
      g.lineBetween(-13 * s, 0, -9 * s, 3 * s);
      g.lineBetween(-10 * s, 0, -7 * s, -2.4 * s);
      break;
    }
    case "bolt": {
      g.lineStyle(7 * s, a, 0.22);
      g.lineBetween(-18 * s, 0, 10 * s, 0);
      g.lineStyle(3 * s, c, 1);
      g.lineBetween(-15 * s, 0, 10 * s, 0);
      g.fillStyle(0xffffff, 0.95);
      g.fillCircle(10 * s, 0, 2.2 * s);
      break;
    }
    case "orb": {
      g.fillStyle(c, 0.26);
      g.fillCircle(0, 0, 10 * s);
      g.fillStyle(c, 1);
      g.fillCircle(0, 0, 5.6 * s);
      g.fillStyle(a, 0.95);
      g.fillCircle(1.3 * s, -1.3 * s, 2.5 * s);
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(1.8 * s, -1.8 * s, 1.1 * s);
      break;
    }
    case "leaf": {
      g.fillStyle(c, 0.22);
      g.fillEllipse(0, 0, 22 * s, 12 * s);
      g.fillStyle(c, 1);
      g.fillEllipse(0, 0, 17 * s, 8 * s);
      g.lineStyle(1.4 * s, a, 0.95);
      g.lineBetween(-8 * s, 0, 8 * s, 0);
      g.lineBetween(-3 * s, 0, 1 * s, -3 * s);
      g.lineBetween(1 * s, 0, 5 * s, 3 * s);
      g.lineStyle(1.6 * s, 0x1e5c48, 0.7);
      g.strokeEllipse(0, 0, 17 * s, 8 * s);
      break;
    }
    case "feather": {
      g.fillStyle(c, 0.22);
      g.fillEllipse(0, 0, 24 * s, 10 * s);
      g.fillStyle(c, 1);
      g.fillEllipse(-1 * s, 0, 17 * s, 5.5 * s);
      g.fillStyle(a, 0.95);
      g.fillTriangle(7 * s, 0, -2 * s, -4 * s, -2 * s, 4 * s);
      g.lineStyle(1.2 * s, a, 0.9);
      g.lineBetween(-9 * s, 0, 6 * s, 0);
      for (let k = -2; k <= 2; k++) {
        g.lineBetween(k * 3 * s, 0, k * 3 * s - 2 * s, (k % 2 === 0 ? -1 : 1) * 3 * s);
      }
      break;
    }
    case "coin": {
      g.fillStyle(c, 0.25);
      g.fillEllipse(0, 0, 20 * s, 20 * s);
      g.fillStyle(c, 1);
      g.fillEllipse(0, 0, 12 * s, 12 * s);
      g.lineStyle(1.6 * s, a, 0.95);
      g.strokeEllipse(0, 0, 8 * s, 8 * s);
      g.fillStyle(0xffffff, 0.85);
      g.fillEllipse(-1.5 * s, -1.5 * s, 3 * s, 2.4 * s);
      break;
    }
    case "bomb": {
      g.fillStyle(c, 0.28);
      g.fillCircle(0, 0, 9 * s);
      g.fillStyle(c, 1);
      g.fillCircle(0, 0, 6 * s);
      g.lineStyle(1.4 * s, 0x11131a, 0.8);
      g.strokeCircle(0, 0, 6 * s);
      g.fillStyle(a, 0.85);
      g.fillCircle(-2 * s, -2 * s, 1.8 * s);
      g.lineStyle(1.6 * s, 0x8a5a2a, 1);
      g.lineBetween(4 * s, -4 * s, 7 * s, -7 * s);
      g.fillStyle(a, 1);
      g.fillCircle(7.5 * s, -7.5 * s, 2.2 * s);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(7.5 * s, -7.5 * s, 1 * s);
      break;
    }
    case "boulder": {
      g.fillStyle(c, 0.25);
      g.fillCircle(0, 0, 9.5 * s);
      g.fillStyle(c, 1);
      g.fillCircle(0, 0, 6.4 * s);
      g.lineStyle(1.5 * s, 0x2c221a, 0.65);
      g.strokeCircle(0, 0, 6.4 * s);
      g.fillStyle(a, 0.75);
      g.fillTriangle(-2 * s, -1 * s, 2.5 * s, -4 * s, 4 * s, 0);
      g.lineStyle(1.2 * s, 0x2c221a, 0.55);
      g.lineBetween(-3 * s, 1.5 * s, 1 * s, 3.4 * s);
      g.lineBetween(0, -2 * s, 2 * s, 1 * s);
      break;
    }
    case "hammer": {
      g.lineStyle(3 * s, 0x8a5a3a, 1);
      g.lineBetween(-12 * s, 0, 5 * s, 0);
      g.lineStyle(1.4 * s, 0xffe6b0, 0.7);
      g.lineBetween(-10 * s, -0.8 * s, 4 * s, -0.8 * s);
      g.fillStyle(c, 1);
      g.fillRoundedRect(3 * s, -7.5 * s, 9 * s, 15 * s, 2 * s);
      g.lineStyle(1.6 * s, a, 0.9);
      g.strokeRoundedRect(3 * s, -7.5 * s, 9 * s, 15 * s, 2 * s);
      g.fillStyle(a, 0.9);
      g.fillRect(4.5 * s, -6 * s, 2 * s, 12 * s);
      break;
    }
    case "ice": {
      g.fillStyle(a, 0.22);
      g.fillCircle(0, 0, 9 * s);
      const pts: Array<[number, number]> = [
        [10 * s, 0],
        [2 * s, -5.5 * s],
        [-7 * s, 0],
        [2 * s, 5.5 * s],
      ];
      fillPolygon(g, pts, c);
      strokePolygon(g, pts, 0x2a7a9a, 1.4 * s, 0.7);
      g.lineStyle(1.3 * s, 0xffffff, 0.9);
      g.lineBetween(9 * s, 0, 2 * s, 0);
      g.lineBetween(2 * s, 0, -5 * s, 0);
      g.lineBetween(2 * s, 0, 2 * s, -4 * s);
      g.lineBetween(2 * s, 0, 2 * s, 4 * s);
      break;
    }
    case "blade": {
      g.lineStyle(2.4 * s, c, 1);
      g.lineBetween(-12 * s, 0, 5 * s, 0);
      fillPolygon(g, [[13 * s, 0], [4 * s, -3.6 * s], [5 * s, 0], [4 * s, 3.6 * s]], a);
      strokePolygon(g, [[13 * s, 0], [4 * s, -3.6 * s], [4 * s, 3.6 * s]], 0x2c221a, 1.1 * s, 0.65);
      g.lineStyle(2 * s, a, 0.95);
      g.lineBetween(2 * s, -4 * s, 2 * s, 4 * s);
      break;
    }
    case "dagger": {
      g.lineStyle(2.2 * s, c, 1);
      g.lineBetween(-9 * s, 0, 4 * s, 0);
      fillPolygon(g, [[11 * s, 0], [3 * s, -3.4 * s], [4 * s, 0], [3 * s, 3.4 * s]], c);
      g.lineStyle(1.2 * s, a, 0.95);
      g.lineBetween(3 * s, -4 * s, 3 * s, 4 * s);
      g.fillStyle(a, 1);
      g.fillCircle(-9 * s, 0, 1.8 * s);
      break;
    }
    case "slash": {
      g.lineStyle(5 * s, c, 0.3);
      g.beginPath().arc(0, 0, 10 * s, -1.05, 1.05, false).strokePath();
      g.lineStyle(2.6 * s, c, 1);
      g.beginPath().arc(0, 0, 10 * s, -1.0, 1.0, false).strokePath();
      g.lineStyle(1.2 * s, a, 0.95);
      g.beginPath().arc(0, 0, 10 * s, -0.6, 0.6, false).strokePath();
      break;
    }
    case "claw": {
      for (let k = -1; k <= 1; k++) {
        g.lineStyle((2.8 - Math.abs(k) * 0.5) * s, k === 0 ? a : c, 0.95);
        g.beginPath();
        g.arc(k * 4.5 * s, 0, 11 * s, -0.85 + k * 0.12, 0.85 + k * 0.12, false);
        g.strokePath();
      }
      break;
    }
    case "star": {
      g.fillStyle(c, 0.25);
      g.fillCircle(0, 0, 9 * s);
      const pts = starPoints(8.5 * s, 3.6 * s);
      fillPolygon(g, pts, c);
      strokePolygon(g, pts, a, 1.3 * s, 0.9);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(-1 * s, -1 * s, 1.7 * s);
      break;
    }
    case "note": {
      g.lineStyle(2 * s, c, 1);
      g.lineBetween(4 * s, -8 * s, 4 * s, 4 * s);
      g.lineBetween(4 * s, -8 * s, 8 * s, -7 * s);
      g.lineBetween(8 * s, -7 * s, 8 * s, -2 * s);
      g.fillStyle(c, 0.28);
      g.fillCircle(0, 0, 10 * s);
      g.fillStyle(c, 1);
      g.fillEllipse(0.5 * s, 5 * s, 7.5 * s, 5.2 * s);
      g.lineStyle(1.2 * s, a, 0.95);
      g.strokeEllipse(0.5 * s, 5 * s, 7.5 * s, 5.2 * s);
      g.fillStyle(a, 0.9);
      g.fillCircle(7 * s, -8 * s, 1.5 * s);
      break;
    }
    case "snowball": {
      g.fillStyle(a, 0.25);
      g.fillCircle(0, 0, 9 * s);
      g.fillStyle(c, 1);
      g.fillCircle(0, 0, 6 * s);
      g.lineStyle(1.4 * s, a, 0.9);
      g.strokeCircle(0, 0, 6 * s);
      g.fillStyle(0xffffff, 0.95);
      g.fillCircle(-2 * s, -2 * s, 2.2 * s);
      g.lineStyle(1.2 * s, a, 0.9);
      g.lineBetween(7 * s, -6 * s, 10 * s, -6 * s);
      g.lineBetween(8.5 * s, -7.5 * s, 8.5 * s, -4.5 * s);
      break;
    }
    case "egg": {
      g.fillStyle(a, 0.22);
      g.fillEllipse(0, 0, 17 * s, 13 * s);
      g.fillStyle(c, 1);
      g.fillEllipse(0, 0, 12 * s, 9 * s);
      g.lineStyle(1.3 * s, 0x8a5a2a, 0.55);
      g.strokeEllipse(0, 0, 12 * s, 9 * s);
      g.fillStyle(0xffffff, 0.85);
      g.fillEllipse(-2 * s, -1.8 * s, 3.2 * s, 2 * s);
      break;
    }
    case "shell": {
      g.fillStyle(c, 0.25);
      g.fillCircle(0, 0, 9.5 * s);
      g.fillStyle(c, 1);
      g.fillCircle(0, 0, 6.6 * s);
      g.lineStyle(1.5 * s, a, 0.95);
      g.strokeCircle(0, 0, 6.6 * s);
      g.strokeCircle(0, 0, 3.4 * s);
      g.lineBetween(-6 * s, 0, 6 * s, 0);
      g.lineBetween(0, -6 * s, 0, 6 * s);
      g.fillStyle(a, 0.85);
      g.fillCircle(-1.5 * s, -1.5 * s, 1.6 * s);
      break;
    }
    case "rune": {
      g.fillStyle(c, 0.25);
      g.fillCircle(0, 0, 9 * s);
      const pts: Array<[number, number]> = [
        [9 * s, 0],
        [0, -6.5 * s],
        [-9 * s, 0],
        [0, 6.5 * s],
      ];
      fillPolygon(g, pts, c);
      strokePolygon(g, pts, a, 1.5 * s, 0.95);
      g.lineStyle(1.4 * s, a, 0.95);
      g.lineBetween(-3 * s, 0, 3 * s, 0);
      g.lineBetween(0, -3.5 * s, 0, 3.5 * s);
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(0, 0, 1.4 * s);
      break;
    }
    default:
      g.fillStyle(c, 1);
      g.fillCircle(0, 0, 6 * s);
  }
}

function drawImpactShape(g: CtxGraphics, spec: AttackSpec): void {
  const c = spec.color;
  const a = spec.accent;

  switch (spec.impact) {
    case "spark": {
      g.lineStyle(2, a, 0.95);
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        g.lineBetween(Math.cos(ang) * 3, Math.sin(ang) * 3, Math.cos(ang) * 11, Math.sin(ang) * 11);
      }
      g.fillStyle(c, 0.9).fillCircle(0, 0, 3);
      break;
    }
    case "burst": {
      g.fillStyle(c, 0.55).fillCircle(0, 0, 9);
      g.lineStyle(2.4, a, 0.9).strokeCircle(0, 0, 9);
      g.lineStyle(1.8, c, 0.9);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        g.lineBetween(Math.cos(ang) * 9, Math.sin(ang) * 9, Math.cos(ang) * 16, Math.sin(ang) * 16);
      }
      break;
    }
    case "explosion": {
      g.fillStyle(0xffd05a, 0.7).fillCircle(0, 0, 11);
      g.fillStyle(0xff7a1a, 0.65).fillCircle(0, 0, 7);
      break;
    }
    case "frost": {
      g.lineStyle(2, a, 0.95);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI;
        g.lineBetween(Math.cos(ang) * 12, Math.sin(ang) * 12, -Math.cos(ang) * 12, -Math.sin(ang) * 12);
        g.lineBetween(Math.cos(ang) * 8, Math.sin(ang) * 8, Math.cos(ang) * 8 + 4, Math.sin(ang) * 8 + 3);
        g.lineBetween(-Math.cos(ang) * 8, -Math.sin(ang) * 8, -Math.cos(ang) * 8 - 4, -Math.sin(ang) * 8 - 3);
      }
      g.fillStyle(c, 0.8).fillCircle(0, 0, 4);
      break;
    }
    case "poison": {
      g.fillStyle(c, 0.55).fillCircle(0, 0, 6);
      for (let i = 0; i < 3; i++) {
        g.fillStyle(i % 2 === 0 ? c : a, 0.85);
        g.fillCircle(-5 + i * 5, 3 + (i % 2) * 2, 2.2 + i * 0.5);
      }
      break;
    }
    case "shadow": {
      g.fillStyle(0x12001e, 0.45).fillCircle(0, 0, 8);
      g.lineStyle(2.4, c, 0.9).strokeCircle(0, 0, 9);
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + 0.6;
        g.fillStyle(a, 0.85).fillCircle(Math.cos(ang) * 11, Math.sin(ang) * 11, 2.6);
      }
      break;
    }
    case "lightning": {
      for (let b = 0; b < 3; b++) {
        const ang = (b / 3) * Math.PI * 2;
        const len = 15 + b * 4;
        g.lineStyle(2.2, b === 0 ? 0xffffff : a, 0.95);
        g.beginPath();
        g.moveTo(0, 0);
        for (let k = 1; k <= 3; k++) {
          g.lineTo(
            (Math.cos(ang) * len * k) / 3 + (k % 2 === 0 ? 4 : -4),
            (Math.sin(ang) * len * k) / 3 + (k === 2 ? -3 : 2),
          );
        }
        g.strokePath();
      }
      g.fillStyle(0xffffff, 0.85).fillCircle(0, 0, 4);
      break;
    }
    case "light": {
      g.fillStyle(c, 0.75).fillCircle(0, 0, 5);
      g.lineStyle(2, a, 0.95);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        g.lineBetween(Math.cos(ang) * 8, Math.sin(ang) * 8, Math.cos(ang) * 16, Math.sin(ang) * 16);
      }
      break;
    }
    case "slash": {
      g.lineStyle(3.2, a, 0.95).beginPath().arc(0, 0, 13, -1.0, 1.0, false).strokePath();
      g.lineStyle(1.8, c, 0.95).beginPath().arc(0, 0, 9, -0.8, 0.8, false).strokePath();
      break;
    }
    case "quake": {
      g.lineStyle(2.4, c, 0.9);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        g.lineBetween(Math.cos(ang) * 4, Math.sin(ang) * 4, Math.cos(ang) * 20, Math.sin(ang) * 20);
        g.lineBetween(Math.cos(ang) * 10, Math.sin(ang) * 10, Math.cos(ang + 0.3) * 16, Math.sin(ang + 0.3) * 16);
      }
      g.fillStyle(a, 0.55).fillCircle(0, 0, 6);
      break;
    }
    case "nature": {
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + 0.8;
        g.fillStyle(i % 2 === 0 ? c : a, 0.9);
        g.fillEllipse(Math.cos(ang) * 10, Math.sin(ang) * 10, 8, 4.5);
      }
      break;
    }
    case "blood": {
      g.fillStyle(c, 0.85).fillCircle(0, 0, 6);
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + 0.5;
        g.fillStyle(a, 0.9).fillCircle(Math.cos(ang) * 10, Math.sin(ang) * 10, 2.2);
      }
      break;
    }
    case "void": {
      g.fillStyle(0x0e0018, 0.55).fillCircle(0, 0, 9);
      g.lineStyle(2.4, c, 0.9).strokeCircle(0, 0, 11);
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        g.fillStyle(a, 0.85).fillCircle(Math.cos(ang) * 13, Math.sin(ang) * 13, 1.8);
      }
      break;
    }
    case "star": {
      const pts = starPoints(12, 5);
      fillPolygon(g, pts, c, 0.9);
      strokePolygon(g, pts, a, 1.8, 0.95);
      break;
    }
    default:
      break;
  }
}

export function bakeTowerAttacksToAtlas(packer: FxAtlasPacker): void {
  const allSpecs: AttackSpec[] = [...Object.values(SPECS)];
  for (const [color, accent] of DAMAGE_FALLBACK) {
    allSpecs.push({ kind: "orb", impact: "spark", color, accent, duration: 160, trail: 1 });
  }
  // Авиаудар дирижабля использует бомбу
  const airstrikeSpec = SPECS["Дирижабль, ага"];
  if (airstrikeSpec) {
    allSpecs.push({ ...airstrikeSpec, kind: "bomb" });
  }

  for (const spec of allSpecs) {
    if (spec.kind !== "beam" && spec.kind !== "tongue" && spec.kind !== "airstrike") {
      const pk = projKey(spec);
      packer.alloc(pk, 46, 46, (ctx, x, y) => {
        drawProjectileShape(new CtxGraphics(ctx, x + 23, y + 23), spec);
      });
    }
    if (spec.impact !== "splash" && spec.impact !== "wave") {
      const ik = impKey(spec);
      packer.alloc(ik, 46, 46, (ctx, x, y) => {
        drawImpactShape(new CtxGraphics(ctx, x + 23, y + 23), spec);
      });
    }
  }
}

function addRing(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  startRadius: number,
  endRadius: number,
  duration: number,
  delay = 0,
  _width = 3,
): void {
  const ring = acquireFxImage(scene, "fx_ring", x, y, IMPACT_DEPTH);
  const s0 = startRadius / 28;
  const s1 = endRadius / 28;
  ring.setTint(color).setAlpha(0.95).setScale(s0);
  scene.tweens.add({
    targets: ring,
    scale: s1,
    alpha: 0,
    duration,
    delay,
    ease: "Cubic.easeOut",
    onComplete: () => releaseFxImage(scene, ring),
  });
}

function spawnImpact(scene: Phaser.Scene, x: number, y: number, spec: AttackSpec): void {
  const c = spec.color;
  const a = spec.accent;

  if (spec.impact === "splash") {
    addRing(scene, x, y, c, 4, 18, 280);
    addRing(scene, x, y, a, 2, 10, 220, 30, 2);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      const d = acquireFxImage(scene, "fx_circle", x + Math.cos(ang) * 5, y + Math.sin(ang) * 5, IMPACT_DEPTH);
      d.setTint(c).setAlpha(0.95).setScale(2.2 / 30);
      scene.tweens.add({
        targets: d,
        x: x + Math.cos(ang) * 16,
        y: y + Math.sin(ang) * 12,
        alpha: 0,
        duration: 280,
        ease: "Quad.easeOut",
        onComplete: () => releaseFxImage(scene, d),
      });
    }
    return;
  }

  if (spec.impact === "wave") {
    addRing(scene, x, y, c, 4, 20, 300, 0, 2.6);
    addRing(scene, x, y, a, 3, 14, 280, 70, 2);
    addRing(scene, x, y, c, 2, 9, 240, 140, 1.8);
    return;
  }

  const img = acquireFxImage(scene, impKey(spec), x, y, IMPACT_DEPTH);

  switch (spec.impact) {
    case "spark":
      scene.tweens.add({ targets: img, scale: 1.7, alpha: 0, duration: 160, ease: "Quad.easeOut", onComplete: () => releaseFxImage(scene, img) });
      break;
    case "burst":
      scene.tweens.add({ targets: img, scale: 1.6, alpha: 0, duration: 240, ease: "Cubic.easeOut", onComplete: () => releaseFxImage(scene, img) });
      break;
    case "explosion":
      scene.tweens.add({ targets: img, scale: 2, alpha: 0, duration: 320, ease: "Cubic.easeOut", onComplete: () => releaseFxImage(scene, img) });
      addRing(scene, x, y, c, 6, 28, 340, 0, 3.5);
      addRing(scene, x, y, a, 3, 18, 260, 50, 2);
      break;
    case "frost":
      scene.tweens.add({ targets: img, scale: 1.5, angle: 30, alpha: 0, duration: 300, ease: "Quad.easeOut", onComplete: () => releaseFxImage(scene, img) });
      addRing(scene, x, y, c, 3, 16, 280, 0, 2);
      break;
    case "poison":
      scene.tweens.add({ targets: img, y: y - 8, scale: 1.35, alpha: 0, duration: 340, ease: "Quad.easeOut", onComplete: () => releaseFxImage(scene, img) });
      addRing(scene, x, y, c, 4, 15, 300, 0, 2);
      break;
    case "shadow":
      scene.tweens.add({ targets: img, scale: 1.75, angle: 45, alpha: 0, duration: 300, ease: "Cubic.easeOut", onComplete: () => releaseFxImage(scene, img) });
      break;
    case "lightning":
      scene.tweens.add({ targets: img, scale: 1.45, alpha: 0, duration: 190, onComplete: () => releaseFxImage(scene, img) });
      break;
    case "light":
      scene.tweens.add({ targets: img, scale: 1.7, alpha: 0, duration: 260, ease: "Cubic.easeOut", onComplete: () => releaseFxImage(scene, img) });
      addRing(scene, x, y, c, 4, 22, 300, 0, 2.6);
      break;
    case "slash":
      scene.tweens.add({ targets: img, scale: 1.55, angle: 25, alpha: 0, duration: 190, ease: "Quad.easeOut", onComplete: () => releaseFxImage(scene, img) });
      break;
    case "quake":
      scene.tweens.add({ targets: img, scale: 1.4, alpha: 0, duration: 320, ease: "Cubic.easeOut", onComplete: () => releaseFxImage(scene, img) });
      addRing(scene, x, y, a, 5, 24, 340, 0, 2.4);
      break;
    case "nature":
      addRing(scene, x, y, c, 4, 20, 300, 0, 2.2);
      scene.tweens.add({ targets: img, scale: 1.7, alpha: 0, duration: 300, onComplete: () => releaseFxImage(scene, img) });
      break;
    case "blood":
      scene.tweens.add({ targets: img, scale: 1.55, alpha: 0, duration: 280, onComplete: () => releaseFxImage(scene, img) });
      break;
    case "void":
      scene.tweens.add({ targets: img, scale: 1.7, angle: -60, alpha: 0, duration: 340, onComplete: () => releaseFxImage(scene, img) });
      break;
    case "star":
      scene.tweens.add({ targets: img, scale: 1.7, angle: 40, alpha: 0, duration: 250, ease: "Cubic.easeOut", onComplete: () => releaseFxImage(scene, img) });
      break;
    default:
      releaseFxImage(scene, img);
      break;
  }
}

function pointOnPath(
  ox: number,
  oy: number,
  tx: number,
  ty: number,
  arc: number,
  t: number,
): { x: number; y: number } {
  return {
    x: ox + (tx - ox) * t,
    y: oy + (ty - oy) * t - arc * 4 * t * (1 - t),
  };
}

function spawnBeam(
  scene: Phaser.Scene,
  ox: number,
  oy: number,
  tx: number,
  ty: number,
  spec: AttackSpec,
  onImpact?: () => void,
): void {
  const dx = tx - ox;
  const dy = ty - oy;
  const len = Math.max(1, Math.sqrt(dx * dx + dy * dy));

  if (spec.jagged) {
    const nx = -dy / len;
    const ny = dx / len;
    const steps = 4;
    const pts: Array<[number, number]> = [[ox, oy]];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const jitter = i === steps ? 0 : Phaser.Math.Between(-9, 9);
      pts.push([ox + dx * t + nx * jitter, oy + dy * t + ny * jitter]);
    }
    const segs: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const sdx = x2 - x1;
      const sdy = y2 - y1;
      const slen = Math.hypot(sdx, sdy);
      if (slen < 1) continue;
      const ang = Math.atan2(sdy, sdx);
      const seg = acquireFxImage(
        scene,
        "white_px",
        (x1 + x2) / 2,
        (y1 + y2) / 2,
        PROJECTILE_DEPTH,
      );
      seg.setTint(spec.color).setAlpha(0.9).setDisplaySize(slen, 4).setRotation(ang);
      segs.push(seg);
    }
    if (segs.length > 0) {
      scene.tweens.add({
        targets: segs,
        alpha: 0,
        duration: 180,
        ease: "Quad.easeOut",
        onComplete: () => {
          for (let i = 0; i < segs.length; i++) releaseFxImage(scene, segs[i]);
        },
      });
    }
  } else {
    const ang = Math.atan2(dy, dx);
    const mx = (ox + tx) / 2;
    const my = (oy + ty) / 2;

    const outer = acquireFxImage(scene, "white_px", mx, my, PROJECTILE_DEPTH);
    outer.setTint(spec.color).setAlpha(0.25).setDisplaySize(len, 10).setRotation(ang);
    const inner = acquireFxImage(scene, "white_px", mx, my, PROJECTILE_DEPTH);
    inner.setTint(spec.accent).setAlpha(0.95).setDisplaySize(len, 3).setRotation(ang);

    scene.tweens.add({
      targets: [outer, inner],
      alpha: 0,
      duration: 180,
      ease: "Quad.easeOut",
      onComplete: () => {
        releaseFxImage(scene, outer);
        releaseFxImage(scene, inner);
      },
    });
  }

  const muzzle = acquireFxImage(scene, "fx_soft_circle", ox, oy, PROJECTILE_DEPTH);
  muzzle.setTint(spec.color).setAlpha(0.9).setScale(0.42);
  scene.tweens.add({
    targets: muzzle,
    alpha: 0,
    duration: 180,
    onComplete: () => releaseFxImage(scene, muzzle),
  });

  spawnImpact(scene, tx, ty, spec);
  onImpact?.();
}

function spawnTongue(
  scene: Phaser.Scene,
  ox: number,
  oy: number,
  tx: number,
  ty: number,
  spec: AttackSpec,
  duration: number,
  onImpact?: () => void,
): void {
  const dx = tx - ox;
  const dy = ty - oy;
  const len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
  const ang = Math.atan2(dy, dx);

  const line = acquireFxImage(scene, "white_px", ox, oy, PROJECTILE_DEPTH);
  line.setOrigin(0, 0.5).setTint(spec.color).setDisplaySize(1, 3).setRotation(ang);
  const tip = acquireFxImage(scene, "fx_circle", ox, oy, PROJECTILE_DEPTH);
  tip.setTint(spec.accent).setScale(3.5 / 30);

  const state = { t: 0 };
  const updateTongue = () => {
    const t = state.t;
    line.setDisplaySize(Math.max(1, len * t), 3);
    tip.setPosition(ox + dx * t, oy + dy * t);
  };

  scene.tweens.add({
    targets: state,
    t: 1,
    duration,
    yoyo: true,
    hold: 30,
    ease: "Quad.easeOut",
    onUpdate: updateTongue,
    onComplete: () => {
      releaseFxImage(scene, line);
      releaseFxImage(scene, tip);
    },
  });
  spawnImpact(scene, tx, ty, spec);
  onImpact?.();
}

function spawnAirstrike(
  scene: Phaser.Scene,
  tx: number,
  ty: number,
  spec: AttackSpec,
  onImpact?: () => void,
): void {
  const marker = acquireFxImage(scene, "fx_ring", tx, ty, 4);
  marker.setTint(spec.accent).setAlpha(0.7).setScale(0.46, 0.22);
  scene.tweens.add({
    targets: marker,
    alpha: 0.25,
    duration: 300,
    yoyo: true,
    onComplete: () => releaseFxImage(scene, marker),
  });

  const bomb = acquireFxImage(
    scene,
    projKey({ ...spec, kind: "bomb" }),
    tx,
    ty - 170,
    PROJECTILE_DEPTH,
  );
  bomb.setScale(1.1);
  scene.tweens.add({
    targets: bomb,
    y: ty,
    scale: 0.9,
    duration: 300,
    ease: "Quad.easeIn",
    onComplete: () => {
      releaseFxImage(scene, bomb);
      spawnImpact(scene, tx, ty, spec);
      onImpact?.();
    },
  });
}

function spawnProjectile(
  scene: Phaser.Scene,
  params: BasicAttackParams,
  ox: number,
  oy: number,
  spec: AttackSpec,
): void {
  const tx = params.targetX;
  const ty = params.targetY;
  const dx = tx - ox;
  const dy = ty - oy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const duration = spec.duration ?? Math.min(240, Math.max(70, dist * 0.5));
  const baseArc = Math.min(spec.arc ?? 0, dist * 0.55);
  const arc = baseArc * (0.75 + ((params.index ?? 0) % 3) * 0.12);

  const img = acquireFxImage(scene, projKey(spec), ox, oy, PROJECTILE_DEPTH);

  const trailDots = spec.trail ?? 0;
  let trailImgs: Phaser.GameObjects.Image[] | null = null;
  if (trailDots > 0) {
    trailImgs = [];
    for (let i = 1; i <= trailDots; i++) {
      const fade = 1 - i / (trailDots + 1);
      const tImg = acquireFxImage(scene, "fx_soft_circle", ox, oy, EVENT_DEPTH);
      tImg
        .setTint(spec.accent)
        .setAlpha(0.38 * fade)
        .setScale(((5.5 - i * 0.8) * (spec.scale ?? 1)) / 24);
      trailImgs.push(tImg);
    }
  }

  const baseAngle = Math.atan2(dy, dx);
  const isCoin = spec.kind === "coin";
  const spin = spec.spin ?? 0;
  const state = { t: 0 };

  const onUpdate = () => {
    const t = state.t;
    const pos = pointOnPath(ox, oy, tx, ty, arc, t);
    img.setPosition(pos.x, pos.y);

    if (isCoin) {
      const squash = 0.45 + 0.55 * Math.abs(Math.cos(t * (spin || 1) * Math.PI * 2));
      img.setScale(1, squash).setRotation(baseAngle);
    } else if (spin !== 0) {
      const tanY = dy - arc * 4 * (1 - 2 * t);
      img.setRotation(Math.atan2(tanY, dx) + t * spin * Math.PI * 2);
    } else if (baseArc > 0.5) {
      const tanY = dy - arc * 4 * (1 - 2 * t);
      img.setRotation(Math.atan2(tanY, dx));
    } else {
      img.setRotation(baseAngle);
    }

    if (trailImgs) {
      for (let i = 0; i < trailImgs.length; i++) {
        const tt = t - (i + 1) * 0.055;
        if (tt < 0) {
          trailImgs[i].setVisible(false);
        } else {
          const p = pointOnPath(ox, oy, tx, ty, arc, tt);
          trailImgs[i].setVisible(true).setPosition(p.x, p.y);
        }
      }
    }
  };

  onUpdate();
  scene.tweens.add({
    targets: state,
    t: 1,
    duration,
    ease: "Linear",
    onUpdate,
    onComplete: () => {
      releaseFxImage(scene, img);
      if (trailImgs) {
        for (let i = 0; i < trailImgs.length; i++) {
          releaseFxImage(scene, trailImgs[i]);
        }
      }
      spawnImpact(scene, tx, ty, spec);
      params.onImpact?.();
    },
  });
}

/** Запускает визуал основной атаки конкретной башни по конкретной цели. */
export function spawnBasicAttack(scene: Phaser.Scene, params: BasicAttackParams): void {
  const spec = getSpec(params.name, params.damageType);

  const total = params.total ?? 1;
  const idx = params.index ?? 0;
  let ox = params.x;
  let oy = params.y;
  if (total > 1) {
    const ang = -Math.PI / 2 + ((idx + 0.5) / total - 0.5) * Math.PI * 0.9;
    ox += Math.cos(ang) * 10;
    oy += Math.sin(ang) * 8;
  }

  switch (spec.kind) {
    case "beam":
      spawnBeam(scene, ox, oy, params.targetX, params.targetY, spec, params.onImpact);
      break;
    case "tongue":
      spawnTongue(
        scene,
        ox,
        oy,
        params.targetX,
        params.targetY,
        spec,
        spec.duration ?? 90,
        params.onImpact,
      );
      break;
    case "airstrike":
      spawnAirstrike(scene, params.targetX, params.targetY, spec, params.onImpact);
      break;
    default:
      spawnProjectile(scene, params, ox, oy, spec);
      break;
  }
}
