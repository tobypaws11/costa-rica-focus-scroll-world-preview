import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "../../SiteChrome";
import { farmTime, farmToday } from "../../dates";
import { whatsappLink } from "../../lens";
import { Editor } from "./Editor";
import { useInk } from "./ink";
import { firstDraft, plainText, stillAhead, subjectOf, unbroken, writeLetter } from "./words";
import "./letter.css";

const additions = [
  { field: "tour", label: "Farm tour", value: "10:00" },
  { field: "lunch", label: "Family lunch", value: true },
  { field: "academy", label: "Academy session", value: "workshop" },
  { field: "nights", label: "Guest house", value: 1 },
];

// Kept while the visitor moves between pages, and gone when the site is closed. Who is
// coming and when is the same in every letter; what each page asks for is its own.
const kept = new Map();
let visitors = {};

// The letter's state. A page may start it differently and read or change it too.
export function useLetter(page, start) {
  const [draft, setDraft] = useState(() => ({ ...firstDraft, ...start, ...kept.get(page), ...visitors }));
  const [now, setNow] = useState({ today: "", time: "" });

  // Read again as the farm's day goes on, and when the visitor comes back to the page.
  useEffect(() => {
    const read = () => setNow((was) => {
      const today = farmToday();
      const time = farmTime();
      return was.today === today && was.time === time ? was : { today, time };
    });
    read();
    const timer = window.setInterval(read, 20000);
    document.addEventListener("visibilitychange", read);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", read); };
  }, []);

  const letter = stillAhead(draft, now);
  const change = (patch) => {
    const next = stillAhead({ ...letter, ...patch }, now);
    const { guests, date, name, ...wishes } = next;
    visitors = { guests, date, name };
    kept.set(page, wishes);
    setDraft(next);
  };
  return { letter, today: now.today, time: now.time, change };
}

// Inline text that can be pressed. A real <button> cannot wrap across lines, and
// "Wednesday 15 September 2027" has to on a phone.
function Phrase({ part, open, ink, onOpen }) {
  return (
    <span
      role="button"
      tabIndex={0}
      className={`letter-phrase${part.text.length < 19 ? " is-short" : part.text.length < 24 ? " is-mid" : ""}`}
      data-field={part.field}
      data-ink={ink}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={`${part.text}. Change`}
      onClick={(event) => onOpen(part.field, event.currentTarget)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onOpen(part.field, event.currentTarget);
      }}
    >
      {unbroken(part.text)}
    </span>
  );
}

/*
A phrase that wraps is several boxes with ordinary paper between them. A press
that lands just beside one, or in the gap of a wrapped phrase, still opens it.
*/
const REACH = 14;
function phraseNear(text, x, y) {
  const gap = (box) => Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
  let best = null;
  for (const phrase of text.querySelectorAll(".letter-phrase")) {
    const boxes = [...phrase.getClientRects()];
    const near = Math.min(...boxes.map(gap));
    const inside = boxes.length > 1 && gap(phrase.getBoundingClientRect()) === 0;
    if ((near <= REACH || inside) && (!best || near < best.near)) best = { phrase, near };
  }
  return best?.phrase;
}

const Plus = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>;

export function LetterSheet({ letter, today, time, change, sheetRef }) {
  const [editing, setEditing] = useState(null);
  const [said, setSaid] = useState("");
  const ownRef = useRef(null);
  const ref = sheetRef ?? ownRef;
  const focusNext = useRef("");
  const first = useRef(true);

  const [sent, setSent] = useState(null);

  const text = useMemo(() => plainText(writeLetter(letter)), [letter]);
  const { written, ink, settled } = useInk(letter, Boolean(editing), ref);
  const parts = useMemo(() => writeLetter(written), [written]);
  const mail = `mailto:coffee@montanoa.com?subject=${encodeURIComponent(subjectOf(letter))}&body=${encodeURIComponent(text)}`;
  const missing = additions.filter((item) => !letter[item.field]);

  // Whether the visitor is working by hand or by keyboard, which decides the focus box.
  // Typing a name is not steering: a phone's own keyboard does that too.
  useEffect(() => {
    const sheet = ref.current;
    const hand = () => { sheet.dataset.hand = ""; };
    const keys = (event) => { if (event.key === "Tab" || !event.target.closest?.(".editor-name")) delete sheet.dataset.hand; };
    window.addEventListener("pointerdown", hand, true);
    window.addEventListener("keydown", keys, true);
    return () => { window.removeEventListener("pointerdown", hand, true); window.removeEventListener("keydown", keys, true); };
  }, [ref]);

  // Changes are read out; the letter's first state is not.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (settled && !editing) setSaid(text);
  }, [text, settled, editing]);

  const open = (field, anchor) => { if (today) setEditing({ field, anchor }); };
  const close = () => { if (editing) { focusNext.current = editing.field; setEditing(null); } };
  const openNear = (event) => {
    if (event.target.closest(".letter-phrase") || !window.getSelection().isCollapsed) return;
    const phrase = phraseNear(event.currentTarget, event.clientX, event.clientY);
    if (phrase) open(phrase.dataset.field, phrase);
  };
  const add = (item) => { focusNext.current = item.field; change({ [item.field]: item.value }); };

  // Focus follows the phrase, or the place it was added from once it is gone.
  useEffect(() => {
    const field = focusNext.current;
    if (!field || editing || !settled) return;
    focusNext.current = "";
    (ref.current.querySelector(`[data-field="${field}"]`) ?? ref.current.querySelector(`[data-add="${field}"]`))?.focus({ preventScroll: true });
  }, [settled, editing, ref]);

  return (
    <>
      <div className="letter-sheet" ref={ref} data-folded={sent ? "" : undefined}>
        <p className="letter-text" onClick={openNear}>
          {parts.map((part, index) => (part.field
            ? <Phrase key={part.field} part={part} open={editing?.field === part.field} ink={ink.fields.includes(part.field) ? ink.phase : undefined} onOpen={open} />
            : <span key={index}>{part.text}</span>))}
        </p>

        <div className="letter-add" role="group" aria-label="Add to the letter">
          {missing.map((item) => (
            <button type="button" key={item.field} data-add={item.field} onClick={() => add(item)}><Plus />{item.label}</button>
          ))}
          {letter.name.trim() ? null : (
            <button type="button" data-add="name" onClick={(event) => open("name", event.currentTarget)}><Plus />Your name</button>
          )}
        </div>

        <div className="letter-send">
          <a className="letter-whatsapp" href={whatsappLink(text)} target="_blank" rel="noopener noreferrer" onClick={() => setSent({ text, by: "Opened in WhatsApp" })}>Open in WhatsApp <ArrowUpRight /></a>
          <a className="letter-mail" href={mail} onClick={() => setSent({ text, by: "Opened in your email" })}>Send by email</a>
          <p>{sent?.text === text ? `${sent.by}. Nothing is booked until you send it and the family replies.` : "Nothing is booked until the family replies."}</p>
        </div>
        <p className="visually-hidden" role="status">{said}</p>
      </div>
      {editing ? <Editor field={editing.field} anchor={editing.anchor} draft={letter} today={today} time={time} onChange={change} onClose={close} /> : null}
    </>
  );
}
