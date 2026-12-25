import { takeStage } from "./conductor";
import { prefersReducedMotion, timing } from "./motion";
import { between, headerEdge, inSight, placeOf } from "./photograph";

/*
Changing page. When the photograph on this page is the one the next page opens on
(`data-opens="/farm"` here, `data-hero` there), it travels into its new place
while the old page goes dark behind it. Going back returns it. Any other change is
one short passage through dark.
*/
const interruptions = ["wheel", "touchstart", "keydown", "pointerdown"];

export function turnPage(from, to, render) {
  const root = document.documentElement;
  if (!document.startViewTransition || prefersReducedMotion() || document.hidden) { delete root.dataset.arrived; render(); return; }

  const leaving = [...document.querySelectorAll(`main img:is([data-opens="${to}"], [data-hero])`)]
    .filter((image) => image.dataset.opens === to || to === "/")
    .find((image) => inSight(image));
  let from_ = null;
  let ratio = 0;
  let source = "";
  if (leaving) {
    ratio = leaving.naturalWidth / leaving.naturalHeight;
    source = leaving.currentSrc;
    from_ = placeOf(leaving, ratio, headerEdge());
    leaving.style.viewTransitionName = "photograph";
  }

  const leaveStage = takeStage("visitor");
  let carried = null;
  let arriving = null;
  let place = null;

  const transition = document.startViewTransition(() => {
    render();
    delete root.dataset.arrived;
    if (!leaving) return;
    leaving.style.viewTransitionName = "";
    arriving = document.querySelector(to === "/" ? `main img[data-opens="${from}"]` : "main img[data-hero]");
    const box = arriving?.getBoundingClientRect();
    if (!box?.width || box.bottom < 80 || box.top > window.innerHeight - 80) { arriving = null; return; }

    place = placeOf(arriving, ratio);
    root.dataset.arrived = "";
    root.dataset.travelling = "";
    carried = new Image();
    carried.src = source;
    carried.alt = "";
    carried.className = "carried-photograph";
    Object.assign(carried.style, { left: `${place.x}px`, top: `${place.y}px`, width: `${place.width}px`, height: `${place.height}px` });
    document.body.append(carried);
    arriving.style.visibility = "hidden";
    // Until the larger file arrives, the picture that travelled stands in its place.
    if (!arriving.complete || !arriving.naturalWidth) {
      const image = arriving;
      image.style.background = `url("${source}") ${place.x - box.left}px ${place.y - box.top}px / ${place.width}px ${place.height}px no-repeat`;
      image.addEventListener("load", () => { image.style.background = ""; }, { once: true });
    }
  });

  // The visitor never waits for a movement to finish.
  const skip = () => transition.skipTransition();
  transition.ready.then(() => {
    interruptions.forEach((name) => window.addEventListener(name, skip, { once: true, passive: true }));
    if (carried) root.animate(between(from_, place), { ...timing.travel, fill: "both", pseudoElement: "::view-transition-new(photograph)" });
  }).catch(() => {});
  transition.finished.catch(() => {}).then(() => {
    interruptions.forEach((name) => window.removeEventListener(name, skip));
    if (arriving) arriving.style.visibility = "";
    carried?.remove();
    if (carried) delete root.dataset.travelling;
    leaveStage?.();
  });
}
