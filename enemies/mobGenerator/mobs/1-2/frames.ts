import type { ViewAngle } from "./types";
import type { FrameDefinition, PixelLayer } from "./layers";
import { offset } from "./layers";
import { SHADOW } from "./parts/shadow";
import {
  FRONT_HEAD,
  FRONT_TORSO,
  FRONT_DAGGER,
  frontFreeArm,
} from "./parts/frontView";
import {
  BACK_HEAD,
  BACK_TORSO,
  BACK_DAGGER,
  backFreeArm,
} from "./parts/backView";
import {
  SIDE_HEAD,
  SIDE_TORSO,
  SIDE_NEAR_ARM,
  sideFarArm,
  type FarArmPose,
} from "./parts/sideView";
import {
  frontBackLegs,
  sideLegs,
  type FootLift,
  type SidePose,
} from "./parts/legs";

export const WALK_FRAME_COUNT = 6;
export const FRAMES_PER_VIEW = 1 + WALK_FRAME_COUNT;
export const VIEW_ORDER: readonly ViewAngle[] = ["front", "back", "side"];

type FistOffset = -2 | -1 | 0 | 1;

interface FrontBackWalkFrame {
  readonly bob: 0 | -1;
  readonly left: FootLift;
  readonly right: FootLift;
  readonly arm: FistOffset;
}

const FRONT_BACK_WALK: readonly FrontBackWalkFrame[] = [
  { bob: 0, left: 0, right: 2, arm: 1 },
  { bob: -1, left: 0, right: 1, arm: 0 },
  { bob: -1, left: 1, right: 0, arm: -1 },
  { bob: 0, left: 2, right: 0, arm: -2 },
  { bob: -1, left: 2, right: 1, arm: -1 },
  { bob: -1, left: 1, right: 2, arm: 0 },
];

interface SideWalkFrame {
  readonly bob: 0 | -1;
  readonly pose: SidePose;
  readonly nearLeads: boolean;
  readonly farArm: FarArmPose;
}

const SIDE_WALK: readonly SideWalkFrame[] = [
  { bob: 0, pose: "contact", nearLeads: true, farArm: "hidden" },
  { bob: -1, pose: "passing", nearLeads: true, farArm: "hidden" },
  { bob: -1, pose: "reach", nearLeads: false, farArm: "half" },
  { bob: 0, pose: "contact", nearLeads: false, farArm: "back" },
  { bob: -1, pose: "passing", nearLeads: false, farArm: "half" },
  { bob: -1, pose: "reach", nearLeads: true, farArm: "hidden" },
];

function assemble(
  name: string,
  legs: readonly PixelLayer[],
  upper: readonly PixelLayer[],
  bob: 0 | -1,
): FrameDefinition {
  return {
    name,
    layers: [SHADOW, ...legs, ...upper.map((l) => offset(l, 0, bob))],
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
    FRONT_DAGGER,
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
    BACK_DAGGER,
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
  const upper: PixelLayer[] = [
    ...(far ? [far] : []),
    SIDE_TORSO,
    SIDE_NEAR_ARM,
    SIDE_HEAD,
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

export interface ViewFrameIndices {
  readonly idle: number;
  readonly walk: readonly number[];
}

export type SpriteSheetLayout = Readonly<Record<ViewAngle, ViewFrameIndices>>;

export function buildAllFrames(): FrameDefinition[] {
  return VIEW_ORDER.flatMap((view) => buildViewFrames(view));
}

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
