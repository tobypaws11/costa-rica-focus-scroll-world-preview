import { useRef } from "react";
import { useFarmWeekday } from "../../lens";
import { ResponsiveImage } from "../../ResponsiveImage";
import { Clip } from "../Clip";
import { LetterSheet, useLetter } from "../letter/Letter";
import { Room } from "../Room";
import { tourDays } from "../tourDays";
import { Season } from "./Season";
import { YEARS } from "./wind";
import { Windfield } from "./Windfield";
import "./farm-room.css";

const windbreak = {
  lines: 46,
  samples: 72,
  ground: 0.97,
  height: 0.6,
  amplitude: 0.017,
  alpha: 0.42,
  rows: [0.47, 0.67, 0.87],
  windward: 0.075,
  lee: 0.17,
  // At 860px and below the same three rows stand further apart.
  compact: { light: true, lines: 28, samples: 28, rows: [0.13, 0.45, 0.77], windward: 0.13, lee: 0.2, height: 0.5 },
};

const crops = [["coffee"], ["avocados", "plantains", "bananas"], ["corn", "oranges", "limes"]];

const history = [
  {
    year: "1918",
    title: "San Luis is founded",
    text: "San Luis was settled by several Costa Rican farming families between 1915 and 1920; local community history places its founding in 1918.",
    image: { src: "/assets/original/farm-valley.jpg", alt: "Houses and a winding road among trees below the mountains, seen from the air" },
    caption: "The valley today, from the air",
  },
  {
    year: "1993",
    title: "Finca La Bella",
    text: "Beginning in 1993, local San Luiseños, the Monteverde Quaker community and Quaker Earthcare Witness collaborated to establish Finca La Bella. The project provided 24 previously landless families with renewable leases to farm while conserving the forest. William Leitón and Damaris Salazar were among its parceleros, accepting the responsibility to keep the land as a home, conserve it and make a sustainable living from it.",
    image: { src: "/assets/original/farm-picking.jpg", alt: "A man in a dark hat picking ripe coffee, a full basket at his waist" },
    caption: "Picking ripe coffee at Montanoa today",
  },
];

const practices = [
  { title: "No herbicides", text: "Weeds are cut manually and become organic nutrients for the soil." },
  {
    title: "No pesticides",
    text: <>Pests are managed with living organisms including <i lang="la">Trichoderma</i>, <i lang="la">Beauveria bassiana</i> and <i lang="la">Metarhizium</i>.</>,
  },
  { title: "Pro-tree production", text: "Fruit and shade trees protect the coffee from wind and direct sun while fallen leaves feed the soil." },
];

// In the order the plant lives them, each at its natural 3:2.
// `lay` sets each photograph so its flowers or fruit share one spot in the frame:
// how much larger than the frame it is, then where its left and top edges lie.
const stages = [
  {
    src: "/assets/original/farm-0005.jpeg",
    alt: "White coffee blossoms among green leaves at Montanoa",
    title: "Coffee blossom",
    fact: "Before fruit set. Seasonal observation.",
    text: "These short-lived white flowers mark the beginning of the next fruit cycle.",
    sizes: "(max-width: 860px) 250vw, 93vw",
    lay: [1.4, -40, 0],
  },
  {
    src: "/assets/original/farm-0092.jpeg",
    alt: "Green coffee cherries developing on a branch at Montanoa",
    title: "Coffee fruit",
    fact: "Green development. Shade-grown canopy.",
    text: "The fruit begins green and slowly changes color as it moves toward harvest.",
    sizes: "(max-width: 860px) 210vw, 80vw",
    lay: [1.2, 0, -12],
  },
  {
    src: "/assets/original/farm-ripe.jpg",
    alt: "Ripe red coffee cherries crowded on a branch, a picker’s hand beside them",
    title: "Ripe cherries",
    fact: "Harvest. Picked by hand.",
    text: "Red at last, the cherries leave the branch by hand, when the season allows.",
    sizes: "(max-width: 860px) 180vw, 66vw",
    lay: [1, 0, 0],
  },
];


