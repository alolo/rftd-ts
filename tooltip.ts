import * as Phaser from "phaser";

let currentTooltip: Phaser.GameObjects.Text | null = null;
let autoHideTimer: number | null = null;

const LONG_PRESS_MS = 400;
const AUTO_HIDE_MS = 2800;
const MOVE_TOLERANCE_PX = 15;
const TOOLTIP_SCALE = 1.15;

function isTouchPointer(p: Phaser.Input.Pointer): boolean {
  if ((p as any).wasTouch === true) return true;
  const pt = (p as any).pointerType as string | undefined;
  if (pt === "touch" || pt === "pen") return true;
  if (pt === "mouse") return false;
  const evt = (p as any).event as (PointerEvent | TouchEvent) | undefined;
  if (evt) {
    if (
      "pointerType" in evt &&
      (evt.pointerType === "touch" || evt.pointerType === "pen")
    ) {
      return true;
    }
    if ("touches" in evt) return true;
  }
  return false;
}

export function showTooltip(
  scene: Phaser.Scene,
  pointerX: number,
  pointerY: number,
  text: string,
  fallbackBelowY?: number,
) {
  if (!text || !scene.sys || scene.sys.isDestroyed) return;
  hideTooltip();

  const fontSize = `${Math.round(16 * TOOLTIP_SCALE)}px`;
  const padX = Math.round(12 * TOOLTIP_SCALE);
  const padY = Math.round(8 * TOOLTIP_SCALE);
  const lineSpacing = Math.round(3 * TOOLTIP_SCALE);

  const tooltip = scene.add
    .text(pointerX, pointerY, text, {
      fontSize,
      color: "#fff5e0",
      backgroundColor: "#000000dd",
      padding: { x: padX, y: padY },
      align: "center",
      lineSpacing,
      stroke: "#000000",
      strokeThickness: 2,
      fontStyle: "bold",
    })
    .setOrigin(0.5, 1)
    .setDepth(2000);

  const padEdge = 12;
  const halfW = tooltip.width / 2 + padEdge;
  const minX = Math.min(halfW, scene.scale.width / 2);
  const maxX = Math.max(minX, scene.scale.width - halfW);
  tooltip.setX(Phaser.Math.Clamp(pointerX, minX, maxX));

  if (tooltip.y - tooltip.height < 16) {
    const belowY =
      fallbackBelowY !== undefined ? fallbackBelowY : pointerY + 28;
    tooltip.setOrigin(0.5, 0);
    tooltip.setY(
      Math.min(belowY, scene.scale.height - tooltip.height - padEdge),
    );
  }

  currentTooltip = tooltip;
}

export function hideTooltip() {
  if (autoHideTimer !== null) {
    window.clearTimeout(autoHideTimer);
    autoHideTimer = null;
  }
  if (currentTooltip) {
    currentTooltip.destroy();
    currentTooltip = null;
  }
}

function scheduleAutoHide(delayMs: number) {
  if (autoHideTimer !== null) window.clearTimeout(autoHideTimer);
  autoHideTimer = window.setTimeout(() => {
    autoHideTimer = null;
    if (currentTooltip) {
      currentTooltip.destroy();
      currentTooltip = null;
    }
  }, delayMs);
}

export interface AttachOptions {
  /** Где показывать: над указателем (default) или над самим объектом */
  position?: "cursor" | "above-target";
}

function computeTooltipPosition(
  target: Phaser.GameObjects.GameObject,
  pointer: Phaser.Input.Pointer,
  position: "cursor" | "above-target",
  isTouch: boolean,
): { x: number; y: number; fallbackBelowY?: number } {
  if (position === "above-target") {
    const bounds = (target as any).getBounds?.();
    if (bounds) {
      return {
        x: bounds.centerX,
        y: bounds.top - 6,
        fallbackBelowY: bounds.bottom + 8,
      };
    }
  }
  const y = pointer.y - (isTouch ? 64 : 32);
  return { x: pointer.x, y, fallbackBelowY: pointer.y + 24 };
}

function isTargetAliveVisible(target: Phaser.GameObjects.GameObject): boolean {
  const anyTarget = target as any;
  if (!anyTarget.scene || anyTarget.scene.sys?.isDestroyed) return false;
  if (anyTarget.active === false || anyTarget.visible === false) return false;
  if (anyTarget.parentContainer && !anyTarget.parentContainer.visible) {
    return false;
  }
  return true;
}

