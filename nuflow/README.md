# NuFlow – Magyar Limp Bizkit és Nu Metal/Rap portál

Next.js (App Router) + TypeScript + Tailwind CSS v4. Minden oldal statikusan generálódik (SSG), a tartalom JSON-fájlokból jön a `content/` mappából.

## Futtatás

```bash
npm install
cp .env.example .env.local   # állítsd be az oldal címét (NEXT_PUBLIC_SITE_URL)
npm run dev                  # fejlesztés: http://localhost:3000
npm run build && npm start   # éles build
```

Node 20 vagy újabb kell. A fontok (Anton, Bebas Neue, Oswald, Inter, JetBrains Mono, Space Grotesk – mind latin-ext, ő/ű rendben) helyben vannak a `@fontsource` csomagokban, a build nem tölt le semmit a Google-ről.

## Élesítés

A `npm run build` statikus weboldalt készít az `out/` mappába (`index.html` + fájlok). Ezt kell feltölteni:

- **Saját tárhelyre (FTP):** az `out/` mappa TARTALMÁT másold a tárhely gyökérkönyvtárába (pl. `public_html`). A `.htaccess` is legyen fent (rejtett fájl).
- **Netlify Drop:** húzd az `out/` mappát a https://app.netlify.com/drop oldalra – pár másodperc múlva kapsz egy nyilvános linket, utána saját domain is beköthető.
- **Vercel / Netlify GitHubról:** töltsd fel a projektet GitHubra, kösd össze, és minden módosítás után magától újraépül.

Helyben megnézni: `npx serve out` (vagy bármilyen statikus szerver). Az `index.html` fájlt közvetlenül, dupla kattintással megnyitva NEM működik helyesen, mert a fájlok a gyökérből (`/_next/…`) töltődnek.

## Projektstruktúra

```
app/
  layout.tsx              fontok, ticker, fejléc, lábléc, Tweaks panel, Tweaks-előtöltő szkript
  globals.css             DESIGN TOKENEK (CSS változók) + Tailwind téma + komponensstílusok
  page.tsx                Hírek (főoldal): szűrő, hero, "Még több", hírrács
  hirek/[slug]/           cikkoldal (NewsArticle + BreadcrumbList JSON-LD)
  hirek/kategoria/[slug]/ szűrt lista kategóriára  → /hirek/kategoria/numetal
  hirek/tag/[slug]/       szűrt lista tagre        → /hirek/tag/slipknot
  media/  rolunk/         Média (masonry + lightbox), Rólunk
  sitemap.ts  robots.ts   automatikus sitemap.xml és robots.txt
components/               UI-komponensek (Header, Ticker, Hero, ArticleCard, TweaksPanel, MediaGallery …)
lib/
  content.ts              ADATELÉRÉSI RÉTEG (getArticles, getArticleBySlug, getCategories, getTags, getMedia …)
  slug.ts                 slugify + uniqueSlug (magyar ékezetek) – az admin is ezt használja majd
  site.ts                 oldal-beállítások és a menü konfigurációs tömbje
  tweaks-config.ts        a Tweaks panel beállításai (konfigurációs tömb)
  seo.ts                  metaadat, Open Graph, Twitter Card, JSON-LD segédfüggvények
  types.ts                adatmodell típusai
content/
  categories.json  tags.json  media.json  articles/*.json
public/                   helykitöltő képek (cseréld saját vagy engedélyezett fotókra), og-default.jpg
```

## Design tokenek

Minden szín, font és méret CSS változó a `app/globals.css` elején (`--bg`, `--accent`, `--cat-lb`, `--cat-nm`, `--cat-rap`, `--ticker-bg`, `--gap`, `--chip` …). Tailwindben is elérhetők (`bg-surface`, `text-muted`, `border-line`, `font-head` …). A sötét téma a `[data-theme="dark"]` blokk.

Alapértékek: világos téma, akcent `#c1d750`, Limp Bizkit `#c20a0a`, Nu Metal `#b4b3ff`, Rap `#ff9500`, Friss-sáv `#292929`, kompakt rács, sima kártyastílus, S méretű matricák/szűrőgombok/tagek. A cím-hover piros (`--ttl-hover`).

## Tweaks panel

A jobb alsó sarokban lévő gomb. A beállítások a böngésző localStorage-ében maradnak. A panel a `lib/tweaks-config.ts` tömbjéből épül fel: új beállítás = egy új elem, megadva, melyik CSS-változót vagy `<html>` attribútumot írja. Élesben rejtett: csak fejlesztés közben (`npm run dev`) látszik. Ha élesben is kell, állítsd be a `NEXT_PUBLIC_SHOW_TWEAKS=true` környezeti változót (Vercelen: Settings → Environment Variables).

## Új cikk hozzáadása

1. Hozz létre egy fájlt: `content/articles/<slug>.json` (másold le egy meglévőt).
2. A `slug` a cím alapján: `slugify("Fred Durst új lemezt jelentett be!")` → `fred-durst-uj-lemezt-jelentett-be`.
3. Töltsd ki: `title`, `lead`, `coverImage` (16:9, ideálisan 1200×675), `categoryId`, `tagIds`, `publishedAt` (ISO dátum), `body`.
4. `featured: true` → bekerülhet a hero-ba (a 4 legfrissebb kiemelt jelenik meg).
5. A `body` blokkjai: `paragraph`, `heading`, `list` (`ordered`), `quote` (`cite`), `image` (`src`, `alt`, `caption`), `youtube` (`videoId` – a 11 karakteres azonosító).
6. A `readingTime` elhagyható, ilyenkor a szövegből számoljuk.

## Kategória és tag hozzáadása

Kódmódosítás nélkül, csak JSON-szerkesztéssel:

- **Kategória:** új elem a `content/categories.json`-ba (`id`, `name`, `slug`, `color`, `order`). A `color` lehet új CSS-változó (pl. `var(--cat-uj)`, ezt add hozzá a `globals.css`-hez) vagy hexa szín. A szűrő és az URL magától megjelenik.
- **Tag:** új elem a `content/tags.json`-ba (`id`, `name`, `slug`, `categoryId`). A `categoryId: null` tag csak a Médiában szűr.

## Később: admin és Supabase

- Az adatelérés a `lib/content.ts`-en megy át; a függvények már aszinkronok, így a JSON-olvasás egy az egyben cserélhető Supabase-lekérdezésre, a komponensek változatlanok maradnak.
- A médiaelemek (`content/media.json`) `src`/`thumbnail` mezője később Supabase Storage URL lesz; a domaint a `next.config.ts` `remotePatterns` listájába kell felvenni.
- A `/admin` útvonal helye fenntartva (a robots.txt már tiltja); a slug-javaslathoz a `lib/slug.ts` kész.

## SEO és Facebook

Oldalanként egyedi title, description, canonical; teljes Open Graph (`og:locale = hu_HU`, cikkeknél `article:published_time`, `article:section`, `article:tag`), Twitter Card, `fb:app_id` (a `NEXT_PUBLIC_FB_APP_ID` változóból). A Facebook-megosztás a sharer linket használja, ez a Facebook in-app böngészőjében is működik.
