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

## Élesítés (Vercel)

A projekt Vercelen fut, GitHubról épül: minden push (az admin mentései is) új buildet indít, ami 1–2 perc. A nyilvános oldalak build közben statikus HTML-ként készülnek el; csak az `/admin` fut szerveren. Ezért a projekt már nem statikus export: az `out/` mappás FTP-feltöltés nem működik vele.

Vercel beállítások:
- **Settings → Build and Deployment → Root Directory:** `nuflow` (a repóban ebben a mappában van a Next-projekt).
- **Settings → Environment Variables:** lásd az [Admin](#admin-felület-admin) részt.

## Admin felület (`/admin`)

Cikk írása, szerkesztése és törlése; tagkezelés (új, átnevezés, kategória, cikkekhez rendelés, törlés); Média galéria (kép feltöltése, YouTube-videó, szerkesztés, törlés). Belépés egy jelszóval, csak egy admin van.

**Működés:** a mentés a GitHub API-n keresztül EGY commitot készít a `main` ágra (a cikk JSON-ja, a képek és szükség esetén a `tags.json` együtt), utána a Vercel újraépít. A képeket a böngésző feltöltés előtt kicsinyíti (JPEG, legfeljebb 1920 px), és ilyenkor a metaadatok, például a GPS-hely is lekerülnek. Törléskor (és képcserénél) a már sehol nem használt képfájlok is törlődnek a repóból; a git-előzményekben megmaradnak.

**Környezeti változók** (Vercelen Production; helyben `.env.local`, minta: `.env.example`):

| Változó | Érték |
|---|---|
| `ADMIN_PASSWORD` | a belépési jelszó |
| `SESSION_SECRET` | legalább 32 véletlen karakter |
| `GITHUB_TOKEN` | fine-grained token: csak a `limpeti/nuflowlb` repóhoz, *Contents: Read and write* |
| `GITHUB_REPO` | `limpeti/nuflowlb` |
| `GITHUB_BRANCH` | `main` |
| `GITHUB_DIR` | `nuflow` (a Next-projekt mappája a repóban) |

**Helyi mód:** `npm run dev` alatt, `GITHUB_TOKEN` nélkül a mentés közvetlenül a helyi fájlokba megy (a fejlécben „HELYI MÓD” felirat jelzi). Így élesítés nélkül is kipróbálható. Éles buildben token nélkül az admin hibát jelez.

**Fontos:** az admin a GitHubon commitol. Mielőtt a gépeden szerkesztenél, futtass `git pull`-t.

## Projektstruktúra

```
app/
  layout.tsx              fontok, téma- és Tweaks-előtöltő szkript (minden oldalra)
  (site)/layout.tsx       a nyilvános oldalak kerete: ticker, fejléc, lábléc, Tweaks panel
  (site)/…                a nyilvános oldalak (a zárójeles mappanév nem része az URL-nek)
  admin/                  admin felület (belepes/, (panel)/ oldalak, api/ végpontok)
  globals.css             DESIGN TOKENEK (CSS változók) + Tailwind téma + komponensstílusok
  page.tsx                Hírek (főoldal): szűrő, hero, "Még több", hírrács
  hirek/[slug]/           cikkoldal (NewsArticle + BreadcrumbList JSON-LD)
  hirek/kategoria/[slug]/ szűrt lista kategóriára  → /hirek/kategoria/numetal
  hirek/tag/[slug]/       szűrt lista tagre        → /hirek/tag/slipknot
  media/  rolunk/         Média (masonry + lightbox), Rólunk
  sitemap.ts  robots.ts   automatikus sitemap.xml és robots.txt
components/               UI-komponensek (Header, Ticker, Hero, ArticleCard, TweaksPanel, MediaGallery …)
  admin/                  az admin kliensoldali komponensei (szerkesztő, tag- és médiakezelő)
lib/
  admin/                  admin szerveroldal: belépés (auth.ts), GitHub/helyi tároló (store.ts), műveletek (ops.ts)
  content.ts              ADATELÉRÉSI RÉTEG (getArticles, getArticleBySlug, getCategories, getTags, getMedia …)
  slug.ts                 slugify + uniqueSlug (magyar ékezetek) – az admin is ezt használja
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

## Új cikk hozzáadása kézzel

Az admin felületen egyszerűbb; kézzel így megy:

1. Hozz létre egy fájlt: `content/articles/<slug>.json` (másold le egy meglévőt).
2. A `slug` a cím alapján: `slugify("Fred Durst új lemezt jelentett be!")` → `fred-durst-uj-lemezt-jelentett-be`.
3. Töltsd ki: `title`, `lead`, `coverImage` (16:9, ideálisan 1200×675), `categoryId`, `tagIds`, `publishedAt` (ISO dátum), `body`.
4. `featured: true` → bekerülhet a hero-ba (a 4 legfrissebb kiemelt jelenik meg). `pinned: true` → ez a cikk áll a hero fő (nagy) helyén, a frissebbek a mellette lévő három helyre kerülnek; egyszerre csak egy cikk lehet rögzítve.
5. A `body` blokkjai: `paragraph`, `heading`, `list` (`ordered`), `quote` (`cite`), `image` (`src`, `alt`, `caption`), `youtube` (`videoId` – a 11 karakteres azonosító).
6. A `readingTime` elhagyható, ilyenkor a szövegből számoljuk.

## Kategória és tag hozzáadása

Kódmódosítás nélkül, csak JSON-szerkesztéssel:

- **Kategória:** új elem a `content/categories.json`-ba (`id`, `name`, `slug`, `color`, `order`). A `color` lehet új CSS-változó (pl. `var(--cat-uj)`, ezt add hozzá a `globals.css`-hez) vagy hexa szín. A szűrő és az URL magától megjelenik.
- **Tag:** új elem a `content/tags.json`-ba (`id`, `name`, `slug`, `categoryId`). A `categoryId: null` tag csak a Médiában szűr.

## Később: Supabase

- Az adatelérés a `lib/content.ts`-en megy át; a függvények már aszinkronok, így a JSON-olvasás egy az egyben cserélhető Supabase-lekérdezésre, a komponensek változatlanok maradnak.
- A médiaelemek (`content/media.json`) `src`/`thumbnail` mezője később Supabase Storage URL lesz; a domaint a `next.config.ts` `remotePatterns` listájába kell felvenni.
- A `/admin` útvonal helye fenntartva (a robots.txt már tiltja); a slug-javaslathoz a `lib/slug.ts` kész.

## SEO és Facebook

Oldalanként egyedi title, description, canonical; teljes Open Graph (`og:locale = hu_HU`, cikkeknél `article:published_time`, `article:section`, `article:tag`), Twitter Card, `fb:app_id` (a `NEXT_PUBLIC_FB_APP_ID` változóból). A Facebook-megosztás a sharer linket használja, ez a Facebook in-app böngészőjében is működik.
