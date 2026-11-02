import type { PixelLayer } from "../layers";
import { remap } from "../layers";

/**
 * Legs occupy rows 32–46 of the frame. Rows 32–33 are normally hidden under
 * the tunic hem and only become visible on frames where the upper body bobs
 * up by one pixel, which keeps the feet planted while the torso rises.
 */
export const LEGS_TOP = 32;

/* -------------------------------------------------------------------------- */
/*  Front / back view – parametric legs                                        */
/* -------------------------------------------------------------------------- */

/** How far (in px) a foot is raised. 0 = planted, 2 = fully lifted. */
export type FootLift = 0 | 1 | 2;

export type BootStyle = "front" | "back";

/** Trousers (7 rows) for one leg – 7px wide including both outlines. */
const TROUSER_ROWS: readonly string[] = [
  "OQPPPpO",
  "OQPPPpO",
  "OQPPPpO",
  "OQPPPpO",
  "OQPPPpO",
  "OQPPPpO",
  "OQPPPpO",
];

/** Cuff + boot block (8 rows) for the viewer's-left leg; toe flares outward. */
const BOOT_FRONT_LEFT: readonly string[] = [
  "OpPPppO", // cuff
  "OpppppO", // cuff (bloused over the boot)
  ".OKKKO.",
  ".OKKkO.",
  ".OKKkO.",
  "OKKKkO.",
  "OKKkkO.",
  "OOOOOO.",
];

/** Back view: heels only – no toe flare. */
const BOOT_BACK: readonly string[] = [
  "OpPPppO",
  "OpppppO",
  ".OKKKO.",
  ".OKKkO.",
  ".OKKkO.",
  ".OKKkO.",
  ".OkkkO.",
  ".OOOOO.",
];

const EMPTY_ROW = ".......";

function mirrorRow(row: string): string {
  return Array.from(row).reverse().join("");
}

/**
 * Builds a 15-row leg column (rows 32–46). Lifting shortens the trouser leg,
 * raises the boot block and darkens the sole so the raised foot reads clearly.
 */
function buildLeg(side: "left" | "right", lift: FootLift, style: BootStyle): string[] {
  let boot: readonly string[];
  if (style === "back") {
    boot = BOOT_BACK;
  } else {
    boot = side === "left" ? BOOT_FRONT_LEFT : BOOT_FRONT_LEFT.map(mirrorRow);
  }
  // The right leg's highlight stays on the left (light source top-left), so
  // only the boot silhouette is mirrored – never the shading.
  const trousers = TROUSER_ROWS.slice(0, TROUSER_ROWS.length - lift);
  const bootRows = boot.map((row, i) => {
    const isSoleRow = i === boot.length - 2;
    return lift > 0 && isSoleRow ? row.replace(/[Kk]/g, "k") : row;
  });
  const rows = [...trousers, ...bootRows];
  while (rows.length < 15) rows.push(EMPTY_ROW);
  return rows;
}

/**
 * Both legs for the front or back view. The left leg occupies columns 9–15 and
 * the right leg 15–21 (they share the centre outline column).
 */
export function frontBackLegs(leftLift: FootLift, rightLift: FootLift, style: BootStyle): PixelLayer[] {
  return [
    { x: 9, y: LEGS_TOP, rows: buildLeg("left", leftLift, style) },
    { x: 15, y: LEGS_TOP, rows: buildLeg("right", rightLift, style) },
  ];
}

/* -------------------------------------------------------------------------- */
/*  Side (profile) view – hand-drawn walk poses                                */
/* -------------------------------------------------------------------------- */

/**
 * Profile poses are authored once with two placeholder palettes:
 *  - letters `Q P p K k` → the *leading / supporting* leg
 *  - digits  `1 2 3 4 5` → the *trailing / swinging* leg
 * A pose is then resolved to real colours depending on which of the two legs
 * is nearest to the camera (the near leg is lit, the far leg is in shadow).
 * The character faces +X (right); the left-facing sprite is a horizontal flip.
 */