/** Обычный тултип: hover (мышь) или long-press (тач). Только для элементов без действия. */
export function attachTooltip(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.GameObject,
  text: string | (() => string),
  options: AttachOptions = {},
) {
  const resolveText = () => (typeof text === "function" ? text() : text);
  const position = options.position ?? "cursor";

  let longPressTimer: number | null = null;
  let activePointerId = -1;
  let pressStartX = 0;
  let pressStartY = 0;

  const cancelLongPress = () => {
    if (longPressTimer !== null) {
      window.clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  };

  // Мышь
  target.on("pointerover", (p: Phaser.Input.Pointer) => {
    if (isTouchPointer(p)) return;
    const pos = computeTooltipPosition(target, p, position, false);
    showTooltip(scene, pos.x, pos.y, resolveText(), pos.fallbackBelowY);
  });
  target.on("pointerout", (p: Phaser.Input.Pointer) => {
    if (isTouchPointer(p)) return;
    hideTooltip();
  });

  // Тач
  target.on(
    "pointerdown",
    (
      p: Phaser.Input.Pointer,
      _lx: number,
      _ly: number,
      event: Phaser.Types.Input.EventData,
    ) => {
      if (!isTouchPointer(p)) return;
      event.stopPropagation();
      hideTooltip();

      activePointerId = p.id;
      pressStartX = p.x;
      pressStartY = p.y;
      cancelLongPress();
      longPressTimer = window.setTimeout(() => {
        longPressTimer = null;
        if (!isTargetAliveVisible(target)) return;
        const pos = computeTooltipPosition(target, p, position, true);
        showTooltip(scene, pos.x, pos.y, resolveText(), pos.fallbackBelowY);
      }, LONG_PRESS_MS);
    },
  );
  target.on("pointermove", (p: Phaser.Input.Pointer) => {
    if (!isTouchPointer(p) || !p.isDown || p.id !== activePointerId) return;
    const dx = p.x - pressStartX;
    const dy = p.y - pressStartY;
    if (dx * dx + dy * dy > MOVE_TOLERANCE_PX * MOVE_TOLERANCE_PX) {
      cancelLongPress();
      hideTooltip();
    }
  });
  target.on("pointerup", (p: Phaser.Input.Pointer) => {
    if (!isTouchPointer(p) || p.id !== activePointerId) return;
    activePointerId = -1;
    if (longPressTimer !== null) {
      cancelLongPress();
    } else if (currentTooltip) {
      scheduleAutoHide(AUTO_HIDE_MS);
    }
  });
  target.on("pointerupoutside", (p: Phaser.Input.Pointer) => {
    if (!isTouchPointer(p) || p.id !== activePointerId) return;
    activePointerId = -1;
    cancelLongPress();
    if (currentTooltip) scheduleAutoHide(AUTO_HIDE_MS);
  });
  target.once("destroy", cancelLongPress);
}

/**
 * Тултип + безопасное действие.
 * Мышь: hover → тултип, click (pointerdown) → action.
 * Тач: короткий тап (pointerup < 400мс) → action; long-press 400мс → только тултип, БЕЗ action.
 */
export function attachTooltipWithAction(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.GameObject,
  text: string | (() => string),
  action: (pointer: Phaser.Input.Pointer) => void,
  options: AttachOptions = {},
) {
  const resolveText = () => (typeof text === "function" ? text() : text);
  const position = options.position ?? "above-target";

  let longPressTimer: number | null = null;
  let activePointerId = -1;
  let startedAsTouch = false;
  let pressStartX = 0;
  let pressStartY = 0;
  let longPressFired = false;
  let movedTooFar = false;

  const cancelLongPress = () => {
    if (longPressTimer !== null) {
      window.clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  };

  // Мышь
  target.on("pointerover", (p: Phaser.Input.Pointer) => {
    if (isTouchPointer(p)) return;
    const pos = computeTooltipPosition(target, p, position, false);
    showTooltip(scene, pos.x, pos.y, resolveText(), pos.fallbackBelowY);
  });
  target.on("pointerout", (p: Phaser.Input.Pointer) => {
    if (isTouchPointer(p)) return;
    hideTooltip();
  });

  // Клик/тап
  target.on(
    "pointerdown",
    (
      p: Phaser.Input.Pointer,
      _lx: number,
      _ly: number,
      event: Phaser.Types.Input.EventData,
    ) => {
      event.stopPropagation();
      hideTooltip();

      if (isTouchPointer(p)) {
        activePointerId = p.id;
        startedAsTouch = true;
        pressStartX = p.x;
        pressStartY = p.y;
        longPressFired = false;
        movedTooFar = false;
        cancelLongPress();
        longPressTimer = window.setTimeout(() => {
          longPressTimer = null;
          if (!isTargetAliveVisible(target)) return;
          longPressFired = true;
          const pos = computeTooltipPosition(target, p, position, true);
          showTooltip(scene, pos.x, pos.y, resolveText(), pos.fallbackBelowY);
        }, LONG_PRESS_MS);
      } else {
        startedAsTouch = false;
        activePointerId = -1;
        action(p);
      }
    },
  );

  target.on("pointermove", (p: Phaser.Input.Pointer) => {
    if (!startedAsTouch || !p.isDown || p.id !== activePointerId) return;
    const dx = p.x - pressStartX;
    const dy = p.y - pressStartY;
    if (dx * dx + dy * dy > MOVE_TOLERANCE_PX * MOVE_TOLERANCE_PX) {
      movedTooFar = true;
      cancelLongPress();
      hideTooltip();
    }
  });

  target.on("pointerup", (p: Phaser.Input.Pointer) => {
    if (!startedAsTouch || p.id !== activePointerId) return;
    activePointerId = -1;
    startedAsTouch = false;

    if (longPressFired) {
      scheduleAutoHide(AUTO_HIDE_MS);
    } else if (longPressTimer !== null && !movedTooFar) {
      cancelLongPress();
      action(p);
    } else {
      cancelLongPress();
    }

    longPressFired = false;
    movedTooFar = false;
  });

  target.on("pointerupoutside", (p: Phaser.Input.Pointer) => {
    if (!startedAsTouch || p.id !== activePointerId) return;
    activePointerId = -1;
    startedAsTouch = false;
    cancelLongPress();
    longPressFired = false;
    movedTooFar = false;
    if (currentTooltip) scheduleAutoHide(AUTO_HIDE_MS);
  });

  target.once("destroy", cancelLongPress);
}
