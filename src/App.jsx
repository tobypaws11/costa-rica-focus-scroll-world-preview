import { ContentRouter } from "./ContentPages";
import { Seo } from "./Seo";
import { useExposures } from "./exposure";
import { usePathname } from "./router";

export default function App({ initialPathname }) {
  const pathname = usePathname(initialPathname);
  useExposures(pathname);

  return (
    <>
      <Seo pathname={pathname} />
      <ContentRouter pathname={pathname} />
    </>
  );
}