const SIDE_IDLE: readonly string[] = [
  "....OQPPPpO....",
  "....OQPPPpO....",
  "....OQPPPpO....",
  "..OnOQPPPpO....",
  "..OnOQPPPpO....",
  "..OnOQPPPpO....",
  "..OnOQPPPpO....",
  "..OpOpPPppO....",
  "..OpOpppppO....",
  "...OjOKKKO.....",
  "...OjOKKkO.....",
  "...OjOKKkO.....",
  "...OjOKKKkO....",
  "...OkOKKkkO....",
  "...OOOOOOOO....",
];

/** Contact pose: leading leg planted ahead, trailing leg planted behind. */
const SIDE_CONTACT: readonly string[] = [
  "....OQPPPpO....",
  "....OQPPPpO....",
  "...O123OQPPpO..",
  "...O123OQPPpO..",
  "..O123O.OQPPpO.",
  "..O123O.OQPPpO.",
  ".O123O...OQPpO.",
  ".O333O...OpppO.",
  ".O333O...OpppO.",
  ".O444O...OKKKO.",
  ".O445O...OKKkO.",
  ".O445O...OKKkO.",
  ".O4445O..OKKKkO",
  ".O4455O..OKKkkO",
  ".OOOOOO..OOOOOO",
];

/** Passing pose: supporting leg vertical, swinging leg bent & lifted, knee ahead. */
const SIDE_PASSING: readonly string[] = [
  "....OQPPPpO....",
  "....OQPPPpO....",
  "....OQPPPpO....",
  "....OQPPPpO....",
  "....OQPPPpO2O..",
  "....OQPPPpO23O.",
  "....OQPPPpO23O.",
  "....OpPPppO33O.",
  "....OpppppO44O.",
  ".....OKKKOO445O",
  ".....OKKkOO445O",
  ".....OKKkOO455O",
  ".....OKKKkOOOOO",
  ".....OKKkkO....",
  ".....OOOOOO....",
];

/** Reach pose: leading leg extended, foot 1px off the ground about to land. */
const SIDE_REACH: readonly string[] = [
  "....OQPPPpO....",
  "....OQPPPpO....",
  "...O123OQPPpO..",
  "...O123OQPPpO..",
  "..O123O.OQPPpO.",
  "..O123O.OQPPpO.",
  "..O123O..OQPpO.",
  "..O333O..OpppO.",
  "..O333O..OpppO.",
  "..O444O..OKKKO.",
  "..O445O..OKKkO.",
  "..O445O..OKKKkO",
  "..O4445O.OKKkkO",
  "..O4455O.OOOOOO",
  "..OOOOOO.......",
];

const NEAR_LEG_LEADS: Readonly<Record<string, string>> = {
  "1": "Q", "2": "P", "3": "p", "4": "K", "5": "k", // trailing leg is far → drawn dark below
};
const FAR_PALETTE: Readonly<Record<string, string>> = { Q: "n", P: "n", p: "p", K: "j", k: "k" };

/**
 * Resolves a placeholder pose. When `nearLeads` is true the lettered leg is the
 * near (lit) one and the digit leg becomes the far (shaded) one, and vice versa.
 */
function resolveSidePose(rows: readonly string[], nearLeads: boolean): string[] {
  if (nearLeads) {
    const farDigits = Object.fromEntries(
      Object.entries(NEAR_LEG_LEADS).map(([digit, letter]) => [digit, FAR_PALETTE[letter]]),
    );
    return remap(rows, farDigits);
  }
  // Letters → far palette, digits → near (lit) palette.
  return remap(rows, { ...FAR_PALETTE, ...NEAR_LEG_LEADS });
}

export type SidePose = "idle" | "contact" | "passing" | "reach";

export function sideLegs(pose: SidePose, nearLeads: boolean): PixelLayer {
  const source: readonly string[] =
    pose === "idle" ? SIDE_IDLE : pose === "contact" ? SIDE_CONTACT : pose === "passing" ? SIDE_PASSING : SIDE_REACH;
  const rows = pose === "idle" ? [...source] : resolveSidePose(source, nearLeads);
  return { x: 8, y: LEGS_TOP, rows };
}
