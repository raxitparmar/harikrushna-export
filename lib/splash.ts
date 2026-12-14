/**
 * Shared between the entry splash (components/common/loading-screen.tsx) and heavy page
 * content that should stay out of its way (the home page's 3D scene).
 */

/** sessionStorage flag: the splash has already played in this tab. Also read by the head script in app/layout.tsx. */
export const SPLASH_KEY = "hk-splash";

const LIFT_EVENT = "hk-splash-lift";

/** Called by the splash as it starts to lift. */
export function announceSplashLift() {
  sessionStorage.setItem(SPLASH_KEY, "1");
  window.dispatchEvent(new Event(LIFT_EVENT));
}

/** Runs `start` once the splash is lifting, or right away if it isn't showing. Returns a cleanup. */
export function afterSplash(start: () => void) {
  if (sessionStorage.getItem(SPLASH_KEY)) {
    start();
    return () => {};
  }
  window.addEventListener(LIFT_EVENT, start, { once: true });
  return () => window.removeEventListener(LIFT_EVENT, start);
}
