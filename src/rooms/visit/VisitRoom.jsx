import { useEffect, useRef } from "react";
import { ResponsiveImage } from "../../ResponsiveImage";
import { ArrowUpRight, places } from "../../SiteChrome";
import { longDate } from "../../dates";
import { useFarmWeekday } from "../../lens";
import { motionScrollBehavior } from "../../motion";
import { Link } from "../../router";
import { Room } from "../Room";
import { tourDays } from "../tourDays";
import { LetterSheet, useLetter } from "../letter/Letter";
import { dayPlan } from "../letter/words";
import { MarginNote } from "./MarginNote";
import { sunsetAt } from "./sunset";
import "./visit-room.css";

const ways = [
  { field: "tour", value: "10:00", to: "/farm", title: "Tour the farm", more: "About the farm", copy: "Two hours inside the work of a specialty-coffee farm, from seed to cup, ending with a coffee tasting.", image: "/assets/original/farm-showing.jpg", focal: "50% 40%", alt: "A visitor being shown the coffee huller beside the drying beds at Montanoa" },
  { field: "academy", value: "workshop", to: "/academy", title: "Learn at the Academy", more: "Courses and workshops", copy: "A focused two-hour workshop or a certified course. Dates are confirmed with the family.", image: "/assets/original/kaffi-table.jpg", focal: "50% 50%", alt: "Three guests around a table at Kaffi while a barista brews filter coffee for them" },
  { field: "nights", value: 1, to: "/stay", title: "Stay on the hillside", more: "See the guest house", copy: "A small guest house with a kitchenette, a balcony and a view toward the Gulf of Nicoya.", image: "/assets/original/stay-reading.jpg", focal: "70% 60%", alt: "A guest reading on the balcony, with trees and pale sky beyond the rail" },
];

function PracticalTimes() {
  const weekday = useFarmWeekday();
  return (
    <dl className="there-times">
      {tourDays.map((row) => (
        <div key={row.label}>
          <dt>{row.label}{weekday !== null && row.days.includes(weekday) ? <span>Today in San Luis</span> : null}</dt>
          <dd>{row.hours}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function VisitRoom({ pathname }) {
  const { letter, today, time, change } = useLetter("visit");
  const sheetRef = useRef(null);
  const day = letter.date || today;
  const sunset = day ? sunsetAt(day) : null;
  const plan = dayPlan(letter, letter.date ? sunset : null);

  // A new day, a new evening: its photograph settles again when it is next reached.
  const eveningRef = useRef(null);
  useEffect(() => {
    if (letter.date) eveningRef.current.querySelector("img").dispatchEvent(new Event("settle-again"));
  }, [letter.date]);

  const addWay = (way) => {
    if (letter[way.field]) sheetRef.current.scrollIntoView({ behavior: motionScrollBehavior(), block: "start" });
    else change({ [way.field]: way.value });
  };

  return (
    <Room name="visit" pathname={pathname}>
      <section className="letter" id="letter" aria-labelledby="visit-title">
        <h1 id="visit-title" tabIndex={-1}>Plan your way into Montanoa.</h1>

        <LetterSheet letter={letter} today={today} time={time} change={change} sheetRef={sheetRef} />
        <MarginNote date={letter.date} today={today} />

        <ol className="letter-day" aria-label="Your visit in order">
          {plan.map((item) => <li key={item.id}><span>{item.when}</span>{item.what}</li>)}
        </ol>
      </section>

      <section className="sunset" aria-labelledby="sunset-title">
        <figure ref={eveningRef}>
          <ResponsiveImage src="/assets/original/visit-sunset.jpg" alt="Low sun breaking through cloud over the ridges and forest of San Luis, from the air" sizes="(max-width: 860px) 178vw, 104vw" width="1920" height="1080" data-expose="" />
        </figure>
        <div>
          <h2 id="sunset-title">{letter.date ? `Sunset on ${longDate(letter.date)}` : "Sunset today in San Luis"}</h2>
          <p className="sunset-time">{sunset ?? "\u00a0"}</p>
          <p className="sunset-note">Calculated for San Luis. Hills and cloud can bring it a little earlier.</p>
        </div>
      </section>

      <section className="ways" aria-labelledby="ways-title">
        <h2 id="ways-title">Come for the work, the knowledge or the quiet—and let one lead naturally into the next.</h2>
        <div>
          {ways.map((way) => (
            <article key={way.to}>
              <ResponsiveImage src={way.image} alt={way.alt} sizes="(max-width: 860px) 100vw, 38vw" width="1280" height="853" style={{ objectPosition: way.focal }} />
              <h3>{way.title}</h3>
              <p>{way.copy}</p>
              <div>
                <button type="button" onClick={() => addWay(way)}>{letter[way.field] ? "In your letter. Read it" : "Add to the letter"}</button>
                <Link to={way.to}>{way.more}</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="there is-raised" aria-labelledby="there-title">
        <div>
          <h2 id="there-title">Located below the Monteverde Cloud Forest.</h2>
          <p>San Luis, Monteverde<br />Puntarenas, Costa Rica</p>
          <ul>
            <li><a href={places.map} target="_blank" rel="noopener noreferrer">Coffee Academy on Google Maps <ArrowUpRight /></a></li>
            <li><a href="tel:+50683182105">+506 8318 2105</a></li>
            <li><a href="mailto:coffee@montanoa.com">coffee@montanoa.com</a></li>
          </ul>
        </div>
        <div>
          <h2>Tours, by advance reservation.</h2>
          <PracticalTimes />
        </div>
      </section>

    </Room>
  );
}
