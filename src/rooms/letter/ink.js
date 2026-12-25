import { useEffect, useRef, useState } from "react";
import { takeStage } from "../../conductor";
import { prefersReducedMotion, timing } from "../../motion";
import { plainText, writeLetter } from "./words";

const LIFT = 120; // ms for the old words to leave the paper

const dry = { phase: "dry", fields: [] };
const phrasesOf = (letter) => new Map(writeLetter(letter).filter((part) => part.field).map((part) => [part.field, part.text]));
const differing = (from, to) => [...from.keys()].filter((field) => from.get(field) !== to.get(field));

/*
What is written on the paper, a moment behind what has been chosen. While a phrase
is being edited (`held`) the paper waits. Then the old words lift, and the new ones
soak in from the left. The message that is sent never waits for any of this.
*/
export function useInk(letter, held, sheetRef) {
  const [written, setWritten] = useState(letter);
  const [ink, setInk] = useState(dry);
  const latest = useRef(letter);
  latest.current = letter;
  const wanted = plainText(writeLetter(letter));
  const shown = plainText(writeLetter(written));

  const running = useRef(null);

  useEffect(() => {
    let timer = 0;
    let leave = null;
    // Whatever was still drying is simply dry.
    const cancel = () => { window.clearTimeout(timer); running.current = null; leave?.(); leave = null; };
    const finish = () => { cancel(); setWritten(latest.current); setInk(dry); };

    running.current?.();
    setInk(dry);
    if (held || wanted === shown) return;

    const before = phrasesOf(written);
    const after = phrasesOf(latest.current);
    const old = differing(before, after);
    const fresh = differing(after, before);
    const { top, bottom } = sheetRef.current.getBoundingClientRect();
    const seen = bottom > 0 && top < window.innerHeight;
    if (seen && !prefersReducedMotion()) leave = takeStage("visitor", finish);
    if (!leave) { finish(); return; }
    running.current = cancel;

    const soak = () => {
      setWritten(latest.current);
      setInk({ phase: "soaking", fields: fresh });
      timer = window.setTimeout(finish, timing.settle.duration);
    };
    if (old.length) { setInk({ phase: "lifting", fields: old }); timer = window.setTimeout(soak, LIFT); }
    else soak();
    // `shown` is changed from in here, so it must not start this again.
  }, [wanted, held]);

  useEffect(() => () => running.current?.(), []);

  return { written, ink, settled: wanted === shown };
}
