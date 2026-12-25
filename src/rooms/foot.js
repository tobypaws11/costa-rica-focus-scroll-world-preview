import { useEffect } from "react";

/*
Safari on iPhone shades the strip behind its toolbar with the body's colour, which is
dark on every page. While a sheet of linen reaches the foot of the screen, the body is
linen too. The room covers the body, so nothing else on the page changes.
*/
export function useLinenFoot(ref) {
  useEffect(() => {
    const { style } = document.body;
    const atFoot = new Set();
    const watch = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => atFoot[isIntersecting ? "add" : "delete"](target));
      const [sheet] = atFoot;
      style.backgroundColor = sheet ? getComputedStyle(sheet).backgroundColor : "";
    }, { rootMargin: "-99% 0px 0px 0px" });
    ref.current.querySelectorAll(".is-linen").forEach((sheet) => watch.observe(sheet));
    return () => { watch.disconnect(); style.backgroundColor = ""; };
  }, [ref]);
}
