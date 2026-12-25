import { responsiveWidths } from "./responsive-manifest";

const originalPrefix = "/assets/original/";

function responsiveStem(src) {
  if (!src.startsWith(originalPrefix)) return null;
  const filename = src.slice(originalPrefix.length);
  const dot = filename.lastIndexOf(".");
  return dot > 0 ? filename.slice(0, dot) : filename;
}

// Only advertise widths that were actually encoded, so no srcset candidate 404s.
export function responsiveSource(src, preferred = 1280) {
  const stem = responsiveStem(src);
  if (!stem) return { src, srcSet: undefined };
  const widths = responsiveWidths[stem] ?? [640, 1280];
  const fallback = [...widths].reverse().find((width) => width <= preferred) ?? widths[0];
  return {
    src: `/assets/responsive/${stem}-${fallback}.webp`,
    srcSet: widths.map((width) => `/assets/responsive/${stem}-${width}.webp ${width}w`).join(", "),
  };
}

export function ResponsiveImage({
  src,
  alt,
  sizes = "100vw",
  loading = "lazy",
  decoding = "async",
  wide = false,
  hero = false,
  ...props
}) {
  const source = responsiveSource(src, wide || hero ? 1920 : 1280);

  return (
    <img
      src={source.src}
      srcSet={source.srcSet}
      sizes={source.srcSet ? sizes : undefined}
      alt={alt}
      loading={loading}
      decoding={decoding}
      {...props}
    />
  );
}
