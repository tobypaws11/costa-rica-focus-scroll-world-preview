import { useEffect, useLayoutEffect, useRef } from "react";
import { Calendar } from "./Calendar";
import { addDays } from "../../dates";
import { MAX_GUESTS, MAX_NIGHTS, sessions, tourCaution, tours, toursLeft } from "./words";

const titles = {
  guests: "How many of you?",
  date: "Which day?",
  tour: "Which tour?",
  lunch: "The family lunch",
  academy: "Which session?",
  nights: "How many nights?",
  name: "Your name",
};

function Count({ value, max, unit, onChange }) {
  return (
    <div className="editor-count" role="group" aria-label={unit}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={`Fewer ${unit}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`More ${unit}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
      </button>
    </div>
  );
}

function Choice({ name, options, value, onChange }) {
  return (
    <div className="editor-choice" role="radiogroup" aria-label={titles[name]}>
      {options.map((option) => (
        <label key={option.id} data-off={option.off ? "" : undefined}>
          <input type="radio" name={name} disabled={option.off} checked={value === option.id} onChange={() => onChange(option.id)} />
          <span>{option.label}{option.off ? <small>Already started today</small> : null}</span>
        </label>
      ))}
    </div>
  );
}

/*
One dialog edits every phrase. The browser's own modal dialog holds the focus and
answers Escape. On a phone it is a sheet at the bottom of the screen; on a larger
screen it opens under the phrase that was pressed.
*/
export function Editor({ field, anchor, draft, today, time, onChange, onClose }) {
  const ref = useRef(null);
  const set = (value) => onChange({ [field]: value });

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    // Start on the title, so nothing looks chosen; the name field opens the keyboard.
    (dialog.querySelector(".editor-name") ?? dialog.querySelector("h2")).focus({ preventScroll: true });
    const phone = window.matchMedia("(max-width: 860px)");
    const place = () => {
      if (phone.matches) { dialog.style.left = ""; dialog.style.top = ""; return; }
      if (!anchor?.isConnected) return;
      const rect = [...anchor.getClientRects()].at(-1);
      const { offsetWidth: width, offsetHeight: height } = dialog;
      const left = Math.max(12, Math.min(rect.left, document.documentElement.clientWidth - width - 24));
      // Under the phrase, but never past the foot of the letter or of the window.
      const sheet = anchor.closest(".letter-sheet").getBoundingClientRect();
      const foot = Math.min(sheet.bottom, window.innerHeight) - 12;
      const top = Math.max(12, Math.min(rect.bottom + 8, foot - height));
      dialog.style.left = `${left}px`;
      dialog.style.top = `${top}px`;
    };
    place();
    // A note or a longer month changes its height; the page can still scroll behind it.
    const size = new ResizeObserver(place);
    size.observe(dialog);
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      size.disconnect();
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      dialog.close();
    };
  }, [anchor]);

  // Every way out goes through the browser's own close, so none can leave it half shut.
  const shut = () => ref.current.close();

  // Keep the sheet above the on-screen keyboard; iOS does not resize the page for it.
  useEffect(() => {
    const view = window.visualViewport;
    if (field !== "name" || !view) return undefined;
    const lift = () => ref.current?.style.setProperty("--keyboard", `${Math.max(0, window.innerHeight - view.height - view.offsetTop)}px`);
    lift();
    view.addEventListener("resize", lift);
    view.addEventListener("scroll", lift);
    return () => { view.removeEventListener("resize", lift); view.removeEventListener("scroll", lift); };
  }, [field]);

  const remove = { tour: "", lunch: false, academy: "", nights: 0 };
  const caution = tourCaution(draft.date, draft.tour);
  const left = toursLeft(time);
  const finished = Boolean(draft.tour) && !left.length;

  return (
    <dialog
      ref={ref}
      className="editor"
      aria-labelledby="editor-title"
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) shut(); }}
    >
      <form className="editor-body" onSubmit={(event) => { event.preventDefault(); shut(); }}>
        <div className="editor-title">
          <h2 id="editor-title" tabIndex={-1}>{titles[field]}</h2>
          {field === "date" && draft.date ? <button type="button" onClick={() => { set(""); shut(); }}>No day yet</button> : null}
        </div>

        {field === "guests" ? (
          <>
            <Count value={draft.guests} max={MAX_GUESTS} unit="people" onChange={set} />
            <p className="editor-note" role="status">
              {draft.guests >= MAX_GUESTS ? `More than ${MAX_GUESTS}? Write the number in WhatsApp before you send. The family plans larger private groups with you.` : ""}
            </p>
          </>
        ) : null}

        {field === "date" ? (
          <Calendar value={draft.date} today={today} first={finished ? addDays(today, 1) : today} onChange={(iso) => { set(iso); shut(); }} />
        ) : null}

        {field === "tour" ? (
          <>
            <Choice name="tour" options={tours.map((tour) => ({ ...tour, off: draft.date === today && !left.includes(tour) }))} value={draft.tour} onChange={set} />
            <p className="editor-note" role="status">{caution ? `${caution} tours are by prior request. Your letter says so.` : ""}</p>
          </>
        ) : null}

        {field === "lunch" ? <p className="editor-note">Homemade and locally sourced. Ask for it in advance.</p> : null}
        {field === "academy" ? <Choice name="academy" options={sessions} value={draft.academy} onChange={set} /> : null}
        {field === "nights" ? <Count value={draft.nights || 1} max={MAX_NIGHTS} unit="nights" onChange={set} /> : null}

        {field === "name" ? (
          <input className="editor-name" type="text" autoComplete="name" autoCapitalize="words" enterKeyHint="done" maxLength={80} aria-labelledby="editor-title" value={draft.name} onChange={(event) => set(event.target.value)} />
        ) : null}

        <div className="editor-actions">
          {field in remove ? <button type="button" onClick={() => { set(remove[field]); shut(); }}>Leave it out</button> : null}
          {field === "date" ? <p className="editor-note">Tours run Monday to Friday and Saturday morning. Other times are by prior request.{finished ? " Today’s have already started." : ""}</p> : null}
          <button type="submit" className="editor-done">Done</button>
        </div>
      </form>
    </dialog>
  );
}
