import { Analytics } from "@vercel/analytics/next";
import { SiteChrome } from "@/components/SiteChrome";

/**
 * A nyilvános oldalak közös kerete. Az (site) mappanév nem része az URL-nek.
 * Vercel Web Analytics: süti nélküli látogatásszámláló (nem kell hozzá hozzájárulás); csak a nyilvános oldalakon, az adminban nem.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteChrome>{children}</SiteChrome>
      <Analytics />
    </>
  );
}
