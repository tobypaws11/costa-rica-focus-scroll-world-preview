import { useEffect, useRef, useState } from "react";
import { motionScrollBehavior } from "../../motion";
import { ResponsiveImage } from "../../ResponsiveImage";
import { steps } from "./lots";

// Where each picture rests against the left edge.
const stopsOf = (rail) => {
  const inset = parseFloat(getComputedStyle(rail).paddingLeft);
  const end = rail.scrollWidth - rail.clientWidth;
  return [...rail.children].map((step) => Math.min(end, step.offsetLeft - rail.offsetLeft - inset));
};

// An ordinary sideways scroller that a mouse can also pull by hand, and an
// ordinary list on a phone. The seven names go to each picture in one press.
export function SeedToCup() {
  const railRef = useRef(null);
  const pressedRef = useRef(-1);
  const [here, setHere] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    let hold = null;

    const read = () => {
      const stops = stopsOf(rail);
      // Near the end several pictures share the last stop: the one pressed is meant, or the last.
      const pressed = pressedRef.current;
      if (pressed >= 0 && Math.abs(stops[pressed] - rail.scrollLeft) < 4) { setHere(pressed); return; }
      const end = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 4;
      setHere(end && rail.scrollLeft > 4 ? steps.length - 1 : Math.max(0, stops.findLastIndex((stop) => stop <= rail.scrollLeft + 40)));
    };
    const take = (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || rail.scrollWidth <= rail.clientWidth) return;
      hold = { x: event.clientX, from: rail.scrollLeft, at: event.timeStamp, last: event.clientX, speed: 0, moved: false };
    };
    const pull = (event) => {
      if (!hold) return;
      const by = event.clientX - hold.x;
      if (!hold.moved && Math.abs(by) < 4) return;
      if (!hold.moved) { hold.moved = true; pressedRef.current = -1; rail.dataset.held = ""; rail.setPointerCapture(event.pointerId); }
      rail.scrollLeft = hold.from - by;
      const time = Math.max(1, event.timeStamp - hold.at);
      hold.speed = hold.speed * 0.6 + ((event.clientX - hold.last) / time) * 0.4;
      hold.last = event.clientX;
      hold.at = event.timeStamp;
    };
    // Let go, it glides to the picture it was heading for.
    const release = (event) => {
      if (!hold) return;
      const { moved, speed, at } = hold;
      hold = null;
      if (!moved) return;
      const aim = rail.scrollLeft - (event.timeStamp - at > 80 ? 0 : speed * 320);
      const left = stopsOf(rail).reduce((best, stop) => (Math.abs(stop - aim) < Math.abs(best - aim) ? stop : best));
      rail.scrollTo({ left, behavior: motionScrollBehavior() });
      delete rail.dataset.held;
    };

    read();
    const listeners = [["scroll", read], ["pointerdown", take], ["pointermove", pull], ["pointerup", release], ["pointercancel", release]];
    listeners.forEach(([name, listen]) => rail.addEventListener(name, listen, { passive: true }));
    window.addEventListener("resize", read);
    return () => {
      listeners.forEach(([name, listen]) => rail.removeEventListener(name, listen));
      window.removeEventListener("resize", read);
    };
  }, []);

  const goTo = (index) => {
    pressedRef.current = index;
    setHere(index);
    railRef.current.scrollTo({ left: stopsOf(railRef.current)[index], behavior: motionScrollBehavior() });
  };

  return (
    <section className="seed" aria-labelledby="seed-title">
      <div className="seed-head">
        <h2 id="seed-title">From seed to cup.</h2>
        <p>Seven moments between a blossom on the farm and the coffee in your hands.</p>
        <div className="seed-names" role="group" aria-label="Go to a step">
          {steps.map((step, index) => <button key={step.label} type="button" aria-current={index === here ? "step" : undefined} onClick={() => goTo(index)}>{step.label}</button>)}
        </div>
      </div>
      <ol className="seed-rail" ref={railRef} tabIndex={0} aria-label="From seed to cup, in seven steps">
        {steps.map((step) => (
          <li key={step.label} style={{ "--share": step.height, "--ratio": step.wide ? 1.7778 : 1.5 }}>
            <ResponsiveImage
              src={`/assets/original/${step.image}.${step.wide ? "jpg" : "jpeg"}`}
              alt={step.alt}
              width={step.wide ? 1920 : 1500}
              height={step.wide ? 1080 : 1000}
              sizes={`(max-width: 860px) 100vw, ${Math.round(step.height * (step.wide ? 1.7778 : 1.5))}vh`}
              draggable="false"
            />
            <h3>{step.label}</h3>
            <p>{step.caption}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
