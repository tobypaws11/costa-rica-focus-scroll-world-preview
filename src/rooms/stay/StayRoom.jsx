import { useCallback, useRef, useState } from "react";
import { ResponsiveImage } from "../../ResponsiveImage";
import { Lightbox } from "../../features/Lightbox";
import { LetterSheet, useLetter } from "../letter/Letter";
import { Room } from "../Room";
import { Light } from "./Light";
import { details, order, photos } from "./night";
import "./stay-room.css";

const viewer = order.map((key) => photos[key]);

function Shot({ id, sizes, onOpen, eager, light, at, small, className = "" }) {
  const { src, alt, caption, ratio } = photos[id];
  return (
    <figure className={`shot ${className}`} style={{ "--ratio": ratio }} data-light={light} data-at={at}>
      <button type="button" onClick={(event) => onOpen(id, event.currentTarget)} aria-label={`View larger: ${caption}`}>
        <ResponsiveImage src={src} alt={alt} sizes={sizes} width={Math.round(ratio * 1000)} height="1000" {...(eager ? { loading: "eager", fetchPriority: "high", "data-hero": "" } : null)} />
      </button>
      {small ? null : <figcaption>{caption}</figcaption>}
    </figure>
  );
}

// The hour comes from the photograph it stands beside.
function Hour({ of }) {
  return <p className="hour"><time>{photos[of].time}</time></p>;
}

export default function StayRoom({ pathname }) {
  const [open, setOpen] = useState(null);
  const trigger = useRef(null);
  const letter = useLetter({ tour: "", lunch: false, nights: 2 });

  const show = (id, button) => { trigger.current = button; setOpen(order.indexOf(id)); };
  const step = useCallback((by) => setOpen((now) => (now === null ? now : (now + by + order.length) % order.length)), []);
  const close = useCallback(() => { setOpen(null); trigger.current?.focus({ preventScroll: true }); }, []);

  return (
    <Room name="stay" pathname={pathname}>
      <section className="cover" aria-labelledby="stay-title">
        <div className="cover-words">
          <h1 id="stay-title" tabIndex={-1}>Your nature retreat begins at the farm.</h1>
          <p>A small, comfortable guest house tucked into a Monteverde hillside, surrounded by the biodiversity that makes this place extraordinary.</p>
          <p className="cover-note">The hours on this page are when the photographs were taken, over one evening and the next morning in April 2023.</p>
        </div>
        {/* `sizes` must match the preload in scripts/prerender-routes.mjs */}
        <Shot id="balcony" sizes="(max-width: 860px) 120vw, 62vw" onOpen={show} eager />
      </section>

      <Light>
        <section className="light-part" aria-labelledby="rest-title">
          <div className="light-words" data-light="room-words">
            <Hour of="room" />
            <h2 id="rest-title">The rest</h2>
            <p>A comfortable mattress and a quiet hillside setting for a good night’s sleep.</p>
          </div>
          <Shot id="room" light="room" at={0.1} sizes="(max-width: 860px) 160vw, 100vw" onOpen={show} />
        </section>
        <section className="light-part" aria-labelledby="view-title">
          <div className="light-words" data-light="view-words">
            <div data-light="view-hour"><Hour of="rail" /></div>
            <h2 id="view-title">The view</h2>
            <p>A wide front window opens toward sunsets, surrounding cloud-forest mountains and the distant Gulf of Nicoya.</p>
          </div>
          <Shot id="rail" light="rail" at={0.95} sizes="(max-width: 860px) 160vw, 100vw" onOpen={show} />
          <Shot id="sunset" className="is-sunset" light="sunset" at={1.7} sizes="(max-width: 860px) 160vw, 100vw" onOpen={show} />
        </section>
        <div className="light-part is-morning">
          {/* Shown in the dark; laid out plainly, the hour stands beside the morning below. */}
          <div className="light-clock" data-light="clock"><Hour of="morning" /></div>
          <Shot id="morning" light="morning" at={3.4} sizes="(max-width: 860px) 160vw, 100vw" onOpen={show} />
        </div>
      </Light>
      <section className="wake is-linen" aria-labelledby="wake-title">
        <div>
          <Hour of="morning" />
          <h2 id="wake-title">Wake to the living sound of Monteverde.</h2>
          <p>Imagine waking to tropical birds, feeling a butterfly land on your arm and watching leaf-cutter ants march past the door. At Montanoa, those moments are part of an ordinary morning.</p>
          <p>The guest house sits on a hill with views across the surrounding cloud-forest mountains and toward the Gulf of Nicoya on Costa Rica’s Pacific coast.</p>
        </div>
        <Shot id="ridges" sizes="(max-width: 860px) 100vw, 36vw" onOpen={show} />
        <div className="details">
          <h3>The essentials</h3>
          <p>A relaxing shower and a basic kitchenette for an independent stay, with oil, salt, pepper and kitchen towels already there.</p>
          <div className="details-strip">
            {details.map((id) => <Shot key={id} id={id} small sizes="(max-width: 860px) 60vw, 16vw" onOpen={show} />)}
          </div>
        </div>
      </section>

      <section className="outside" aria-labelledby="outside-title">
        <Shot id="fungus" sizes="(max-width: 860px) 100vw, 50vw" onOpen={show} />
        <div>
          <h2 id="outside-title">Monteverde is a unique destination.</h2>
          <p>The community has been internationally known for conservation since Quaker families settled in the area during the 1950s.</p>
          <ul>
            <li>2.5% of the world’s biodiversity is found in the Monteverde area.</li>
            <li>10% of its flora is endemic and found nowhere else.</li>
            <li>50% of Costa Rica’s flora and fauna can be found around Monteverde.</li>
          </ul>
        </div>
      </section>

      <section className="ask" id="ask" aria-labelledby="ask-title">
        <div>
          <h2 id="ask-title">Ask about staying at Montanoa.</h2>
          <p>Choose an arrival date, nights and guests. The message asks the family directly for current availability and rates.</p>
        </div>
        <LetterSheet {...letter} />
      </section>

      <Lightbox images={viewer} index={open} onClose={close} onStep={step} />
    </Room>
  );
}
