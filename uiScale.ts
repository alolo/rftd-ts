import { Capacitor } from "@capacitor/core";

function detectMobileUi(): boolean {
  try {
    if (Capacitor.isNativePlatform()) return true;
    const platform = Capacitor.getPlatform();
    if (platform === "android" || platform === "ios") return true;
  } catch {
    // ignore
  }
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return true;
  // Мобильный браузер: сенсорный экран и узкая/короткая сторона экрана
  if (
    typeof window !== "undefined" &&
    (navigator.maxTouchPoints > 0 || "ontouchstart" in window) &&
    Math.min(window.screen?.width ?? 9999, window.screen?.height ?? 9999) <= 820
  ) {
    return true;
  }
  return false;
}

export const IS_MOBILE_UI = detectMobileUi();
export const UI_SCALE = IS_MOBILE_UI ? 1.15 : 1;

export function uiPx(px: number): string {
  return `${Math.round(px * UI_SCALE)}px`;
}

export function uiSize(px: number): number {
  return Math.round(px * UI_SCALE);
}
