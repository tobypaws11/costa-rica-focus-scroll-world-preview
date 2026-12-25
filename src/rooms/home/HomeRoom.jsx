/*
THESIS: Montanoa is entered, not introduced; this refuses the standard café-menu homepage.
OWN-WORLD: Volcanic black, cloud white and golden-bean marks frame documentary photography.
STORY: Visitors fall from the hands to the valley, see it narrow to William, then choose the farm, the coffee, the Academy or a night above it.
FORM: The film, then four lit pictures on one dark wall, then dusk, whose black hill becomes the page.
*/
import { ResponsiveImage } from "../../ResponsiveImage";
import { Link } from "../../router";
import { SiteFooter, SiteHeader } from "../../SiteChrome";
import { useReducedMotion } from "../../useScrollSequence";
import { CinematicStory, ReducedStory } from "./Opening";
import { Lens } from "./Lens";
import { William } from "./William";
import "../room.css";
import "./home-room.css";

// Each picture is the one its room opens on.
const works = [
  {
    id: "farm",
    to: "/farm",
    link: "Visit the farm",
    title: "Walk the real seed-\u2060to-\u2060cup process.",
    facts: ["Two hours", "Seasonal farm work", "Coffee tasting"],
    image: { src: "/assets/original/farm-0112.jpeg", alt: "William Leitón harvesting coffee into a woven basket among the coffee plants at Montanoa", width: 1365, height: 2048, sizes: "(max-width: 860px) 100vw, 36vw" },
  },
  {
    id: "coffee",
    to: "/coffee",
    link: "See the coffees",
    title: "Take home a coffee you can trace.",
    facts: ["Directly from the farm", "At Kaffi, the family’s shop in town", "Worldwide with DHL"],
    image: { src: "/assets/original/about-0440.jpeg", alt: "Two cups of espresso on a wooden table at Montanoa", width: 2048, height: 1365, sizes: "(max-width: 860px) 84vw, 46vw" },
  },
  {
    id: "academy",
    to: "/academy",
    link: "See the Academy",
    title: "Understand what makes coffee extraordinary.",
    facts: ["ICAFE-certified courses", "Two-hour workshops", "Online sessions"],
    image: { src: "/assets/original/academy-0337.jpeg", alt: "Wilfredy Leitón teaching a coffee tasting session at Montanoa Academy", width: 2048, height: 1365, sizes: "(max-width: 860px) 100vw, 46vw" },
  },
  {
    id: "stay",
    to: "/stay",
    link: "Stay the night",
    title: "Stay in the landscape where it begins.",
    facts: ["Guest house", "Private balcony", "Kitchenette"],
    image: { src: "/assets/original/stay-0063.jpeg", alt: "The private balcony overlooking Monteverde at blue hour", width: 2048, height: 1365, sizes: "(max-width: 860px) 84vw, 52vw" },
  },
];

export default function HomeRoom({ pathname }) {
  const { reduced, ready } = useReducedMotion();

  return (
    <>
      <div className="home-head"><SiteHeader overlay pathname={pathname} /></div>
      <main id="top">
        {reduced ? <ReducedStory /> : <CinematicStory motionReady={ready} />}

        <div className="room home-room room-main">
          <William />

          <section className="wall" id="visit" aria-labelledby="wall-title">
            <div className="wall-head">
              <h2 id="wall-title">One farm.<br />Four ways to know{"\u00a0"}it.</h2>
              <p>Come for the work, the cup, the knowledge or the quiet, or let one lead naturally into the next.</p>
            </div>
            <Lens works={works} />
          </section>

          <section className="dusk" aria-labelledby="dusk-title">
            <figure>
              <ResponsiveImage src="/assets/original/home-balcony.jpg" alt="Someone sitting on a wooden balcony with a cup in both hands, low sun over the hills behind" width="1920" height="1080" sizes="(max-width: 860px) 210vw, 107vw" data-expose="" />
              <figcaption>Low sun from the balcony</figcaption>
            </figure>
            <h2 id="dusk-title">Come to know Montanoa for yourself.</h2>
            <div>
              <p>Spend time in San Luis through the farm, the Academy or a quiet night above the valley.</p>
              <Link className="action action-primary" to="/visit">Plan a visit</Link>
            </div>
          </section>
        </div>
      </main>
      <div className="room home-room"><SiteFooter /></div>
    </>
  );
}
