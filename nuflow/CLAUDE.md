# NuFlow – útmutató Claude-nak

Magyar Limp Bizkit rajongói portál, nu metal és rap témákkal (nuflow.hu). Az oldal nyelve magyar; a felhasználóval is magyarul beszélj.

## Stack és parancsok

- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, React 19. A dinamikus útvonalakon a `params` Promise (`const { slug } = await params`).
- Vercelen fut, GitHubról épül (Root Directory: `nuflow`). NINCS `output: "export"`: a nyilvános oldalak SSG-vel statikusak (`generateStaticParams`, `dynamicParams = false`), csak az `/admin` fut szerveren. `trailingSlash: true`, `images.unoptimized`.
- Fontok helyben, `@fontsource` csomagokból (`app/layout.tsx`), nem `next/font/google`.
- `npm run dev` · `npm run build` (kimenet: `out/`) · `npm run lint` (= `tsc --noEmit`).
- Környezeti változók: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FB_APP_ID`, az adminhoz `ADMIN_PASSWORD`, `SESSION_SECRET`, `GITHUB_TOKEN`, `GITHUB_REPO`, `GITHUB_BRANCH`, `GITHUB_DIR`, az „Írj nekünk” űrlaphoz `NEXT_PUBLIC_WEB3FORMS_KEY` (lásd `.env.example`). Az űrlap (`components/ContactForm.tsx`) a Web3Forms API-n küld a nuflow.stuff@gmail.com címre, `botcheck` spamcsapdával; kulcs nélkül mailto-ra esik vissza.
- **Látogatottság:** Vercel Web Analytics (`<Analytics />` az `app/(site)/layout.tsx`-ben, süti nélkül, hozzájárulás nem kell; a Vercel Analytics fülén kell bekapcsolni). Tervben: GA4 + visszafogott süti-hozzájárulási sáv (GDPR); a kettő együtt fut, a Vercel a valós összlétszám, a GA4 a részletek.
- Útvonal-csoportok: a nyilvános oldalak az `app/(site)/` alatt vannak (keretük: `components/SiteChrome.tsx`), a gyökér `app/layout.tsx` csak a html/body + fontok + előtöltő szkriptek.

## Felépítés – a lényeg

- **Adatelérés csak a `lib/content.ts`-en át.** A komponensek soha nem olvassák közvetlenül a `content/` JSON-okat. Ez az absztrakció teszi lehetővé, hogy a forrás később Supabase legyen a komponensek módosítása nélkül.
- **Slug:** mindig a `lib/slug.ts` `slugify` / `uniqueSlug` függvényével (magyar ékezetek: á→a, ő→o, ű→u …).
- **Tartalom:** `content/categories.json`, `tags.json`, `media.json`, `articles/*.json`. Típusok: `lib/types.ts`. Kategória és tag bővítése kódmódosítás nélkül, csak JSON-nal kell hogy működjön. Kategóriánként opcionális: `navName` (menügomb), `heading` (kategóriaoldal nagy címe, morzsamenü, böngészőfül-cím: „{heading} hírek”), `subtitle` (kis alcím), `seoDescription` (meta description). A Limp Bizkit becenevet kapott: menü „NuStuff”, fejléc „NuStuff – Limp Bizkit” / „Everything about Limp Bizkit”; a kártyák kategóriacímkéje (Sticker) és az URL marad „Limp Bizkit” / `limpbizkit`.
- **Menü:** `lib/site.ts` `nav` tömb. **Tweaks panel:** `lib/tweaks-config.ts` `TWEAKS` tömb (új beállítás = új elem). Élesben rejtett, csak `npm run dev` alatt látszik (vagy `NEXT_PUBLIC_SHOW_TWEAKS=true`).
- **SEO:** `lib/seo.ts` (metaadat, Open Graph `hu_HU`, Twitter Card, JSON-LD: Organization/WebSite, NewsArticle, BreadcrumbList); `app/sitemap.ts`, `app/robots.ts`. A cikk nélküli tag-oldalak noindex, follow-t kapnak, kimaradnak a sitemapből és a kategória szűrősorából (`getTagsByCategory`); első cikkel automatikusan visszakerülnek. Az `absoluteUrl` oldalaknál perjelre végződik (trailingSlash).
- **URL-ek:** `/` (Hírek), `/hirek/kategoria/[slug]`, `/hirek/tag/[slug]`, `/hirek/[slug]`, `/media`, `/rolunk`, `/admin` (robots tiltja, noindex).

## Design-szabályok (a felhasználóval kialakítva – ne térj el tőlük kérés nélkül)

A design forrása a Claude Design vásznon van; a tokenek a `app/globals.css` elején. Minden érték CSS változó – új színt, méretet ne égess be, hanem tokent használj.

- **Téma:** alapból világos (`--bg #f1efe9`, `--surface #e4e1d8`, `--text #0f0f10`, `--muted #55555b`, `--line #c9c5b9`). Van sötét téma is (`[data-theme="dark"]`).
- **Fejléc és lábléc mindig fekete** (`--chrome-*`), világos témában is. A „Friss” ticker sávja `--ticker-bg #292929`, hoverre megáll.
- **Színek:** akcent `#c1d750` (lime), Limp Bizkit `#c20a0a`, Nu Metal `#b4b3ff`, Rap `#ff9500` (narancs). Kártyastílus: sima (hoverre emelkedés + lágy árnyék). Logó: NUFLOW, a „NU” akcentszínű, döntött dobozban. Világos/sötét téma gomb a fejlécben (alap: világos). Színes kitöltésen mindig sötét szöveg (`--ink`).
- **Kategóriamatricák:** a Limp Bizkit az „alap” kategória (a hírek ~80%-a), ezért **fekete matrica kis piros négyzettel, egyenesen**. A Nu Metal és a Rap kitöltött, színes, **−2°-ban döntött** matricát kap. Ne legyen minden kártyán piros címke.
- **Cím-hover: piros** (`--ttl-hover`, a `--cat-lb`-ből; világos témán sötétebb). Aláhúzásos hover NEM kell – a felhasználó kifejezetten elutasította.
- **Hírrács:** egyforma kártyák (nincs dupla széles/magas), 16:9 kép, lead max. 3 sor, dátum + olvasási idő alul egy vonalban; 1 → 2 (768) → 3 (1024) → 4 (1200) oszlop.
- **Hero:** 1 kiemelt cikk 16:9 képpel + 3 oldalsó poszt; 1024 px fölött a két oszlop mindig egyforma magas, az oldalsó posztok képe a kártya magasságát tölti ki. 1024 alatt az oldalsó posztok képe fix négyzet (nem nyúlik meg): 600–1023 px 150 px + 2 soros lead; 600 px alatt (telefon) 112 px, lead nélkül, 19 px-es cím (a felhasználó kérése, `globals.css` `.side-*`). Alatta a „MÉG TÖBB” döntött matrica a vonal elején. Sorrend (`getHeroArticles`): a rögzített fő cikk (`pinned: true`, egyszerre csak egy; az admin mentéskor a többiről leveszi), utána a `featured` cikkek dátum szerint, végül a legfrissebbek.
- **Kategória-szűrő:** a hero fölött, a tagekkel együtt; NEM ragad. Görgetéskor csak a NUFLOW logósor marad fent (kompaktabb lesz).
- **Méretek (alap):** kompakt rács, S méretű matricák, szűrőgombok és tagek.
- **Tipográfia:** címsorok Anton, csupa nagybetű – KIVÉVE a cikkcímeket (kártyák, hero, cikkoldal), a cikk alcímeit és az idézeteket: ezek úgy jelennek meg, ahogy a szerző beírta (`.head.as-typed`, a felhasználó kérése); címkék/dátumok JetBrains Mono; folyószöveg Inter 17–18px; alcím Space Grotesk. A logó: NUFLOW, a „FLOW” akcentszínnel.
- **Favicon** (a felhasználó választása): lime háttér, fekete, egyenes „NU” (Anton). Fájlok: `app/favicon.ico` (16/32/48, RGBA PNG-kkel – a Turbopack RGB-t nem fogad el), `app/icon.png` (192), `app/apple-icon.png` (180). Logóképek (Facebook stb.) a repón kívül: `NuFlow/NuFlow-logo/`.
- **Logó** minden oldalon a főoldalra visz. A morzsamenü a cikkoldalon „Hírek / Kategória”, a Média és Rólunk oldalon „Home / …”, a főoldalon és a kategórianézetben nincs.
- A felhasználó a „gagyi”, túldíszített megoldásokat nem szereti: inkább kevesebb, de tudatos elem.

## Minőségi elvárások

- Akadálymentesség: valódi `<button>`/`<a>`, aria-labelek, látható fókusz, 44px célterület, WCAG AA kontraszt.
- `prefers-reduced-motion` és a Tweaks „Animációk ki” minden animációt kikapcsol.
- Mobile-first; a Facebook in-app böngészőben is működjön (pl. `100dvh`, sharer link a megosztáshoz).
- Szerzői jog: a Limp Bizkit hivatalos logóját és promófotóit ne generáld és ne töltsd le; a képek saját vagy engedélyezett fotók. Hírszöveget ne másolj át más oldalról, saját szavakkal írd.

## Admin felület (GitHub-alapú, elkészült)

- **Oldalak:** `/admin` (cikklista), `/admin/cikkek/uj`, `/admin/cikkek/[id]`, `/admin/tagek`, `/admin/media`, `/admin/belepes`. Kliens-komponensek: `components/admin/`.
- **Belépés:** egy jelszó (`ADMIN_PASSWORD`) → HMAC-aláírt httpOnly süti (`SESSION_SECRET`, 7 nap, path `/admin`). Minden oldal `requireAdminPage()`-et, minden API `guardApi()`-t hív (süti + Origin-ellenőrzés). `lib/admin/auth.ts`.
- **Tároló:** `lib/admin/store.ts`. GitHub módban a tartalmat a repó aktuális állapotából olvassa (GraphQL), a mentés EGY commit a Git Data API-val (blob → tree → commit → ref), ütközésnél újrapróbál. `GITHUB_TOKEN` nélkül, `npm run dev` alatt **helyi mód**: a projekt fájljait írja. Az útvonalak a Next-projekt gyökeréhez képest értendők; a repóbeli előtagot a `GITHUB_DIR` adja.
- **Műveletek:** `lib/admin/ops.ts` (cikk mentése/törlése, tag mentése cikkekhez rendeléssel/törlése mindenhonnan, média). Kliens–szerver közös típusok: `lib/admin/shared.ts`. Az admin a saját adatait közvetlenül a tárolóból olvassa, nem a `lib/content.ts`-ből (az a build-idejű, nyilvános adatforrás).
- **Képek:** a már optimalizált WebP/JPEG/PNG (belefér a max. méretbe, ≤ 1,5 MB, nincs EXIF/XMP) változatlanul megy fel (a felhasználó előre tömörít WebP-be); egyébként a böngésző kicsinyíti és JPEG-be menti (`prepareImage`, ez a GPS-t is leveszi), a szerkesztőben `upload:<kulcs>` hivatkozásként szerepelnek, a szerver `public/images/cikkek/` vagy `public/images/media/` alá menti őket. Cikk vagy médiaelem törlésekor, illetve kép cseréjekor a már sehol nem használt képek törlődnek a repóból (a felhasználó kérése, `orphanDeletes` az `ops.ts`-ben); csak a `public/images/cikkek` és `public/images/media` mappából, és csak ha más cikk vagy médiaelem nem hivatkozik rájuk. A git-előzményekben megmaradnak. Az admin a képeket a `/admin/api/raw/?p=/images/...` végponton mutatja, így a még ki nem élesedetteket is. A Vercel kéréshatára kb. 4,5 MB.
- A kategóriák nem szerkeszthetők az adminban, csak választhatók (a felhasználó döntése); a tagek teljesen kezelhetők.
- **Bekezdésformázás:** a `paragraph` blokk szövegében egyszerű jelölés lehet: `**félkövér**`, `## alcím`, `- felsorolás`, `1. számozott`; a sortörések megmaradnak, az üres sor új bekezdést kezd. Bekezdések közti térköz 16px, alcím 30px (`lib/richtext.ts`, megjelenítés: `components/ArticleBody.tsx`, admin gombsor: `components/admin/RichTextarea.tsx`).
- **Idézet:** zöld (akcent) függőleges vonal a szöveghasáb bal szélén, félkövér Space Grotesk 30px (a felhasználó kérése, a régi dobozos „ jeles forma helyett).
- Admin-stílusok: `.adm-*` osztályok a `globals.css`-ben, ugyanazokkal a tokenekkel; törlés színe `--danger`.

## Hátralévő tartalmi teendők

- `lib/site.ts`: Facebook- és Instagram-link (az e-mail cím kész: nuflow.stuff@gmail.com; a Rólunk oldalon `CopyEmail` másolás gombbal).
- `public/images/`: a generált helykitöltő képek cseréje valódi fotókra; a minta cikkek (`content/articles/`) cseréje vagy törlése.

## Keresés
- `/kereses/?q=…` oldal, fejlécben nagyító gomb (mobilon is).
- Build közben `app/search-index.json/route.ts` készít indexet (cím, lead, kategória, tagek, cikktörzs), a `components/SearchClient.tsx` ebben keres a böngészőben; ékezetfüggetlen (`lib/search.ts`), minden szónak egyeznie kell, címtalálat előrébb.
- Supabase-re váltáskor az index helyett lehet adatbázis-keresés.

## Később: Supabase (ha egyszer kell)
Azonnali megjelenés vagy több szerző esetén: a `lib/content.ts` függvényei Supabase-lekérdezésre cserélhetők, az admin `store.ts`-e pedig egy harmadik tárolóval bővíthető.
