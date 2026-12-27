import {
  SPLASH_ATTRIBUTE,
  SPLASH_EXIT_ANIMATION,
  SPLASH_OFFSET_PROPERTY,
  SPLASH_SEEN_SESSION_KEY,
} from "@/lib/constants/splash";

const INSTALLED_APP_QUERY = "(display-mode: standalone)";
/** Main pointer is a finger: phones and tablets, never a computer (not even one with a touch screen). */
const MOBILE_QUERY = "(pointer: coarse)";
/** Usual Android status bar; the rest of the difference between screen and page is the navigation bar. */
const ANDROID_STATUS_BAR_PX = 32;
/** Bars together are never taller than this: more means split screen or landscape. */
const MAX_SYSTEM_BARS_PX = 140;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Inline script of the <head>: it must decide before the first paint, so it cannot wait for React.
 * On the iPhone the page starts under the translucent status bar (layout.tsx), so there is no top bar to discount.
 * Any failure just opens the app without the animation.
 */
export function buildSplashScript(): string {
  return `(function () {
  try {
    var installed = matchMedia(${JSON.stringify(INSTALLED_APP_QUERY)}).matches || navigator.standalone === true;
    if (!installed || !matchMedia(${JSON.stringify(MOBILE_QUERY)}).matches) return;
    if (matchMedia(${JSON.stringify(REDUCED_MOTION_QUERY)}).matches) return;
    if (sessionStorage.getItem(${JSON.stringify(SPLASH_SEEN_SESSION_KEY)})) return;
    sessionStorage.setItem(${JSON.stringify(SPLASH_SEEN_SESSION_KEY)}, "1");
    var root = document.documentElement;
    var bars = screen.height - innerHeight;
    var topBar = navigator.standalone === true ? 0 : Math.min(bars, ${ANDROID_STATUS_BAR_PX});
    var offset = bars >= 0 && bars <= ${MAX_SYSTEM_BARS_PX} ? bars / 2 - topBar : 0;
    root.style.setProperty(${JSON.stringify(SPLASH_OFFSET_PROPERTY)}, offset + "px");
    root.setAttribute(${JSON.stringify(SPLASH_ATTRIBUTE)}, "");
    document.addEventListener("animationend", function finish(event) {
      if (event.animationName !== ${JSON.stringify(SPLASH_EXIT_ANIMATION)}) return;
      document.removeEventListener("animationend", finish);
      root.removeAttribute(${JSON.stringify(SPLASH_ATTRIBUTE)});
      root.style.removeProperty(${JSON.stringify(SPLASH_OFFSET_PROPERTY)});
    });
  } catch (error) {}
})();`;
}
