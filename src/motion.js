// The site's few timings. The same values are named in src/styles.css.
export const timing = {
  settle: { duration: 420, easing: "cubic-bezier(0.22, 0.8, 0.2, 1)" },
  travel: { duration: 620, easing: "cubic-bezier(0.6, 0, 0.16, 1)" },
  expose: { duration: 1200, easing: "cubic-bezier(0.4, 0, 0.6, 1)" },
};

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function motionScrollBehavior() {
  return prefersReducedMotion() ? "auto" : "smooth";
}
