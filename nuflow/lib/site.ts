// Az oldal globális beállításai. A menü ebből a tömbből generálódik: új menüpont = egy új sor.

export const site = {
  name: "NuFlow",
  // A főoldal címe (Google-találat, böngészőfül, megosztás). A márkanév már benne van, ezért nem kap "| NuFlow" utótagot.
  title: "NuFlow - Limp Bizkit, nu metal és rap hírek magyarul", // a felhasználó kérésére pontosan így írva
  tagline: "Limp Bizkit (NuStuff) | Nu metal | Rap",
  subTagline: "Amitől igazán flow-ba jövünk",
  description:
    "Magyar Limp Bizkit rajongói portál: hírek, lemezek, koncertek, nu metal és rap – magyarul, rajongóktól rajongóknak.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://nuflow.hu").replace(/\/$/, ""),
  locale: "hu_HU",
  fbAppId: process.env.NEXT_PUBLIC_FB_APP_ID || "",
  email: "nuflow.stuff@gmail.com", // kapcsolattartó cím (lábléc, Rólunk, kapcsolati űrlap)
  social: {
    facebook: "https://www.facebook.com/nuflow.hu",
    instagram: "", // üres = rejtve (lábléc, Rólunk, SEO); ide jön majd az Instagram-oldal címe
  },
  ogImage: "/og-default.jpg",
};

export type NavItem = { label: string; href: string; match: string };

export const nav: NavItem[] = [
  { label: "Hírek", href: "/", match: "/hirek" },
  { label: "Média", href: "/media", match: "/media" },
  { label: "Rólunk", href: "/rolunk", match: "/rolunk" },
];

/**
 * Teljes URL. Az oldalak címe perjelre végződik (trailingSlash: true), különben a Google 308-as
 * átirányítást kapna (sitemap, strukturált adat, megosztás). Fájloknál (pont van a végén: .jpg, .xml) nincs perjel.
 */
export const absoluteUrl = (path = "/") => {
  let p = path.startsWith("/") ? path : `/${path}`;
  const last = p.split("/").pop() ?? "";
  if (!p.endsWith("/") && !last.includes(".")) p += "/";
  return `${site.url}${p}`;
};
