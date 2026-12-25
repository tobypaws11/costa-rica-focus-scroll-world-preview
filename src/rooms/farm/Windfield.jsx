import { useEffect, useRef } from "react";
import { takeStage } from "../../conductor";
import { createPainter } from "./wind";

const HOLD = 1500; // ms of full wind after the last scroll
const WAKE = 2.4; // how fast the wind rises, per second
const REST = 2.1; // how fast it dies down, per second
const PACE = 1.9; // phase per second at full wind
const FOLLOW = 13; // how fast the parting follows the hand, per second
const LATE = 120; // ms to wait for a frame before drawing without one

/*
Wind that answers the visitor. Scrolling stirs it, and a hand parts it where the
air is open; behind the trees there is nothing left to part. Left alone it dies down in
under five seconds and the frame loop stops completely, so nothing on the page
moves forever and an idle tab costs nothing.

`getYear` returns 0-15. It is read from the page's own geometry every time the
          drawing is made, so a jump, a resize or a restored scroll position can
          never leave the drawing behind the words.
`stirRef` receives a function that wakes the wind, for controls beside the drawing.
*/
export function Windfield({ scene, getYear, label, stirRef }) {
  const canvasRef = useRef(null);
  const yearRef = useRef(getYear);
  yearRef.current = getYear;

  useEffect(() => {
    const canvas = canvasRef.current;
    const painter = createPainter(canvas, scene);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let late = 0;
    let last = 0;
    let stirred = 0;
    let speed = 0;
    let phase = 0;
    let leave = null;
    const hand = { over: false, left: 0, top: 0, x: 0, y: 0, force: 0, ease: 1 };

    const near = () => {
      const rect = canvas.getBoundingClientRect();
      return rect.bottom > -200 && rect.top < window.innerHeight + 200;
    };

    const paint = () => {
      window.clearTimeout(late);
      late = 0;
      painter.draw(yearRef.current?.() ?? 0, calm.matches ? 0 : phase, calm.matches ? null : hand);
    };

    // The parting trails the hand a little, and settles in about 180 ms.
    const follow = (rect, dt) => {
      const x = hand.left - rect.left;
      const y = hand.top - rect.top;
      const ease = hand.force < 0.01 ? 1 : 1 - Math.exp(-FOLLOW * dt);
      hand.x += (x - hand.x) * ease;
      hand.y += (y - hand.y) * ease;
      hand.ease = ease;
      const goal = hand.over ? painter.openness(hand.x, hand.y, yearRef.current?.() ?? 0) : 0;
      hand.force += (goal - hand.force) * (1 - Math.exp(-FOLLOW * dt));
      const still = Math.abs(goal - hand.force) < 0.01 && Math.hypot(x - hand.x, y - hand.y) < 0.5;
      if (still) hand.force = goal;
      return !still && (hand.over || hand.force > 0);
    };

    const rest = () => { leave?.(); leave = null; };

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      const target = now - stirred < HOLD ? 1 : 0;
      speed += (target - speed) * (1 - Math.exp(-(target ? WAKE : REST) * dt));
      phase += speed * PACE * dt;
      const rect = canvas.getBoundingClientRect();
      const reaching = follow(rect, dt);
      paint();
      if (rect.top < window.innerHeight && rect.bottom > 0) leave ??= takeStage("signature");
      else rest();
      frame = near() && (target || reaching || speed > 0.012) ? requestAnimationFrame(tick) : 0;
      if (!frame) { speed = 0; rest(); }
    };

    const stir = () => {
      // Out of sight still counts once: the section keeps its final state.
      if (calm.matches || !near()) { paint(); return; }
      stirred = performance.now();
      if (!frame) { last = stirred; frame = requestAnimationFrame(tick); }
      if (!late) late = window.setTimeout(paint, LATE);
    };

    // A mouse is a hand while it is over the drawing; a finger, while it is down.
    const reach = (event) => {
      if (event.pointerType !== "mouse" && event.type !== "pointerdown" && !hand.over) return;
      hand.over = true;
      hand.left = event.clientX;
      hand.top = event.clientY;
      stir();
    };
    const withdraw = (event) => {
      if (!hand.over || (event.pointerType === "mouse" && event.type === "pointerup")) return;
      hand.over = false;
      stir();
    };
    const touches = [["pointermove", reach], ["pointerdown", reach], ["pointerup", withdraw], ["pointercancel", withdraw], ["pointerleave", withdraw]];

    const resize = () => { painter.resize(); paint(); };
    const settle = () => { cancelAnimationFrame(frame); frame = 0; speed = 0; phase = 0; hand.over = false; hand.force = 0; rest(); resize(); };
    const sizes = new ResizeObserver(resize);

    resize();
    canvas.dataset.ready = "true";
    stir();
    sizes.observe(canvas);
    if (stirRef) stirRef.current = stir;
    touches.forEach(([name, listen]) => canvas.addEventListener(name, listen, { passive: true }));
    calm.addEventListener("change", settle);
    window.addEventListener("scroll", stir, { passive: true });
    window.addEventListener("resize", stir);
    return () => {
      cancelAnimationFrame(frame);
      rest();
      window.clearTimeout(late);
      sizes.disconnect();
      if (stirRef) stirRef.current = null;
      touches.forEach(([name, listen]) => canvas.removeEventListener(name, listen));
      calm.removeEventListener("change", settle);
      window.removeEventListener("scroll", stir);
      window.removeEventListener("resize", stir);
      delete canvas.dataset.ready;
    };
  }, [scene, stirRef]);

  return (
    <div className="windfield" role="img" aria-label={label}>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
