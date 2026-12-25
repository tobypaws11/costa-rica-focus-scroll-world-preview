import { useEffect } from "react";
import { takeStage, whenStageFrees } from "./conductor";
import { prefersReducedMotion, timing } from "./motion";

/*
A photograph marked `data-expose` settles from slightly dark to true as it comes
into view. Only one is ever dark, and it is only darkened while out of sight, so
a photograph is never seen to dim. Without script every photograph is simply true.
*/
function watchExposures() {
  const photographs = new Set(document.querySelectorAll("img[data-expose]"));
  if (!photographs.size || prefersReducedMotion()) return undefined;
  let held = null;
  let leave = null;
  let timer = 0;

  const release = (finished) => {
    window.clearTimeout(timer);
    if (!held) return;
    if (finished) { photographs.delete(held); observers.forEach((observer) => observer.unobserve(held)); }
    delete held.dataset.exposure;
    held = null;
    const done = leave;
    leave = null;
    done?.();
  };

  const settle = () => {
    const image = held;
    image.dataset.exposure = "settling";
    timer = window.setTimeout(() => release(true), timing.expose.duration);
  };

  const look = () => {
    const view = window.innerHeight;
    if (held) {
      if (held.dataset.exposure === "settling") return;
      const { top, bottom, height } = held.getBoundingClientRect();
      const seen = Math.min(bottom, view) - Math.max(top, 0);
      if (seen > Math.min(height, view) * 0.35 && held.complete) settle();
      else if (top >= view * 1.5 || bottom <= 0) release(false);
      if (held) return;
    }
    for (const image of photographs) {
      const { top } = image.getBoundingClientRect();
      if (top >= view && top < view * 1.5) {
        leave = takeStage("ambient", () => release(false));
        if (leave) { held = image; image.dataset.exposure = "held"; }
        return;
      }
    }
  };

  // One watches photographs approach, the other how much of them can be seen.
  const observers = [
    new IntersectionObserver(look, { rootMargin: "50% 0px" }),
    new IntersectionObserver(look, { threshold: Array.from({ length: 21 }, (_, step) => step / 20) }),
  ];
  // A page can ask for a photograph to settle once more, the next time it is reached.
  const all = [...photographs];
  const again = ({ currentTarget: image }) => {
    if (photographs.has(image)) return;
    photographs.add(image);
    observers.forEach((observer) => observer.observe(image));
  };
  all.forEach((image) => { observers.forEach((observer) => observer.observe(image)); image.addEventListener("load", look); image.addEventListener("settle-again", again); });
  const stopWaiting = whenStageFrees(look);
  return () => {
    observers.forEach((observer) => observer.disconnect());
    all.forEach((image) => { image.removeEventListener("load", look); image.removeEventListener("settle-again", again); });
    stopWaiting();
    release(false);
  };
}

export function useExposures(pathname) {
  useEffect(watchExposures, [pathname]);
}
