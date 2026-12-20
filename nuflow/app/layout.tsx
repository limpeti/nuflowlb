import type { Metadata, Viewport } from "next";
// Fontok helyben (nem a Google-ről töltődnek): gyorsabb, adatvédelmileg tisztább, és a build sem igényel külső letöltést.
// Mind tartalmazza a latin-ext készletet (ő, ű); a böngésző csak a ténylegesen használt karaktertartományt tölti le.
import "@fontsource/anton/400.css";
import "@fontsource/bebas-neue/400.css";
import "@fontsource-variable/oswald";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import { Footer } from "@/components/Footer";
import { HeaderBar } from "@/components/HeaderBar";
import { Ticker } from "@/components/Ticker";
import { themeInitScript } from "@/lib/theme";
import { TweaksPanel } from "@/components/TweaksPanel";
import { site } from "@/lib/site";
import { tweaksInitScript } from "@/lib/tweaks-config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
};

export const viewport: Viewport = { themeColor: "#0b0b0c", width: "device-width", initialScale: 1 };

// A Tweaks panel élesben rejtett; fejlesztés közben (npm run dev) látszik.
// Élesben is bekapcsolható: NEXT_PUBLIC_SHOW_TWEAKS=true környezeti változóval.
const showTweaks = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_TWEAKS === "true";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" data-theme="light" data-density="compact" data-card="plain" data-anim="on" data-grain="off" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {showTweaks && <script dangerouslySetInnerHTML={{ __html: tweaksInitScript() }} />}
      </head>
      <body>
        <a href="#tartalom" className="skip-link">Ugrás a tartalomra</a>
        <div className="grain" aria-hidden />
        <Ticker />
        <HeaderBar />
        <div id="tartalom">{children}</div>
        <Footer />
        {showTweaks && <TweaksPanel />}
      </body>
    </html>
  );
}
