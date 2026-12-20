import { Footer } from "./Footer";
import { HeaderBar } from "./HeaderBar";
import { Ticker } from "./Ticker";
import { TweaksPanel } from "./TweaksPanel";

// A Tweaks panel élesben rejtett; fejlesztés közben (npm run dev) látszik.
// Élesben is bekapcsolható: NEXT_PUBLIC_SHOW_TWEAKS=true környezeti változóval.
export const showTweaks = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_TWEAKS === "true";

/** A nyilvános oldal kerete: ticker, fejléc, lábléc (az admin felület saját keretet kap). */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#tartalom" className="skip-link">Ugrás a tartalomra</a>
      <div className="grain" aria-hidden />
      <Ticker />
      <HeaderBar />
      <div id="tartalom">{children}</div>
      <Footer />
      {showTweaks && <TweaksPanel />}
    </>
  );
}
