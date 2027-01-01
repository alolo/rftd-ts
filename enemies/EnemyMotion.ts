export type GaitKind =
  | "hopper"
  | "stride"
  | "runner"
  | "stomp"
  | "hover"
  | "slither";

export interface MotionProfile {
  readonly gait: GaitKind;
  /** Условная масса: влияет на инерцию тела, крен на поворотах и отдачу от ударов. */
  readonly mass: number;
  /** Жёсткость пружины squash & stretch (рад/с²). */
  readonly stiffness: number;
  /** Демпфирование пружины: ниже — мягкое колебание брюха/слизи; выше — тяжёлый глухой удар. */
  readonly damping: number;
  /** Базовая частота цикла походки/прыжка на базовой скорости (Гц). */
  readonly stepFreqBase: number;
  /** Высота баллистического прыжка для hopper (px). */
  readonly jumpHeight: number;
  /** Амплитуда отрыва корпуса на каждом шаге (px). */
  readonly stepBounce: number;
  /** Импульс сжатия при ударе ноги/приземлении. */
  readonly squashAmp: number;
  /** Боковая раскачка / переваливание с ноги на ногу (рад). */
  readonly waddleAmp: number;
  /** Постоянный наклон вперёд пропорционально скорости (рад). */
  readonly forwardLean: number;
  /** Инерционный крен при резких поворотах пути. */
  readonly turnBankFactor: number;
  /** Базовая высота парения над тенью (px). */
  readonly hoverBaseZ: number;
  /** Амплитуда плавного парения (px). */
  readonly hoverAmp: number;
  /** Относительная ширина тени под мобом. */
  readonly shadowScaleX: number;
}

const SLITHER_LIGHT: MotionProfile = {
  gait: "slither",
  mass: 0.75,
  stiffness: 125,
  damping: 10.5,
  stepFreqBase: 1.55,
  jumpHeight: 0,
  stepBounce: 0.6,
  squashAmp: 0.14,
  waddleAmp: 0.04,
  forwardLean: 0.05,
  turnBankFactor: 0.35,
  hoverBaseZ: 0,
  hoverAmp: 0,
  shadowScaleX: 0.95,
};

const LIGHT_RUNNER: MotionProfile = {
  gait: "runner",
  mass: 0.6,
  stiffness: 255,
  damping: 19,
  stepFreqBase: 2.3,
  jumpHeight: 0,
  stepBounce: 3.0,
  squashAmp: 0.085,
  waddleAmp: 0.045,
  forwardLean: 0.1,
  turnBankFactor: 0.85,
  hoverBaseZ: 0,
  hoverAmp: 0,
  shadowScaleX: 0.9,
};

const HEAVY_RUNNER: MotionProfile = {
  gait: "runner",
  mass: 1.55,
  stiffness: 215,
  damping: 19,
  stepFreqBase: 1.9,
  jumpHeight: 0,
  stepBounce: 3.2,
  squashAmp: 0.095,
  waddleAmp: 0.05,
  forwardLean: 0.09,
  turnBankFactor: 0.95,
  hoverBaseZ: 0,
  hoverAmp: 0,
  shadowScaleX: 1.1,
};

const NORMAL_STRIDE: MotionProfile = {
  gait: "stride",
  mass: 1.0,
  stiffness: 195,
  damping: 17,
  stepFreqBase: 1.65,
  jumpHeight: 0,
  stepBounce: 2.0,
  squashAmp: 0.065,
  waddleAmp: 0.04,
  forwardLean: 0.055,
  turnBankFactor: 0.55,
  hoverBaseZ: 0,
  hoverAmp: 0,
  shadowScaleX: 0.92,
};

const HEAVY_FLESH_STOMP: MotionProfile = {
  gait: "stomp",
  mass: 2.2,
  stiffness: 140,
  damping: 12.5,
  stepFreqBase: 1.2,
  jumpHeight: 0,
  stepBounce: 1.4,
  squashAmp: 0.11,
  waddleAmp: 0.08,
  forwardLean: 0.04,
  turnBankFactor: 0.65,
  hoverBaseZ: 0,
  hoverAmp: 0,
  shadowScaleX: 1.12,
};

const ARMORED_TANK_STOMP: MotionProfile = {
  gait: "stomp",
  mass: 2.6,
  stiffness: 230,
  damping: 25,
  stepFreqBase: 1.1,
  jumpHeight: 0,
  stepBounce: 1.2,
  squashAmp: 0.06,
  waddleAmp: 0.075,
  forwardLean: 0.035,
  turnBankFactor: 0.7,
  hoverBaseZ: 0,
  hoverAmp: 0,
  shadowScaleX: 1.18,
};

