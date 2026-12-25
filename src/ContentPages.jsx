import { Room } from "./rooms/Room";
import { roomFor } from "./rooms/registry";
import { Link } from "./router";

function NotFoundPage({ pathname }) {
  return (
    <Room name="lost" pathname={pathname}>
      <section className="not-found">
        <h1 tabIndex={-1}>This path has not been planted yet.</h1>
        <p>The page you requested does not exist. Return to the Montanoa story or plan a visit.</p>
        <div><Link className="action action-primary" to="/">Return home</Link><Link className="action action-secondary" to="/visit">Plan a visit</Link></div>
      </section>
    </Room>
  );
}

export function ContentRouter({ pathname }) {
  // Rooms are loaded before the router moves to them, so this is never a blank.
  const Page = roomFor(pathname);
  if (Page) return <Page pathname={pathname} />;
  return <NotFoundPage pathname={pathname} />;
}
