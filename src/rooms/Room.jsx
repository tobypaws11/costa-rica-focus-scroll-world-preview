import { useRef } from "react";
import { SiteFooter, SiteHeader } from "../SiteChrome";
import { useLinenFoot } from "./foot";
import "./room.css";

// The shell every room shares: one header, one ground, one footer.
export function Room({ name, pathname, children }) {
  const main = useRef(null);
  useLinenFoot(main);
  return (
    <div className={`room ${name}-room`} data-room={name}>
      <SiteHeader pathname={pathname} />
      <main ref={main} id="main" className="room-main" tabIndex={-1}>{children}</main>
      <SiteFooter />
    </div>
  );
}