const COLOSSUS_BOSS_STOMP: MotionProfile = {
  gait: "stomp",
  mass: 3.6,
  stiffness: 205,
  damping: 24,
  stepFreqBase: 0.95,
  jumpHeight: 0,
  stepBounce: 1.5,
  squashAmp: 0.08,
  waddleAmp: 0.085,
  forwardLean: 0.04,
  turnBankFactor: 0.8,
  hoverBaseZ: 0,
  hoverAmp: 0,
  shadowScaleX: 1.25,
};

const HOVER_LIGHT: MotionProfile = {
  gait: "hover",
  mass: 0.75,
  stiffness: 155,
  damping: 14,
  stepFreqBase: 1.25,
  jumpHeight: 0,
  stepBounce: 0,
  squashAmp: 0.05,
  waddleAmp: 0.025,
  forwardLean: 0.075,
  turnBankFactor: 1.05,
  hoverBaseZ: 10,
  hoverAmp: 3.8,
  shadowScaleX: 0.82,
};

const HOVER_HEAVY_DRAGON: MotionProfile = {
  gait: "hover",
  mass: 3.2,
  stiffness: 140,
  damping: 15,
  stepFreqBase: 0.95,
  jumpHeight: 0,
  stepBounce: 0,
  squashAmp: 0.065,
  waddleAmp: 0.03,
  forwardLean: 0.065,
  turnBankFactor: 1.15,
  hoverBaseZ: 13,
  hoverAmp: 4.5,
  shadowScaleX: 1.22,
};

const PENGUIN_WADDLE: MotionProfile = {
  gait: "stride",
  mass: 2.1,
  stiffness: 165,
  damping: 13.5,
  stepFreqBase: 1.75,
  jumpHeight: 0,
  stepBounce: 2.4,
  squashAmp: 0.1,
  waddleAmp: 0.135,
  forwardLean: 0.045,
  turnBankFactor: 0.75,
  hoverBaseZ: 0,
  hoverAmp: 0,
  shadowScaleX: 1.02,
};

const GIANT_FROG_HOPPER: MotionProfile = {
  gait: "hopper",
  mass: 3.0,
  stiffness: 112,
  damping: 9.8,
  stepFreqBase: 1.12,
  jumpHeight: 20,
  stepBounce: 0,
  squashAmp: 0.23,
  waddleAmp: 0.02,
  forwardLean: 0.02,
  turnBankFactor: 0.65,
  hoverBaseZ: 0,
  hoverAmp: 0,
  shadowScaleX: 1.2,
};

const HOVER_MAGE_IDS = new Set([6, 17, 21, 29, 31, 35, 37, 39, 44]);
const DRAGON_HOVER_IDS = new Set([24, 30, 40]);
const SLITHER_IDS = new Set([1, 12]);
const FAST_BEAST_IDS = new Set([4, 14, 15, 22, 32, 33, 42]);
const HEAVY_FLESH_IDS = new Set([5, 13, 20, 23]);
const ARMORED_STOMP_IDS = new Set([7, 8, 16, 18, 25, 28, 34, 36]);

/**
 * Подбирает профиль массы, инерции и походки для конкретного моба по его архетипу и виду.
 * Возвращает статический объект без аллокаций в игровом цикле.
 */
export function resolveMotionProfile(
  enemyType: string,
  studioMobId: number,
): MotionProfile {
  if (studioMobId === 43) return GIANT_FROG_HOPPER;
  if (studioMobId === 41) return PENGUIN_WADDLE;
  if (studioMobId === 42) return HEAVY_RUNNER;
  if (studioMobId === 10) return COLOSSUS_BOSS_STOMP;

  if (DRAGON_HOVER_IDS.has(studioMobId)) return HOVER_HEAVY_DRAGON;
  if (HOVER_MAGE_IDS.has(studioMobId)) return HOVER_LIGHT;
  if (SLITHER_IDS.has(studioMobId)) return SLITHER_LIGHT;
  if (FAST_BEAST_IDS.has(studioMobId)) {
    return enemyType === "runner" ? LIGHT_RUNNER : HEAVY_RUNNER;
  }
  if (ARMORED_STOMP_IDS.has(studioMobId)) {
    return enemyType === "boss" ? COLOSSUS_BOSS_STOMP : ARMORED_TANK_STOMP;
  }
  if (HEAVY_FLESH_IDS.has(studioMobId)) {
    return enemyType === "boss" ? COLOSSUS_BOSS_STOMP : HEAVY_FLESH_STOMP;
  }

  switch (enemyType) {
    case "runner":
      return LIGHT_RUNNER;
    case "tank":
      return ARMORED_TANK_STOMP;
    case "boss":
      return COLOSSUS_BOSS_STOMP;
    case "immune":
      return HOVER_LIGHT;
    default:
      return NORMAL_STRIDE;
  }
}
