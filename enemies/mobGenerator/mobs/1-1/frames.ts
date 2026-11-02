import type { ViewAngle } from "./types";
import type { FrameDefinition, PixelLayer } from "./layers";
import { offset } from "./layers";
import { BACK_HEAD, BACK_TORSO, backFreeArm } from "./parts/backView";
import { FRONT_HEAD, FRONT_TORSO, frontFreeArm } from "./parts/frontView";
import {
  frontBackLegs,
  sideLegs,
  type FootLift,
  type SidePose,
} from "./parts/legs";
import {
  SIDE_HEAD,
  SIDE_NEAR_ARM,
  SIDE_TORSO,
  sideFarArm,
  type FarArmPose,
} from "./parts/sideView";
import { spear } from "./parts/spear";

/** Number of frames in one walk cycle (per view). */
export const WALK_FRAME_COUNT = 6;
/** Frames per view in the sheet: 1 idle + walk cycle. */
export const FRAMES_PER_VIEW = 1 + WALK_FRAME_COUNT;

export const VIEW_ORDER: readonly ViewAngle[] = ["front", "back", "side"];

type FistOffset = -2 | -1 | 0 | 1;

/**
 * Per-frame timing data shared by the front and back views.
 *  - bob:  vertical offset of the upper body (lowest at foot contact, raised
 *          while the swinging leg passes the supporting one)
 *  - legs: how far each foot is lifted (0 planted … 2 raised)
 *  - arm:  free-arm fist offset (-2 swung forward … +1 swung back)
 */
interface FrontBackWalkFrame {
  readonly bob: 0 | -1;
  readonly left: FootLift;
  readonly right: FootLift;
  readonly arm: FistOffset;
}

const FRONT_BACK_WALK: readonly FrontBackWalkFrame[] = [
  { bob: 0, left: 0, right: 2, arm: 1 }, // contact – left foot forward
  { bob: -1, left: 0, right: 1, arm: 0 }, // right foot lifting through
  { bob: -1, left: 1, right: 0, arm: -1 }, // passing
  { bob: 0, left: 2, right: 0, arm: -2 }, // contact – right foot forward
  { bob: -1, left: 2, right: 1, arm: -1 }, // left foot lifting through
  { bob: -1, left: 1, right: 2, arm: 0 }, // passing
];

interface SideWalkFrame {
  readonly bob: 0 | -1;
  readonly pose: SidePose;
  /** True when the near (lit) leg is the leading / supporting leg of the pose. */
  readonly nearLeads: boolean;
  readonly farArm: FarArmPose;
}

const SIDE_WALK: readonly SideWalkFrame[] = [
  { bob: 0, pose: "contact", nearLeads: true, farArm: "hidden" }, // near leg forward
  { bob: -1, pose: "passing", nearLeads: true, farArm: "hidden" }, // far leg swings through
  { bob: -1, pose: "reach", nearLeads: false, farArm: "half" }, // far leg reaches forward
  { bob: 0, pose: "contact", nearLeads: false, farArm: "back" }, // far leg forward
  { bob: -1, pose: "passing", nearLeads: false, farArm: "half" }, // near leg swings through
  { bob: -1, pose: "reach", nearLeads: true, farArm: "hidden" }, // near leg reaches forward
];

const FRONT_SPEAR_X = 25;
const BACK_SPEAR_X = 4;
const SIDE_SPEAR_X = 20;

/**
 * Parts are authored with the spear tip on row 0; the whole character is
 * shifted down one row so the upper body has headroom when it bobs up.
 * The ground line therefore sits on row 47 (the last row of the frame).
 */
const GROUND_SHIFT_Y = 1;

function assemble(
  name: string,
  legs: readonly PixelLayer[],
  upper: readonly PixelLayer[],
  bob: 0 | -1,
): FrameDefinition {
  return {
    name,
    layers: [
      ...legs.map((l) => offset(l, 0, GROUND_SHIFT_Y)),
      ...upper.map((l) => offset(l, 0, GROUND_SHIFT_Y + bob)),
    ],
  };
}

function frontFrame(
  name: string,
  bob: 0 | -1,
  left: FootLift,
  right: FootLift,
  arm: FistOffset,
): FrameDefinition {
  const upper: PixelLayer[] = [
    spear(FRONT_SPEAR_X),
    FRONT_TORSO,
    FRONT_HEAD,
    frontFreeArm(arm),
  ];
  return assemble(name, frontBackLegs(left, right, "front"), upper, bob);
}

function backFrame(
  name: string,
  bob: 0 | -1,
  left: FootLift,
  right: FootLift,
  arm: FistOffset,
): FrameDefinition {
  const upper: PixelLayer[] = [
    spear(BACK_SPEAR_X),
    BACK_TORSO,
    BACK_HEAD,
    backFreeArm(arm),
  ];
  return assemble(name, frontBackLegs(left, right, "back"), upper, bob);
}

function sideFrame(
  name: string,
  bob: 0 | -1,
  pose: SidePose,
  nearLeads: boolean,
  farArm: FarArmPose,
): FrameDefinition {
  const far = sideFarArm(farArm);
  // Depth order: the spear is carried on the near side so it sits in front of
  // the torso, but the face protrudes past the chest line, so the head is
  // drawn over the shaft. The fist then closes over the shaft on top.
  const upper: PixelLayer[] = [
    ...(far ? [far] : []),
    SIDE_TORSO,
    spear(SIDE_SPEAR_X),
    SIDE_HEAD,
    SIDE_NEAR_ARM,
  ];
  return assemble(name, [sideLegs(pose, nearLeads)], upper, bob);
}

function buildViewFrames(view: ViewAngle): FrameDefinition[] {
  switch (view) {
    case "front":
      return [
        frontFrame("front-idle", 0, 0, 0, 0),
        ...FRONT_BACK_WALK.map((f, i) =>
          frontFrame(`front-walk-${i}`, f.bob, f.left, f.right, f.arm),
        ),
      ];
    case "back":
      return [
        backFrame("back-idle", 0, 0, 0, 0),
        ...FRONT_BACK_WALK.map((f, i) =>
          backFrame(`back-walk-${i}`, f.bob, f.left, f.right, f.arm),
        ),
      ];
    case "side":
      return [
        sideFrame("side-idle", 0, "idle", true, "hidden"),
        ...SIDE_WALK.map((f, i) =>
          sideFrame(`side-walk-${i}`, f.bob, f.pose, f.nearLeads, f.farArm),
        ),
      ];
  }
}

/** Sheet-frame indices for one view. */
export interface ViewFrameIndices {
  readonly idle: number;
  readonly walk: readonly number[];
}

export type SpriteSheetLayout = Readonly<Record<ViewAngle, ViewFrameIndices>>;

/** All frames in sheet order (row-major, one row per view). */
export function buildAllFrames(): FrameDefinition[] {
  return VIEW_ORDER.flatMap((view) => buildViewFrames(view));
}

/** Frame indices for every view, matching `buildAllFrames()` ordering. */
export function buildLayout(): SpriteSheetLayout {
  const entries = VIEW_ORDER.map((view, viewIndex) => {
    const base = viewIndex * FRAMES_PER_VIEW;
    const indices: ViewFrameIndices = {
      idle: base,
      walk: Array.from({ length: WALK_FRAME_COUNT }, (_, i) => base + 1 + i),
    };
    return [view, indices] as const;
  });
  return Object.fromEntries(entries) as Record<ViewAngle, ViewFrameIndices>;
}
