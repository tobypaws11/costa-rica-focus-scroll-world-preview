import { useEffect, useRef, useState } from "react";
import { takeStage } from "../../conductor";
import { whatsappLink } from "../../lens";
import { prefersReducedMotion } from "../../motion";
import { ArrowUpRight } from "../../SiteChrome";
import { createCherry, processes } from "./cherry";
import { lots, processNotes } from "./lots";

const OPEN = 1200; // ms for the cherry to go from one process to another
const names = Object.keys(processes);
const ease = (v) => v * v * (3 - 2 * v);

// Moves only when a coffee is chosen, and once as it first comes into view, when
// the whole fruit opens. Then it stops.
function Cherry({ process }) {
  const canvasRef = useRef(null);
  const turnRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const cherry = createCherry(canvas);
    let now = prefersReducedMotion() ? { ...processes[canvas.dataset.process] } : { skin: 1, vessel: 0 };
    let frame = 0;
    let leave = null;
    let seen = prefersReducedMotion();

    const stop = () => { cancelAnimationFrame(frame); frame = 0; leave?.(); leave = null; };
    const finish = () => { stop(); now = { ...processes[canvas.dataset.process] }; cherry.draw(now); };

    turnRef.current = (kind = "visitor") => {
      const to = processes[canvas.dataset.process];
      if (now.skin === to.skin && now.vessel === to.vessel) return;
      if (!seen && kind === "visitor") seen = true;
      if (prefersReducedMotion()) { finish(); return; }
      stop();
      leave = takeStage(kind, finish);
      if (!leave) { finish(); return; }
      const from = { ...now };
      let start = 0;
      const step = (time) => {
        start ||= time;
        const part = ease(Math.min(1, (time - start) / OPEN));
        now = { skin: from.skin + (to.skin - from.skin) * part, vessel: from.vessel + (to.vessel - from.vessel) * part };
        cherry.draw(now);
        if (part < 1) frame = requestAnimationFrame(step);
        else finish();
      };
      frame = requestAnimationFrame(step);
    };

    const resize = () => { cherry.resize(); cherry.draw(now); };
    const sizes = new ResizeObserver(resize);
    const arrival = new IntersectionObserver(([entry]) => {
      if (seen || !entry.isIntersecting) return;
      seen = true;
      arrival.disconnect();
      turnRef.current("signature");
    }, { threshold: 0.6 });
    resize();
    sizes.observe(canvas);
    arrival.observe(canvas);
    return () => { stop(); sizes.disconnect(); arrival.disconnect(); turnRef.current = null; };
  }, []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    turnRef.current?.();
  }, [process]);

  return <canvas ref={canvasRef} data-process={process} aria-hidden="true" />;
}

export function Tasting() {
  const [chosen, setChosen] = useState(0);
  const [pressed, setPressed] = useState(false);
  const tabs = useRef([]);
  const choose = (index) => { setPressed(true); setChosen(index); };
  const { process } = lots[chosen];

  // The five names under the title, and any link to one coffee, choose it here.
  useEffect(() => {
    const read = () => {
      const index = lots.findIndex((lot) => `#${lot.id}` === window.location.hash);
      if (index >= 0) setChosen(index);
    };
    const press = (event) => {
      const link = event.target.closest?.('a[href^="#"]');
      const index = link ? lots.findIndex((lot) => `#${lot.id}` === link.getAttribute("href")) : -1;
      if (index >= 0) setChosen(index);
    };
    read();
    window.addEventListener("hashchange", read);
    document.addEventListener("click", press);
    return () => { window.removeEventListener("hashchange", read); document.removeEventListener("click", press); };
  }, []);

  const move = (event) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    const next = by ? (chosen + by + lots.length) % lots.length : { Home: 0, End: lots.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    tabs.current[next].focus();
  };

  return (
    <div className="tasting" data-pressed={pressed ? "" : undefined}>
      <div className="tasting-names" role="tablist" aria-label="Coffees" onKeyDown={move}>
        {lots.map((lot, index) => (
          <button key={lot.id} ref={(node) => { tabs.current[index] = node; }} type="button" role="tab" id={`${lot.id}-tab`} aria-controls={`${lot.id}-lot`} aria-selected={index === chosen} tabIndex={index === chosen ? 0 : -1} onClick={(event) => { choose(index); event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" }); }}>
            {lot.short ?? lot.name}<span>{lot.process}</span>
          </button>
        ))}
      </div>

      <figure className="tasting-cherry">
        <Cherry process={process} />
        <figcaption>
          {names.map((name) => {
            const note = processNotes[name];
            return (
              <div key={name} data-process={name} data-shown={name === process ? "" : undefined}>
                <p><strong>{name}.</strong> {note.text}</p>
                {note.time ? <p className="drying"><span data-open={note.open ? "" : undefined} style={{ "--weeks": note.weeks }} aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((week) => <i key={week} />)}</span>{note.time}</p> : null}
              </div>
            );
          })}
        </figcaption>
      </figure>

      {lots.map((lot, index) => (
        <article key={lot.id} className="lot" id={`${lot.id}-lot`} role="tabpanel" aria-labelledby={`${lot.id}-name`} data-chosen={index === chosen ? "" : undefined}>
          <span className="lot-place" id={lot.id} />
          <h3 id={`${lot.id}-name`}>{lot.name}</h3>
          <p className="lot-notes">
            <span className="visually-hidden">Tasting notes: </span>
            {lot.notes.map((note, at) => <span key={note}>{note}{at < lot.notes.length - 1 ? ", " : ""}</span>)}
          </p>
          <dl>
            <div><dt>Producer</dt><dd>{lot.producer}</dd></div>
            <div><dt>Place</dt><dd>{lot.place}</dd></div>
            <div><dt>Variety</dt><dd>{lot.variety}</dd></div>
            <div><dt>Process</dt><dd>{lot.process}</dd></div>
          </dl>
          <a href={whatsappLink(`Hello Montanoa! Is the ${lot.name} (${lot.process.toLowerCase()}) available right now?`)} target="_blank" rel="noopener noreferrer" aria-label={`Ask about ${lot.name} in WhatsApp`}>Ask about this coffee <ArrowUpRight /></a>
        </article>
      ))}
    </div>
  );
}
