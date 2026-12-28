// Az adatmodell típusai. A JSON-fájlok (és később a Supabase-táblák) ezt a formát követik.

export type Category = {
  id: string;
  name: string;
  slug: string;
  /** CSS-szín, pl. "var(--cat-lb)" – a tokenekből jön, így a Tweaks panel is átszínezi */
  color: string;
  order: number;
  /** Opcionális becenév a kategória-menüben (pl. "NuStuff"); ha nincs, a name látszik. */
  navName?: string;
  /** Opcionális nagy cím a kategóriaoldalon és a morzsamenüben (pl. "NuStuff – Limp Bizkit"); ha nincs, a name. */
  heading?: string;
  /** Opcionális kis alcím a kategóriaoldal nagy címe alatt. */
  subtitle?: string;
  /** Opcionális Google-leírás (meta description) a kategóriaoldalhoz; ha nincs, az általános szöveg. */
  seoDescription?: string;
};

export type Tag = {
  id: string;
  name: string;
  slug: string;
  /** A tag melyik kategória alá tartozik a szűrőben. null = csak a Médiában használt általános tag. */
  categoryId: string | null;
};

export type Block =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "quote"; text: string; cite?: string }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "youtube"; videoId: string; title?: string };

export type Article = {
  id: string;
  slug: string;
  title: string;
  lead: string;
  coverImage: string;
  coverCaption?: string;
  categoryId: string;
  tagIds: string[];
  author: string;
  publishedAt: string; // ISO 8601
  updatedAt?: string;
  readingTime?: number; // perc; ha hiányzik, a törzsből számoljuk
  featured?: boolean;
  /** A hero fő (nagy) helyére rögzítve; egyszerre csak egy cikknél lehet igaz. */
  pinned?: boolean;
  body: Block[];
  seo?: { metaTitle?: string; metaDescription?: string; ogImage?: string };
};

/** Médiaelem. A src/thumbnail később Supabase Storage URL lesz; YouTube-nál a src a videó azonosítója. */
export type MediaItem = {
  id: string;
  type: "image" | "youtube";
  src: string;
  thumbnail: string;
  alt: string;
  title: string;
  tags: string[];
  width: number;
  height: number;
};
