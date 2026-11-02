import type { PixelLayer } from "../layers";
import { remap } from "../layers";

export const LEGS_TOP = 32;
export type FootLift = 0 | 1 | 2;

const TROUSER_ROWS = ["OpppppO", "OpppppO", "OpppppO", "OpppppO"];
const BOOT_FRONT_LEFT = [
  "OqQQQqO",
  ".OQQQO.",
  ".OQQqO.",
  "OQQqqO.",
  "OQqqqO.",
  "OOOOOO.",
];
const BOOT_BACK = [
  "OqQQQqO",
  ".OQQQO.",
  ".OQQQO.",
  ".OQQqO.",
  ".OQqqO.",
  ".OOOOO.",
];

function mirrorRow(row: string) {
  return Array.from(row).reverse().join("");
}

function buildLeg(
  side: "left" | "right",
  lift: FootLift,
  style: "front" | "back",
): string[] {
  const boot =
    style === "back"
      ? BOOT_BACK
      : side === "left"
        ? BOOT_FRONT_LEFT
        : BOOT_FRONT_LEFT.map(mirrorRow);
  const trousers = TROUSER_ROWS.slice(0, TROUSER_ROWS.length - lift);
  const bootRows = boot.map((row, i) =>
    lift > 0 && i === boot.length - 2 ? row.replace(/[Qq]/g, "q") : row,
  );
  const rows = [...trousers, ...bootRows];
  while (rows.length < 12) rows.push(".......");
  return rows;
}

export function frontBackLegs(
  leftLift: FootLift,
  rightLift: FootLift,
  style: "front" | "back",
): PixelLayer[] {
  return [
    { x: 9, y: LEGS_TOP, rows: buildLeg("left", leftLift, style) },
    { x: 15, y: LEGS_TOP, rows: buildLeg("right", rightLift, style) },
  ];
}

const SIDE_IDLE = [
  "....OQPPpO....",
  "....OQPPpO....",
  "....OQPPpO....",
  "....OQPPpO....",
  "...OqOQQqO....",
  "...OqOQQqO....",
  "...OqOQQqO....",
  "...OqOQQqO....",
  "...OOOOOOO....",
  "..............",
  "..............",
  "..............",
];
const SIDE_CONTACT = [
  "....OQPPpO....",
  "...O123OQPPpO.",
  "...O123OQPPpO.",
  "..O123O.OQPPpO",
  "..O123O.OQPPpO",
  ".O123O..OQPPpO",
  ".O333O..OQPPpO",
  ".O444O..OQQqO.",
  ".OOOOO..OOOOO.",
  "..............",
  "..............",
  "..............",
];
const SIDE_PASSING = [
  "....OQPPpO....",
  "....OQPPpO....",
  "....OQPPpO....",
  "....OQPPpO2O..",
  "....OQPPpO23O.",
  "....OQPPpO33O.",
  "....OQPPpO44O.",
  "....OOOOOOO445O",
  "......OOOOO45O",
  "..............",
  "..............",
  "..............",
];
const SIDE_REACH = [
  "....OQPPpO....",
  "...O123OQPPpO.",
  "...O123OQPPpO.",
  "..O123O.OQPPpO",
  "..O123O.OQPPpO",
  ".O123O..OQPPpO",
  ".O333O..OQPPpO",
  ".O444O..OQQqO.",
  ".OOOOO..OOOOO.",
  "..............",
  "..............",
  "..............",
];

const NEAR_LEG_LEADS: Record<string, string> = {
  "1": "Q",
  "2": "P",
  "3": "p",
  "4": "Q",
  "5": "q",
};
const FAR_PALETTE: Record<string, string> = {
  Q: "q",
  P: "P",
  p: "p",
  q: "q",
  "1": "P",
  "2": "P",
  "3": "p",
  "4": "q",
  "5": "q",
};

function resolveSidePose(
  rows: readonly string[],
  nearLeads: boolean,
): string[] {
  if (nearLeads) {
    const farDigits = Object.fromEntries(
      Object.entries(NEAR_LEG_LEADS).map(([d, l]) => [d, FAR_PALETTE[l]]),
    );
    return remap(rows, farDigits);
  }
  return remap(rows, { ...FAR_PALETTE, ...NEAR_LEG_LEADS });
}

export type SidePose = "idle" | "contact" | "passing" | "reach";

export function sideLegs(pose: SidePose, nearLeads: boolean): PixelLayer {
  const source =
    pose === "idle"
      ? SIDE_IDLE
      : pose === "contact"
        ? SIDE_CONTACT
        : pose === "passing"
          ? SIDE_PASSING
          : SIDE_REACH;
  return {
    x: 8,
    y: LEGS_TOP,
    rows: pose === "idle" ? [...source] : resolveSidePose(source, nearLeads),
  };
}