const steps = [
  { title: "Pasture", text: <p>The property arrived as an old grass cattle field with almost no trees.</p> },
  {
    title: "Windbreaks",
    text: <p>William Leitón planted <i lang="la">Montanoa guatemalensis</i> around the boundaries and through the property to create wind-protected sections. For 15 years he watered those trees through dry seasons and cleared weeds through the rain.</p>,
  },
  {
    title: "Today",
    text: <p>That shelter eventually made room for coffee, avocados, plantains, bananas, corn, oranges, limes and many smaller crops, as well as insects, birds and wildlife.</p>,
  },
];

function Crops() {
  return (
    <div className="windbreak-crops" aria-hidden="true">
      {crops.map((names, index) => (
        <p key={names[0]} style={{ "--row": windbreak.rows[index], "--row-compact": windbreak.compact.rows[index] }}>
          {names.map((name) => <span key={name}>{name}</span>)}
        </p>
      ))}
    </div>
  );
}

// Fifteen years of care on one screen. The trees grow as the drawing rises into
// view; nothing is pinned, and the words are always there in full. The scale below
// hands the years to the visitor, who keeps them until both leave the screen.
function Windbreak() {
  const sceneRef = useRef(null);
  const yearRef = useRef(null);
  const scaleRef = useRef(null);
  const stirRef = useRef(null);
  const picked = useRef(null); // { year, shown, at } while the visitor holds the scale

  const getYear = () => {
    const scene = sceneRef.current;
    if (!scene) return YEARS;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const view = window.innerHeight;
    // From the drawing's foot entering the view to the drawing resting mid-screen.
    const { top, height } = scene.getBoundingClientRect();
    const start = view - height * 0.45;
    const end = Math.max(view * 0.16, (view - height) * 0.5);
    let year = still ? YEARS : YEARS * Math.min(1, Math.max(0, (start - top) / (start - end)));
    let count = String(Math.round(year));
    if (picked.current && !scaleRef.current.matches(":focus-visible")) {
      const gone = top > view || scaleRef.current.getBoundingClientRect().bottom < 0;
      if (gone) picked.current = null;
    }
    if (picked.current) {
      // The trees follow the scale with a little weight.
      const own = picked.current;
      const now = performance.now();
      own.shown = still ? own.year : own.shown + (own.year - own.shown) * (1 - Math.exp((own.at - now) / 160));
      own.at = now;
      year = own.shown;
      count = String(own.year);
    } else if (scaleRef.current && scaleRef.current.value !== count) {
      scaleRef.current.value = count;
      scaleRef.current.setAttribute("aria-valuetext", `Year ${count} of ${YEARS}`);
    }
    if (yearRef.current && yearRef.current.textContent !== count) yearRef.current.textContent = count;
    scene.dataset.sheltered = String(year > 12.5);
    return year;
  };

  const pick = (event) => {
    const year = Number(event.currentTarget.value);
    const shown = picked.current?.shown ?? Number(yearRef.current.textContent);
    picked.current = { year, shown, at: performance.now() };
    event.currentTarget.setAttribute("aria-valuetext", `Year ${year} of ${YEARS}`);
    stirRef.current?.();
  };

  return (
    <section className="windbreak is-linen" aria-labelledby="windbreak-title">
      <header>
        <h2 id="windbreak-title">Then came the trees.</h2>
        <p className="windbreak-year" aria-hidden="true">Year <span ref={yearRef}>{YEARS}</span> of {YEARS}</p>
      </header>
      <div className="windbreak-scene" ref={sceneRef}>
        <Windfield
          scene={windbreak}
          getYear={getYear}
          stirRef={stirRef}
          label="Ink drawing: wind crosses an open pasture, then lifts over three rows of trees as they grow, leaving calm air beneath them."
        />
        <Crops />
      </div>
      <div className="windbreak-scale">
        <div aria-hidden="true">{Array.from({ length: YEARS + 1 }, (_, year) => <i key={year} />)}</div>
        <input ref={scaleRef} type="range" min="0" max={YEARS} step="1" defaultValue={YEARS} aria-label="Years of growth" aria-valuetext={`Year ${YEARS} of ${YEARS}`} onInput={pick} />
      </div>
      <div className="windbreak-steps">
        {steps.map((step) => <article key={step.title}><h3>{step.title}</h3>{step.text}</article>)}
      </div>
      <p className="windbreak-note">A drawing, not a measurement. <span>Hold your hand in the open wind, or draw the years back to bare pasture.</span></p>
    </section>
  );
}

