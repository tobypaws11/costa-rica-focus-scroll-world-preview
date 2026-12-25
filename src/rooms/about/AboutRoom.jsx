import { ResponsiveImage } from "../../ResponsiveImage";
import { ArrowUpRight } from "../../SiteChrome";
import { Link } from "../../router";
import { Room } from "../Room";
import { Record } from "./Record";
import "./about-room.css";

/*
A portrait studio. The family's two silver portraits set the colour of the whole
room. Only one thing in it moves: the folded sheet of Wilfredy's years, beside a
portrait that does not. Kimberly's photograph is the only one in colour.
*/
export default function AboutRoom({ pathname }) {
  return (
    <Room name="about" pathname={pathname}>
      <section className="sitting" aria-labelledby="about-title">
        <div className="sitting-words">
          <h1 id="about-title" tabIndex={-1}>A family story, grown against the wind.</h1>
          <p>Montanoa began with school books, hard work and the decision to return home with new knowledge.</p>
        </div>
        <figure className="sitting-william">
          {/* `sizes` must match the preload in scripts/prerender-routes.mjs */}
          <ResponsiveImage src="/assets/original/team-william.jpeg" alt="William Leitón, in a wide-brimmed hat, holding a woven harvest basket among the coffee plants" sizes="(max-width: 860px) 58vw, 31vw" width="1365" height="2048" loading="eager" fetchPriority="high" data-hero="" />
        </figure>
        <figure className="sitting-wilfredy">
          <ResponsiveImage src="/assets/original/team-wilfredy.jpeg" alt="Wilfredy Leitón, in glasses and a coffee apron, writing notes during a lesson" sizes="(max-width: 860px) 42vw, 24vw" width="1365" height="2048" loading="eager" data-lit="" />
          <figcaption>
            <span>William Leitón, main farm worker</span>
            <span>Wilfredy Leitón, coffee educator</span>
            <span className="sitting-credit">Portraits by Pablo Murillo</span>
          </figcaption>
        </figure>
      </section>

      <section className="dream" aria-labelledby="dream-title">
        <h2 id="dream-title">Dreams, coffee and nature meet here.</h2>
        <div>
          <p>Montanoa is the dream of a child who once thought picking coffee was a punishment, but still did it because it was a way to buy new school books, become educated and work toward a promising future.</p>
          <p>After high school and studies in philosophy and management, Wilfredy chose to study what the family farm had: coffee. He returned to help his parents create a sustainable living from land they had already spent years transforming.</p>
          <p>Today Montanoa is a meeting point where coffee consumers, producers and everyone between them can interact, elevate their knowledge and grow together.</p>
        </div>
      </section>

      <section className="william" aria-labelledby="william-title">
        <div className="william-land">
          <ResponsiveImage src="/assets/original/farm-hillside.jpg" alt="Coffee and banana plants on the farm’s hillside, sheltered by tall trees on every side, from the air" sizes="(max-width: 860px) 210vw, 118vw" width="1920" height="1080" />
        </div>
        <div className="william-words">
          <div className="william-portrait">
            <ResponsiveImage src="/assets/original/farm-0112.jpeg" alt="William Leitón picking coffee into a woven basket, his face turned to the branches" sizes="(max-width: 860px) 140vw, 42vw" width="1365" height="2048" />
          </div>
          <h2 id="william-title">William Leitón</h2>
          <p className="role">Main farm worker</p>
          <p className="lead">A lifelong farmer who created the coffee farm from a windswept cattle pasture.</p>
          <p>William has also worked as a forest ranger at the Monteverde Reserve, an ice-cream and cheese maker, and across maintenance, housekeeping and cooking roles in local hotels.</p>
          <p>To his family, he is the kindhearted center of Montanoa{"\u2060"}—and a great cook.</p>
        </div>
      </section>

      <section className="wilfredy is-linen" aria-labelledby="wilfredy-title">
        <div className="wilfredy-words">
          <h2 id="wilfredy-title">Wilfredy Leitón</h2>
          <p className="role">CEO, coffee educator</p>
          <p className="lead">His work now connects farm production, barista craft, sensory education and Costa Rica’s professional coffee community.</p>
        </div>
        <figure className="wilfredy-portrait">
          <ResponsiveImage src="/assets/original/team-wilfredy.jpeg" alt="Wilfredy Leitón, closer, looking down at the notes he is writing" sizes="(max-width: 860px) 100vw, 54vw" width="1365" height="2048" />
        </figure>
        <Record />
      </section>

      <section className="kimberly" aria-labelledby="kimberly-title">
        <ResponsiveImage src="/assets/original/team-kimberly.jpg" alt="Kimberly Leitón with her two children on a green path through the family farm" sizes="100vw" width="1600" height="1067" data-expose="" />
        <div>
          <div>
            <h2 id="kimberly-title">Kimberly Leitón</h2>
            <p className="role">Tour guide</p>
          </div>
          <div>
            <p className="lead">The family’s youngest sister, a mother of two, a barista and an ecological-tourism graduate.</p>
            <p>Kimberly brings the farm, its food and its ecology together for visitors{"\u2060"}—and is especially known in the family for her pastries.</p>
            <Link className="plan" to="/visit">Plan a visit <ArrowUpRight /></Link>
          </div>
        </div>
      </section>

    </Room>
  );
}
