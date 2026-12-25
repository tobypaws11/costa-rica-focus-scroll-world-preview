import { useEffect, useId, useState } from "react";
import { ArrowUpRight } from "../SiteChrome";
import { addDays, dateProblem, farmToday, longDate, weekdayOf } from "../dates";
import { whatsappLink } from "../lens";
import "./composer.css";

/*
Writes the visitor's first message to the family. Nothing is booked or sent from
the page: the visitor reviews the text and opens it in WhatsApp or email, and the
family confirms availability by reply, exactly as the site already asks.
*/

const experiences = [
  { id: "farm", label: "Farm tour" },
  { id: "academy", label: "Academy" },
  { id: "stay", label: "Stay" },
];

const academyTopics = [
  { id: "course", label: "ICAFE-certified course", phrase: "an ICAFE-certified course" },
  { id: "workshop", label: "Two-hour workshop", phrase: "a two-hour workshop" },
  { id: "online", label: "Online session", phrase: "an online session" },
];

const slots = [
  { id: "morning", label: "10:00–12:00", phrase: "for the 10:00 tour" },
  { id: "afternoon", label: "14:30–16:30", phrase: "for the 14:30 tour" },
];

// Above this the family plans the visit as a private group.
const maxGuests = 16;
const dateWarnings = {
  past: "That day has already passed. Choose today or later. Until then your message leaves the date out.",
  far: "That is more than two years away. Choose an earlier day. Until then your message leaves the date out.",
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function compose({ kind, date, slot, lunch, guests, nights, topic, name }) {
  const day = date;
  const when = day ? ` on ${longDate(day)}` : "";
  const sign = name.trim() ? `\n\n— ${name.trim()}` : "";

  if (kind === "academy") {
    const subject = academyTopics.find((item) => item.id === topic) ?? academyTopics[1];
    return {
      subject: "Montanoa Academy enquiry",
      body: `Hello Montanoa! I'm interested in ${subject.phrase} at Montanoa Academy for ${plural(guests, "participant", "participants")}${day ? `, ideally around ${longDate(day)}` : ""}. Could you share the upcoming dates and details?${sign}`,
    };
  }

  if (kind === "stay") {
    return {
      subject: "Guest house stay",
      body: `Hello Montanoa! We'd love to stay at the guest house${day ? `, arriving ${longDate(day)}` : ""} for ${plural(nights, "night", "nights")}, ${plural(guests, "guest", "guests")}. Could you share availability, rates and arrival details?${sign}`,
    };
  }

  const time = slots.find((item) => item.id === slot) ?? slots[0];
  return {
    subject: "Farm visit reservation",
    body: `Hello Montanoa! We'd like to reserve the seed-to-cup farm visit${when} ${time.phrase}, ${plural(guests, "guest", "guests")}${lunch ? ", with the homemade family lunch" : ""}. Could you confirm availability?${sign}`,
  };
}

function scheduleHint(kind, date, slot) {
  const day = date;
  if (kind !== "farm" || !day) return "Visits run Monday to Saturday by advance reservation.";
  const weekday = weekdayOf(day);
  if (weekday === 0) return "Sunday visits are by prior request, when available.";
  if (weekday === 6 && slot === "afternoon") return "Saturday afternoons are by prior request.";
  return "The family confirms the time by reply.";
}

function Stepper({ idBase, label, value, onChange, min = 1, max = 30, unit, note }) {
  const labelId = `${idBase}-${unit}`;
  return (
    <div className="composer-field">
      <span className="composer-label" id={labelId}>{label}</span>
      <div className="stepper" role="group" aria-labelledby={labelId}>
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Fewer ${unit}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg>
        </button>
        <output aria-live="polite">{value}</output>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`More ${unit}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12" /></svg>
        </button>
      </div>
      {note ? <p className="composer-note" role="status">{value >= max ? note : ""}</p> : null}
    </div>
  );
}

function Segmented({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="composer-field segmented">
      <legend className="composer-label">{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option.id} className={value === option.id ? "is-checked" : undefined}>
            <input type="radio" name={name} value={option.id} checked={value === option.id} onChange={() => onChange(option.id)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function VisitComposer({ id, title, intro, initial = "farm", fixed = false }) {
  const uid = useId().replace(/:/g, "");
  const [kind, setKind] = useState(initial);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("morning");
  const [lunch, setLunch] = useState(false);
  const [guests, setGuests] = useState(2);
  const [nights, setNights] = useState(2);
  const [topic, setTopic] = useState("workshop");
  const [name, setName] = useState("");
  const [today, setToday] = useState(undefined);

  useEffect(() => {
    setToday(farmToday());
  }, []);

  const problem = dateProblem(date, today);
  const usableDate = problem ? "" : date;
  const message = compose({ kind, date: usableDate, slot, lunch, guests, nights, topic, name });
  const mail = `mailto:coffee@montanoa.com?subject=${encodeURIComponent(message.subject)}&body=${encodeURIComponent(message.body)}`;

  return (
    <section className="composer" id={id} aria-labelledby={`${uid}-title`}>
      <div className="composer-head">
        <h2 id={`${uid}-title`}>{title}</h2>
        <p>{intro}</p>
      </div>

      <div className="composer-body">
        <form className="composer-form" onSubmit={(event) => event.preventDefault()}>
          {fixed ? null : (
            <Segmented legend="I'd like to" name={`${uid}-kind`} options={experiences} value={kind} onChange={setKind} />
          )}

          {kind === "academy" ? (
            <Segmented legend="Format" name={`${uid}-topic`} options={academyTopics} value={topic} onChange={setTopic} />
          ) : null}

          <div className="composer-row">
            <div className="composer-field">
              <label className="composer-label" htmlFor={`${uid}-date`}>
                {kind === "stay" ? "Arrival" : kind === "academy" ? "Preferred date (optional)" : "Preferred day"}
              </label>
              <input
                id={`${uid}-date`}
                type="date"
                min={today}
                max={today ? addDays(today, 730) : undefined}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                aria-invalid={problem ? "true" : undefined}
                aria-describedby={`${uid}-date-note`}
              />
              <p className="composer-warning" id={`${uid}-date-note`} role="status">{problem ? dateWarnings[problem] : ""}</p>
            </div>
            <Stepper
              idBase={uid}
              label={kind === "academy" ? "Participants" : "Guests"}
              unit={kind === "academy" ? "participants" : "guests"}
              value={guests}
              onChange={setGuests}
              max={maxGuests}
              note={`More than ${maxGuests}? Add the number before you send, and the family will plan it with you.`}
            />
            {kind === "stay" ? <Stepper idBase={uid} label="Nights" unit="nights" value={nights} onChange={setNights} max={21} /> : null}
          </div>

          {kind === "farm" ? (
            <>
              <Segmented legend="Tour" name={`${uid}-slot`} options={slots} value={slot} onChange={setSlot} />
              <label className="composer-check">
                <input type="checkbox" checked={lunch} onChange={(event) => setLunch(event.target.checked)} />
                <span className="composer-box" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
                <span>Add the homemade, locally sourced family lunch</span>
              </label>
              <p className="composer-hint" aria-live="polite">{scheduleHint(kind, usableDate, slot)}</p>
            </>
          ) : null}

          <div className="composer-field">
            <label className="composer-label" htmlFor={`${uid}-name`}>Your name (optional)</label>
            <input id={`${uid}-name`} type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
        </form>

        <aside className="composer-letter" aria-label="Your message">
          <p className="composer-letter-label">Your message</p>
          <p className="composer-letter-body" aria-live="polite">{message.body}</p>
          <div className="composer-actions">
            <a className="action action-primary" href={whatsappLink(message.body)} target="_blank" rel="noopener noreferrer">
              Open in WhatsApp <ArrowUpRight />
            </a>
            <a className="action action-secondary" href={mail}>Send by email</a>
          </div>
          <p className="composer-fineprint">Nothing is booked until the family replies to confirm.</p>
        </aside>
      </div>
    </section>
  );
}
