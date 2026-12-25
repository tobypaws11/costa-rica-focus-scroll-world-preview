import { useImperativeHandle, useRef } from "react";
import { ArrowUpRight } from "./SiteChrome";
import { opening } from "./media";
import { ridgeFps, ridgeStart, ridges } from "./ridges";
import { Link } from "./router";

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const easeOut = (value) => 1 - (1 - value) ** 3;
const mix = (a, b, share) => a + (b - a) * share;

// Seconds into the film: the name starts to rise with first light and has
// arrived before the real drone footage takes over.
const riseFrom = 6.5;
const riseTo = 9.1;

/*
Words that live inside the opening film. The name rises behind the mountains:
`ridges` holds the skyline traced from the footage, and everything below it is
clipped away, so the letters are truly occluded by the land in front of them.
*/
export default function Descent({ ref, landed, focal, mobileFocal }) {
  const skyRef = useRef(null);
  const nameRef = useRef(null);
  const shadeRef = useRef(null);

  useImperativeHandle(ref, () => ({
    draw(time) {
      const sky = skyRef.current;
      const name = nameRef.current;
      if (!sky || !name) return;
      const visible = time > riseFrom;
      sky.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;

      const mobile = matchMedia("(max-width: 860px), (pointer: coarse)").matches;
      const { aspect, keys } = mobile ? ridges.mobile : ridges.desktop;
      const [focalX, focalY] = (mobile ? mobileFocal : focal).split(" ").map((part) => parseFloat(part) / 100);
      const width = sky.clientWidth;
      const height = sky.clientHeight;
      // The same arithmetic as object-fit: cover, so the skyline lands on the picture.
      const filmWidth = Math.max(width, height * aspect);
      const filmHeight = filmWidth / aspect;
      const left = (width - filmWidth) * focalX;
      const top = (height - filmHeight) * focalY;

      const position = clamp((time - ridgeStart) * ridgeFps, 0, keys.length - 1);
      const before = Math.floor(position);
      const after = Math.min(keys.length - 1, before + 1);
      const skyline = keys[before].map((y, index) => mix(y, keys[after][index], position - before));
      const points = skyline.map((y, index) => (
        `${(left + (index / (skyline.length - 1)) * filmWidth).toFixed(1)}px ${(top + y * filmHeight).toFixed(1)}px`
      ));
      sky.style.clipPath = `polygon(0 0, 100% 0, 100% ${points.at(-1).split(" ")[1]}, ${points.reverse().join(", ")}, 0 ${points.at(-1).split(" ")[1]})`;

      const final = keys.at(-1);
      const level = final.reduce((sum, y) => sum + y, 0) / final.length;
      const rest = top + level * filmHeight;
      const size = name.offsetHeight;
      shadeRef.current?.style.setProperty("--horizon", `${(rest + size * 0.16).toFixed(0)}px`);
      const rise = easeOut(clamp((time - riseFrom) / (riseTo - riseFrom)));
      name.style.transform = `translate3d(-50%, ${(rest - size * mix(0.1, 0.8, rise)).toFixed(1)}px, 0)`;
    },
  }), [focal, mobileFocal]);

  return (
    <>
      <div className="descent-shade" ref={shadeRef} aria-hidden="true" />
      <div className="descent-sky" ref={skyRef} aria-hidden="true">
        <span className="descent-name" ref={nameRef}>Montanoa</span>
      </div>
      <p className="descent-night">Inside every cherry, <br />a mountain.</p>
      <div className={`descent-landing${landed ? " is-landed" : ""}`} inert={!landed}>
        <p>{opening.arrival}</p>
        <div>
          <Link className="action action-primary" to="/visit">Plan a visit</Link>
          <Link className="chapter-link" to="/farm">Read the farm story <ArrowUpRight /></Link>
        </div>
      </div>
    </>
  );
}
