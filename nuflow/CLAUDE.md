# NuFlow – útmutató Claude-nak

Magyar Limp Bizkit rajongói portál, nu metal és rap témákkal (nuflow.hu). Az oldal nyelve magyar; a felhasználóval is magyarul beszélj.

## Stack és parancsok

- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, React 19. A dinamikus útvonalakon a `params` Promise (`const { slug } = await params`).
- Statikus export (`output: "export"`, `trailingSlash: true`, `images.unoptimized`) – Vercelen fut, GitHubról épül.
- Fontok helyben, `@fontsource` csomagokból (`app/layout.tsx`), nem `next/font/google`.
- `npm run dev` · `npm run build` (kimenet: `out/`) · `npm run lint` (= `tsc --noEmit`).
- Környezeti változók: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FB_APP_ID` (lásd `.env.example`).

## Felépítés – a lényeg

- **Adatelérés csak a `lib/content.ts`-en át.** A komponensek soha nem olvassák közvetlenül a `content/` JSON-okat. Ez az absztrakció teszi lehetővé, hogy a forrás később Supabase legyen a komponensek módosítása nélkül.
- **Slug:** mindig a `lib/slug.ts` `slugify` / `uniqueSlug` függvényével (magyar ékezetek: á→a, ő→o, ű→u …).
- **Tartalom:** `content/categories.json`, `tags.json`, `media.json`, `articles/*.json`. Típusok: `lib/types.ts`. Kategória és tag bővítése kódmódosítás nélkül, csak JSON-nal kell hogy működjön.
- **Menü:** `lib/site.ts` `nav` tömb. **Tweaks panel:** `lib/tweaks-config.ts` `TWEAKS` tömb (új beállítás = új elem). Élesben rejtett, csak `npm run dev` alatt látszik (vagy `NEXT_PUBLIC_SHOW_TWEAKS=true`).
- **SEO:** `lib/seo.ts` (metaadat, Open Graph `hu_HU`, Twitter Card, JSON-LD: Organization/WebSite, NewsArticle, BreadcrumbList); `app/sitemap.ts`, `app/robots.ts`.
- **URL-ek:** `/` (Hírek), `/hirek/kategoria/[slug]`, `/hirek/tag/[slug]`, `/hirek/[slug]`, `/media`, `/rolunk`. A `/admin` helye fenntartva (robots tiltja).

## Design-szabályok (a felhasználóval kialakítva – ne térj el tőlük kérés nélkül)

A design forrása a Claude Design vásznon van; a tokenek a `app/globals.css` elején. Minden érték CSS változó – új színt, méretet ne égess be, hanem tokent használj.

- **Téma:** alapból világos (`--bg #f1efe9`, `--surface #e4e1d8`, `--text #0f0f10`, `--muted #55555b`, `--line #c9c5b9`). Van sötét téma is (`[data-theme="dark"]`).
- **Fejléc és lábléc mindig fekete** (`--chrome-*`), világos témában is. A „Friss” ticker sávja `--ticker-bg #292929`, hoverre megáll.
- **Színek:** akcent `#c1d750` (lime), Limp Bizkit `#c20a0a`, Nu Metal `#b4b3ff`, Rap `#ff9500` (narancs). Kártyastílus: sima (hoverre emelkedés + lágy árnyék). Logó: NUFLOW, a „NU” akcentszínű, döntött dobozban. Világos/sötét téma gomb a fejlécben (alap: világos). Színes kitöltésen mindig sötét szöveg (`--ink`).
- **Kategóriamatricák:** a Limp Bizkit az „alap” kategória (a hírek ~80%-a), ezért **fekete matrica kis piros négyzettel, egyenesen**. A Nu Metal és a Rap kitöltött, színes, **−2°-ban döntött** matricát kap. Ne legyen minden kártyán piros címke.
- **Cím-hover: piros** (`--ttl-hover`, a `--cat-lb`-ből; világos témán sötétebb). Aláhúzásos hover NEM kell – a felhasználó kifejezetten elutasította.
- **Hírrács:** egyforma kártyák (nincs dupla széles/magas), 16:9 kép, lead max. 3 sor, dátum + olvasási idő alul egy vonalban; 1 → 2 (768) → 3 (1024) → 4 (1200) oszlop.
- **Hero:** 1 kiemelt cikk 16:9 képpel + 3 oldalsó poszt; a két oszlop mindig egyforma magas, az oldalsó posztok képe a kártya magasságát tölti ki. Alatta a „MÉG TÖBB” döntött matrica a vonal elején.
- **Kategória-szűrő:** a hero fölött, a tagekkel együtt; NEM ragad. Görgetéskor csak a NUFLOW logósor marad fent (kompaktabb lesz).
- **Méretek (alap):** kompakt rács, S méretű matricák, szűrőgombok és tagek.
- **Tipográfia:** címsorok Anton, csupa nagybetű; címkék/dátumok JetBrains Mono; folyószöveg Inter 17–18px; alcím Space Grotesk. A logó: NUFLOW, a „FLOW” akcentszínnel.
- **Logó** minden oldalon a főoldalra visz. A morzsamenü a cikk, Média, Rólunk oldalon van (Home / …), a főoldalon és a kategórianézetben nincs.
- A felhasználó a „gagyi”, túldíszített megoldásokat nem szereti: inkább kevesebb, de tudatos elem.

## Minőségi elvárások

- Akadálymentesség: valódi `<button>`/`<a>`, aria-labelek, látható fókusz, 44px célterület, WCAG AA kontraszt.
- `prefers-reduced-motion` és a Tweaks „Animációk ki” minden animációt kikapcsol.
- Mobile-first; a Facebook in-app böngészőben is működjön (pl. `100dvh`, sharer link a megosztáshoz).
- Szerzői jog: a Limp Bizkit hivatalos logóját és promófotóit ne generáld és ne töltsd le; a képek saját vagy engedélyezett fotók. Hírszöveget ne másolj át más oldalról, saját szavakkal írd.

## Következő lépés: admin felület

Még nincs eldöntve, melyik legyen (kérdezd meg a felhasználót):
1. **GitHub-alapú admin** – a cikkek JSON-fájlként a repóba kerülnek, a Vercel 1–2 perc alatt újraépít. Nem kell adatbázis.
2. **Supabase** – adatbázis + Storage a képeknek, azonnali megjelenés, több szerző. Ehhez az `output: "export"` sort ki kell venni a `next.config.ts`-ből (szerveres üzem a Vercelen), és a `lib/content.ts` függvényeit Supabase-lekérdezésre kell cserélni.

Elvárt funkciók: cikkszerkesztő a blokktípusokkal (paragraph, heading, list, quote, image, youtube), slug automatikus javaslata a címből (kézzel felülírható), kategória- és tagkezelés, képfeltöltés, előnézet.

## Hátralévő tartalmi teendők

- `lib/site.ts`: valódi e-mail cím, Facebook- és Instagram-link.
- `public/images/`: a generált helykitöltő képek cseréje valódi fotókra; a minta cikkek (`content/articles/`) cseréje vagy törlése.
- A Rólunk oldal bemutatkozó szövegei (most `[…]` helykitöltők).

## Keresés
- `/kereses/?q=…` oldal, fejlécben nagyító gomb (mobilon is).
- Build közben `app/search-index.json/route.ts` készít indexet (cím, lead, kategória, tagek, cikktörzs), a `components/SearchClient.tsx` ebben keres a böngészőben; ékezetfüggetlen (`lib/search.ts`), minden szónak egyeznie kell, címtalálat előrébb.
- Supabase-re váltáskor az index helyett lehet adatbázis-keresés.
