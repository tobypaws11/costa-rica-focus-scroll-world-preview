import { useCallback, useRef, useState } from "react";
import { Lightbox } from "../../features/Lightbox";
import { whatsappLink } from "../../lens";
import { ResponsiveImage } from "../../ResponsiveImage";
import { ArrowUpRight } from "../../SiteChrome";
import { LetterSheet, useLetter } from "../letter/Letter";
import { Room } from "../Room";
import { Prints } from "./Prints";
import { courses, lessons, online, prints, workshops } from "./sessions";
import "./academy-room.css";

// Keeps a hyphenated word on one line. Only for the screen, never for a message.
const unbroken = (text) => text.replaceAll("-", "-\u2060");

// One line of the form: the whole row asks about that session in WhatsApp.
function Row({ name, note, message, children, ...rest }) {
  return (
    <li {...rest}>
      <a className="form-row" href={whatsappLink(message)} target="_blank" rel="noopener noreferrer">
        <span className="row-name">{unbroken(name)}{note ? <small>{note}</small> : null}<span className="visually-hidden">. Ask in WhatsApp</span></span>
        {children}
        <ArrowUpRight />
      </a>
    </li>
  );
}

const photographs = [...lessons, ...prints];

// The list, and beside it the table where the prints are laid.
function Workshops({ onOpen, raised, children }) {
  const [laid, setLaid] = useState(-1);
  return (
    <div className="workshops">
      <div className="workshops-words">
        {children}
        <ol>
          {workshops.map(({ name, note, image }) => (
            <Row
              key={name}
              name={name}
              note={note}
              message={`Hello Montanoa! I'm interested in the workshop “${name}”. Which dates are coming up, and what is the price?`}
              data-active={(laid >= 0 && image === prints[laid].src) || undefined}
            />
          ))}
        </ol>
      </div>
      <Prints onOpen={onOpen} onLaid={setLaid} raised={raised} />
    </div>
  );
}

export default function AcademyRoom({ pathname }) {
  const [open, setOpen] = useState(null);
  const trigger = useRef(null);
  const letter = useLetter("academy", { tour: "", lunch: false, academy: "workshop" });
  const step = useCallback((by) => setOpen((now) => (now === null ? now : (now + by + photographs.length) % photographs.length)), []);
  const close = useCallback(() => { setOpen(null); trigger.current?.focus({ preventScroll: true }); }, []);

  const lesson = (index, sizes, expose) => {
    const { src, alt, caption } = lessons[index];
    return (
      <figure className="lesson">
        <button type="button" aria-label={`View larger: ${caption}`} onClick={(event) => { trigger.current = event.currentTarget; setOpen(index); }}>
          <ResponsiveImage src={src} alt={alt} width="1500" height="1000" sizes={sizes} data-expose={expose} />
        </button>
        <figcaption>{caption}</figcaption>
      </figure>
    );
  };

  return (
    <Room name="academy" pathname={pathname}>
      <section className="class" aria-labelledby="academy-title">
        <h1 id="academy-title" tabIndex={-1}>Knowledge makes the cup complete.</h1>
        <p>Montanoa Academy connects specialty coffee to every hand that grows, sources, roasts, brews and values it.</p>
        {/* `sizes` must match the preload in scripts/prerender-routes.mjs */}
        <ResponsiveImage src="/assets/original/academy-0337.jpeg" alt="Wilfredy Leitón teaching a coffee tasting session at Montanoa Academy" width="2048" height="1365" sizes="(max-width: 860px) 125vw, 72vw" loading="eager" fetchPriority="high" data-hero="" />
        <nav aria-label="Academy sessions">
          <a href="#courses"><strong>3 certified courses</strong><span>20 hours each</span></a>
          <a href="#workshops"><strong>{workshops.length} workshops</strong><span>Two hours each</span></a>
          <a href="#online"><strong>2 online sessions</strong><span>One hour each</span></a>
        </nav>
      </section>

      <section className="motto" aria-labelledby="motto-title">
        <h2 id="motto-title">Every answer should lead to a better question.</h2>
        <div>
          <p>When learning something about coffee creates a new question, you are on the right path. If we meet, Montanoa’s goal is that you learn something from the family, and that they learn something from you.</p>
          <p>Understanding specialty coffee makes the value behind it visible. When a well-produced, responsibly sourced, carefully roasted and properly brewed coffee reaches someone who values it, the cup becomes a relationship between every hand in the chain.</p>
        </div>
        {lesson(0, "(max-width: 860px) 125vw, 100vw", "")}
      </section>

      <section className="form is-linen" id="courses" aria-labelledby="courses-title">
        <div className="form-head">
          <h2 id="courses-title">ICAFE-certified courses.</h2>
          <p>20 hours each, certified by the Instituto del Café de Costa Rica. Choose one to ask for its next dates.</p>
        </div>
        <ol className="courses-list">
          {courses.map(({ name, image, alt }) => (
            <Row key={name} name={name} message={`Hello Montanoa! I'd like the upcoming dates and the price for the ICAFE-certified course “${name} — 20 hours”.`}>
              <ResponsiveImage className="row-photo" src={image} alt={alt} width="1500" height="1000" sizes="(max-width: 860px) 100vw, 27vw" />
            </Row>
          ))}
        </ol>
      </section>

      <section className="form is-linen" id="workshops" aria-labelledby="workshops-title">
        <Workshops raised={open === null ? -1 : open - lessons.length} onOpen={(index, button) => { trigger.current = button; setOpen(lessons.length + index); }}>
          <div className="workshops-head">
            <h2 id="workshops-title">Two-hour workshops.</h2>
            <p>Focused sessions that turn one part of coffee craft into something you can understand and practice.</p>
          </div>
        </Workshops>
      </section>

      <section className="form is-linen" id="online" aria-labelledby="online-title">
        <div className="form-head">
          <h2 id="online-title">{unbroken("Online, one-hour sessions.")}</h2>
          <p>Continue learning wherever you make coffee.</p>
        </div>
        <ul>{online.map((name) => <Row key={name} name={name} message={`Hello Montanoa! I'm interested in the online session “${name}”. Which times are possible, and what is the price?`} />)}</ul>
      </section>

      <section className="enquire" id="enquire" aria-labelledby="enquire-title">
        <div>
          <h2 id="enquire-title">Find the right Academy session.</h2>
          <p>Coming to Monteverde? Ask the family about current dates, and add a tour, a lunch or a night on the farm.</p>
        </div>
        <LetterSheet {...letter} />
      </section>
      <Lightbox images={photographs} index={open} onClose={close} onStep={step} />
    </Room>
  );
}
