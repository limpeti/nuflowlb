import { SiteChrome } from "@/components/SiteChrome";

/** A nyilvános oldalak közös kerete. Az (site) mappanév nem része az URL-nek. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
