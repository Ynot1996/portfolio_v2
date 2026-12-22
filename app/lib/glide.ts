// Animated travel to a place on the page. Used for every in-page link, instead of
// the browser's own jump.

/** Room to leave above an element: its scroll margin, on top of the page's own padding. */
const room = (el: HTMLElement) =>
  parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop || "0") + parseFloat(getComputedStyle(el).scrollMarginTop || "0");

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let stop: (() => void) | null = null;

/** Scroll to an element (null: the top). Any scroll by the visitor takes over. */
export function glideTo(el: HTMLElement | null, then?: () => void) {
  stop?.();
  const goal = () =>
    el
      ? Math.max(0, Math.min(el.getBoundingClientRect().top + window.scrollY - room(el), document.documentElement.scrollHeight - window.innerHeight))
      : 0;
  const jump = (top: number) => window.scrollTo({ top, behavior: "instant" });
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    jump(goal());
    then?.();
    return;
  }
  const from = window.scrollY;
  const ms = Math.min(1400, 550 + Math.abs(goal() - from) * 0.22);
  const start = performance.now();
  let raf = 0;
  const cancel = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("touchstart", cancel);
    window.removeEventListener("keydown", cancel);
    stop = null;
  };
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    // the goal is read every frame: pictures loading on the way can move it
    jump(from + (goal() - from) * ease(t));
    if (t < 1) raf = requestAnimationFrame(step);
    else {
      cancel();
      then?.();
    }
  };
  stop = cancel;
  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("touchstart", cancel, { passive: true });
  window.addEventListener("keydown", cancel);
  raf = requestAnimationFrame(step);
}
