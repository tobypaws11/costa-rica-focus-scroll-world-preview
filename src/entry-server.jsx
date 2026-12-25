import { renderToString } from "react-dom/server";
import App from "./App";
import { loadRoom, roomPaths } from "./rooms/registry";

export const prepare = () => Promise.all(roomPaths.map(loadRoom));

export function render(pathname) {
  return renderToString(<App initialPathname={pathname} />);
}