function Timetable() {
  const weekday = useFarmWeekday();
  return (
    <div className="farm-times">
      <h3>Advance reservation required</h3>
      <dl>
        {tourDays.map((row) => {
          const today = weekday !== null && row.days.includes(weekday);
          return (
            <div key={row.label} data-today={today ? "true" : undefined}>
              <dt>{row.label}{today ? <span>Today in San Luis</span> : null}</dt>
              <dd>{row.hours}</dd>
            </div>
          );
        })}
      </dl>
      <p>Farm-style lunch is available with advance notice.</p>
    </div>
  );
}

export default function FarmRoom({ pathname }) {
  const letter = useLetter("farm");

  return (
    <Room name="farm" pathname={pathname}>
      <section className="farm-hero" aria-labelledby="farm-title">
        <h1 id="farm-title" tabIndex={-1}>A pasture became a sanctuary.</h1>
        <div className="farm-hero-photo">
          <ResponsiveImage
            src="/assets/original/farm-0112.jpeg"
            alt="William Leitón harvesting coffee into a woven basket among the coffee plants at Montanoa"
            sizes="(max-width: 860px) 78vw, 39vw"
            width="1365"
            height="2048"
            loading="eager"
            fetchPriority="high"
            data-hero=""
            hero
          />
        </div>
        <div className="farm-hero-intro">
          <p>The Leitón family has spent decades transforming this land below the Monteverde Cloud Forest.</p>
          <span>Working family farm · San Luis</span>
        </div>
      </section>

      <section className="farm-land" aria-labelledby="farm-land-title">
        <h2 id="farm-land-title">First came the land.</h2>
        {history.map((entry) => (
          <article key={entry.year}>
            <figure>
              <ResponsiveImage {...entry.image} width="1920" height="1080" sizes="(max-width: 860px) 100vw, 60vw" />
              <figcaption>{entry.caption}</figcaption>
            </figure>
            <div>
              <p className="farm-land-year">{entry.year}</p>
              <h3>{entry.title}</h3>
              <p>{entry.text}</p>
            </div>
          </article>
        ))}
      </section>

      <Windbreak />
      <Clip
        className="farm-field"
        name="shelter"
        alt="Rows of young plants in a green field sheltered on every side by tall trees, with forested mountains behind"
        caption="A family home, working farm and habitat shaped together."
      />

      <section className="farm-practice" aria-labelledby="farm-practice-title">
        <header>
          <h2 id="farm-practice-title">Sustainability is daily farm work.</h2>
          <p>The practices below are part of the family’s commitment to caring for the land that supports them.</p>
        </header>
        {practices.map((item) => (
          <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>
        ))}
      </section>

      <section className="farm-details" aria-labelledby="farm-details-title">
        <header>
          <h2 id="farm-details-title">A year on the branch.</h2>
          <p>Three different branches at Montanoa, one for each stage from flower to harvest.</p>
        </header>
        <Season stages={stages} />
        <figure className="farm-flora">
          <ResponsiveImage src="/assets/original/farm-0029.jpeg" alt="A red flowering plant growing on the Montanoa farm" sizes="(max-width: 860px) 100vw, 62vw" width="2048" height="1365" data-expose="" />
          <figcaption>
            <h3>Companion flora</h3>
            <p>Not every plant here is coffee. Flowering plants share the working landscape with food crops, insects and birds.</p>
            <span>Flowering habitat. Farm biodiversity.</span>
          </figcaption>
        </figure>
      </section>

      <section className="farm-visit" id="farm-tour" aria-labelledby="farm-visit-title">
        <div className="farm-visit-tour">
          <h2 id="farm-visit-title">Tour the real {"seed-\u2060to-\u2060cup"} process.</h2>
          <p>Spend two hours inside the work of a specialty-coffee farm. The activity depends on the season and may include harvesting, drying or fertilizing. The experience ends with coffee tasting; a homemade, locally sourced family meal can be requested in advance.</p>
        </div>
        <Timetable />
      </section>

      <section className="reserve" id="reserve" aria-labelledby="reserve-title">
        <div>
          <h2 id="reserve-title">Reserve a farm visit.</h2>
          <p>Choose a day, a tour and whether you would like the family lunch. Your message opens in WhatsApp or email, ready to send.</p>
        </div>
        <LetterSheet {...letter} />
      </section>
    </Room>
  );
}
