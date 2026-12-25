import { ResponsiveImage } from "../../ResponsiveImage";
import { ArrowUpRight, places } from "../../SiteChrome";
import { whatsappLink } from "../../lens";
import { Link } from "../../router";
import { Clip } from "../Clip";
import { Room } from "../Room";
import { lots, traceability } from "./lots";
import { SeedToCup } from "./SeedToCup";
import { Tasting } from "./Tasting";
import "./coffee-room.css";

export default function CoffeeRoom({ pathname }) {
  return (
    <Room name="coffee" pathname={pathname}>
      <section className="table" aria-labelledby="coffee-title">
        <h1 id="coffee-title" tabIndex={-1}>Coffee is Costa Rica’s golden bean.</h1>
        {/* `sizes` must match the preload in scripts/prerender-routes.mjs */}
        <ResponsiveImage src="/assets/original/about-0440.jpeg" alt="Two cups of espresso on a wooden table at Montanoa" width="2048" height="1365" sizes="(max-width: 860px) 150vw, 100vw" loading="eager" fetchPriority="high" data-hero="" />
        <nav className="places" aria-label="Coffees on the table">
          {lots.map((lot) => <a key={lot.id} href={`#${lot.id}`}><strong>{lot.short ?? lot.name}</strong><span>{lot.card}</span></a>)}
        </nav>
      </section>

      <section className="past" aria-labelledby="past-title">
        <h2 id="past-title">Two centuries of knowledge in every lot.</h2>
        <div>
          <p className="past-first">Costa Rica exported its first bags of coffee in 1820, one year before independence.</p>
          <p>For the following century, coffee became the country’s “golden bean” and central economic crop.</p>
          <p>Today Costa Rican coffee represents only a small share of global production. Montanoa’s focus is not volume, but a few distinctive coffees whose origin and work can be understood.</p>
        </div>
      </section>

      <SeedToCup />

      <section className="lots is-linen" id="coffees" aria-labelledby="lots-title">
        <div className="lots-head">
          <h2 id="lots-title">Coffees shared by Montanoa.</h2>
          <div>
            <p>A small collection of traceable specialty coffees shaped by producer, place, variety and process. Availability changes with harvests.</p>
            <a href="#find">Where to buy them</a>
          </div>
        </div>
        <Tasting />
      </section>

      <section className="trace-back" aria-labelledby="trace-title">
        <div>
          <h2 id="trace-title">The guarantee is traceability.</h2>
          <p>A tasting note becomes more useful when you can follow the hands, landscape and processing decisions behind it.</p>
        </div>
        <dl>{traceability.map(([term, copy]) => <div key={term}><dt>{term}</dt><dd>{copy}</dd></div>)}</dl>
      </section>

      <Clip className="pour" name="pour" alt="Coffee poured from a glass jug into a clay cup" caption="A pour at Kaffi, the family’s specialty shop in Monteverde." />
      <section className="find" id="find" aria-labelledby="find-title">
        <h2 id="find-title">Find the coffee.</h2>
        <div>
          <ul>
            <li>Directly from the Montanoa farm <Link to="/visit">Plan a visit</Link></li>
            <li>At Kaffi, the family’s shop in Monteverde <a href={places.kaffi} target="_blank" rel="noopener noreferrer">Kaffi on Instagram <ArrowUpRight /></a></li>
            <li>Worldwide shipping through DHL <a href={whatsappLink("Hello Montanoa! I'd like coffee shipped to me with DHL. I live in: ")} target="_blank" rel="noopener noreferrer">Ask about shipping <ArrowUpRight /></a></li>
          </ul>
          <a href={whatsappLink("Hello Montanoa! Which of your coffees are available right now?")} target="_blank" rel="noopener noreferrer">Ask what is available <ArrowUpRight /></a>
        </div>
      </section>
    </Room>
  );
}
