// Az oldal globális beállításai. A menü ebből a tömbből generálódik: új menüpont = egy új sor.

export const site = {
  name: "NuFlow",
  title: "NuFlow – Magyar Limp Bizkit és Nu Metal/Rap portál",
  tagline: "limpbizkit és NuMetal/Rap portál",
  subTagline: "Amitől igazán flowba jövünk",
  description:
    "Magyar Limp Bizkit rajongói portál: hírek, lemezek, koncertek, nu metal és rap – magyarul, rajongóktól rajongóknak.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://nuflow.hu").replace(/\/$/, ""),
  locale: "hu_HU",
  fbAppId: process.env.NEXT_PUBLIC_FB_APP_ID || "",
  email: "", // [E-MAIL CÍM] – ide kerül a kapcsolattartó cím
  social: {
    facebook: "https://facebook.com/", // [FB OLDAL]
    instagram: "https://instagram.com/", // [@INSTAGRAM]
  },
  ogImage: "/og-default.jpg",
};

export type NavItem = { label: string; href: string; match: string };

export const nav: NavItem[] = [
  { label: "Hírek", href: "/", match: "/hirek" },
  { label: "Média", href: "/media", match: "/media" },
  { label: "Rólunk", href: "/rolunk", match: "/rolunk" },
];

export const absoluteUrl = (path = "/") => `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
