import { useEffect, useLayoutEffect, useRef } from "react";
import { takeStage } from "../conductor";
import { prefersReducedMotion, timing } from "../motion";
import { between, headerEdge, inSight, placeOf, samePhotograph } from "../photograph";
import { responsiveSource } from "../ResponsiveImage";

function Chevron({ direction = "right" }) {
  return (
    <svg className={`chevron chevron-${direction}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

// The same photograph on the page behind, when it is in view.
const onThePage = (src) => [...document.querySelectorAll("main button > img")]
  .find((image) => samePhotograph(image, responsiveSource(src).src) && inSight(image)) ?? null;

/*
A quiet viewer for galleries: native <dialog> for focus containment and Escape,
arrow keys and swipes to move through the set, focus returned on close.

The photograph is lifted from its place on the page and laid back when the viewer
closes. If its place is out of view, the room simply comes up again.
*/
export function Lightbox({ images, index, onClose, onStep }) {
  const dialogRef = useRef(null);
  const pointer = useRef(null);
  const swiped = useRef(false);
  const image = index === null ? null : images[index];

  const photoRef = useRef(null);
  const flight = useRef(null);
  const leaveStage = useRef(null);

  // Ends any movement where it stands and gives the page its photograph back.
  const land = () => {
    const now = flight.current;
    flight.current = null;
    now?.moves.forEach((move) => move.cancel());
    now?.thumb?.removeAttribute("data-lifted");
    dialogRef.current?.removeAttribute("data-flight");
  };

  // Moves the photograph and the darkness together, `out` of the page or back.
  const fly = (thumb, out, done) => {
    const dialog = dialogRef.current;
    const photo = photoRef.current;
    const ratio = thumb ? thumb.naturalWidth / thumb.naturalHeight : 0;
    const order = (frames) => (out ? frames : [...frames].reverse());
    const moves = [];
    if (thumb) {
      const home = placeOf(photo, ratio);
      moves.push(photo.animate(order(between(placeOf(thumb, ratio, headerEdge()), home)), { ...timing.travel, fill: "both" }));
      thumb.dataset.lifted = "";
      moves.push(dialog.animate(order([{ backgroundColor: "rgb(9 13 11 / 0)" }, { backgroundColor: "rgb(9 13 11)" }]), { ...timing.travel, fill: "both" }));
      const words = { duration: out ? 420 : 120, delay: out ? 200 : 0, easing: "ease-out", fill: "both" };
      dialog.querySelectorAll("figcaption, button").forEach((part) => moves.push(part.animate(order([{ opacity: 0 }, { opacity: 1 }]), words)));
    } else {
      moves.push(dialog.animate(order([{ opacity: 0 }, { opacity: 1 }]), { ...timing.settle, fill: "both" }));
    }
    dialog.dataset.flight = out ? "out" : "back";
    const now = { moves, thumb, out };
    flight.current = now;
    Promise.all(moves.map((move) => move.finished)).then(() => { if (flight.current === now) done(); }, () => {});
  };

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (!image) { if (dialog.open) dialog.close(); return undefined; }
    const photo = photoRef.current;

    if (dialog.open) {
      // The next photograph settles its exposure, as everywhere else.
      land();
      if (!prefersReducedMotion()) photo.animate([{ filter: "brightness(0.62)" }, { filter: "brightness(1)" }], timing.settle);
      return undefined;
    }

    const thumb = onThePage(image.src);
    dialog.showModal();
    // Focus the viewer itself, so a tap does not leave a focus box around Close.
    dialog.focus({ preventScroll: true });
    document.documentElement.dataset.viewing = "true";
    leaveStage.current = takeStage("visitor");
    if (prefersReducedMotion()) return undefined;

    if (thumb && !photo.complete) {
      // Until the larger file arrives, the picture from the page stands in for it.
      const ratio = thumb.naturalWidth / thumb.naturalHeight;
      const room = photo.parentElement;
      const width = Math.min(room.clientWidth, (room.clientHeight - 44) * ratio);
      Object.assign(photo.style, { width: `${width}px`, height: `${width / ratio}px`, background: `url("${thumb.currentSrc}") center / contain no-repeat` });
      const free = () => {
        Object.assign(photo.style, { width: "", height: "", background: "" });
        photo.removeEventListener("load", free);
        window.removeEventListener("resize", free);
      };
      photo.addEventListener("load", free);
      window.addEventListener("resize", free);
    }
    fly(thumb, true, land);
    return undefined;
  }, [image]);

  // The page has its photograph back, and has drawn it, before the viewer goes: a browser
  // reports the close a frame or two late, and the place would stand empty until then.
  const shut = () => {
    flight.current?.thumb?.removeAttribute("data-lifted");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (dialogRef.current?.open) dialogRef.current.close();
    }));
  };

  // Every way out comes through here. The browser's own close still ends it all.
  const putBack = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || flight.current?.out === false) return;
    if (prefersReducedMotion() || dialog.hasAttribute("data-zoomed")) { dialog.close(); return; }
    if (flight.current) {
      // Closed on the way up: it turns round from where it is.
      const now = flight.current;
      now.out = false;
      now.moves.forEach((move) => move.reverse());
      Promise.all(now.moves.map((move) => move.finished)).then(shut, () => {});
      return;
    }
    fly(onThePage(image.src), false, shut);
  };

  const closed = () => {
    land();
    leaveStage.current?.();
    leaveStage.current = null;
    // The first key pressed afterwards brings the focus ring back.
    window.addEventListener("keydown", () => { delete document.documentElement.dataset.pointing; }, { once: true, capture: true });
    onClose();
    // Last, so the page can tell the returning focus from someone arriving by keyboard.
    delete document.documentElement.dataset.viewing;
  };

  useEffect(() => () => {
    land();
    leaveStage.current?.();
    delete document.documentElement.dataset.viewing;
  }, []);

  // Pinched in, the browser's own panning takes over from the swipe.
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return undefined;
    const read = () => dialogRef.current?.toggleAttribute("data-zoomed", view.scale > 1.02);
    view.addEventListener("resize", read);
    return () => view.removeEventListener("resize", read);
  }, []);

  const handleKeyDown = (event) => {
    delete document.documentElement.dataset.pointing;
    if (event.key === "ArrowRight") { event.preventDefault(); onStep(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); onStep(-1); }
  };

  const source = image ? responsiveSource(image.src, 1920) : null;

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      tabIndex={-1}
      style={{ outline: "none" }}
      aria-label="Photograph viewer"
      onCancel={(event) => { event.preventDefault(); putBack(); }}
      onClose={closed}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        if (swiped.current) { swiped.current = false; return; }
        if (event.target === dialogRef.current) putBack();
      }}
      onPointerDown={(event) => {
        document.documentElement.dataset.pointing = "";
        // A second finger is a pinch, not a swipe.
        pointer.current = event.isPrimary && !dialogRef.current.hasAttribute("data-zoomed") ? event.clientX : null;
        swiped.current = false;
      }}
      onPointerCancel={() => { pointer.current = null; }}
      onPointerUp={(event) => {
        if (pointer.current === null) return;
        const delta = event.clientX - pointer.current;
        pointer.current = null;
        if (Math.abs(delta) > 48) {
          swiped.current = true;
          onStep(delta < 0 ? 1 : -1);
        }
      }}
    >
      {image ? (
        <figure className="lightbox-figure">
          <img
            key={image.src}
            ref={photoRef}
            src={source.src}
            srcSet={source.srcSet}
            sizes="100vw"
            alt={image.alt}
            style={{ objectPosition: image.focal ?? "center" }}
          />
          <figcaption>
            <span className="lightbox-count">{index + 1} / {images.length}</span>
            {image.caption ?? image.alt}
          </figcaption>
        </figure>
      ) : null}
      <button className="lightbox-close" type="button" onClick={putBack}>
        Close <i aria-hidden="true"><b /><b /></i>
      </button>
      <button className="lightbox-step lightbox-prev" type="button" onClick={() => onStep(-1)} aria-label="Previous photograph">
        <Chevron direction="left" />
      </button>
      <button className="lightbox-step lightbox-next" type="button" onClick={() => onStep(1)} aria-label="Next photograph">
        <Chevron />
      </button>
    </dialog>
  );
}
