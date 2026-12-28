import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { ShareButtons } from "@/components/ShareButtons";
import { Sticker } from "@/components/Sticker";
import { getArticleBySlug, getArticles, getCategories, getCategoryById, getRelatedArticles, getTags } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { articleMetadata, breadcrumbLd, newsArticleLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

async function load(slug: string) {
  const a = await getArticleBySlug(slug);
  if (!a) return null;
  const [category, allTags] = await Promise.all([getCategoryById(a.categoryId), getTags()]);
  const tags = a.tagIds.map((id) => allTags.find((t) => t.id === id)).filter((t): t is NonNullable<typeof t> => Boolean(t));
  return { a, category, tags };
}

export async function generateMetadata({ params }: Props) {
  const d = await load((await params).slug);
  return d ? articleMetadata(d.a, d.category, d.tags) : {};
}

export default async function ArticlePage({ params }: Props) {
  const d = await load((await params).slug);
  if (!d) notFound();
  const { a, category, tags } = d;
  const [related, fresh, categories] = await Promise.all([getRelatedArticles(a, 3), getArticles({ limit: 5 }), getCategories()]);
  const freshOther = fresh.filter((f) => f.id !== a.id).slice(0, 4);
  // Rövid morzsamenü: Home / kategória (a cím már ott van alatta, a Hírek = főoldal).
  const catCrumb: Crumb[] = category ? [{ name: category.heading || category.name, href: `/hirek/kategoria/${category.slug}` }] : [];
  // Látható morzsamenü: Hírek / Kategória (a felhasználó kérése; a Hírek maga a főoldal, ezért nincs külön "Home").
  const crumbs: Crumb[] = [{ name: "Hírek", href: "/" }, ...catCrumb];
  const ldCrumbs: Crumb[] = [{ name: "Home", href: "/" }, ...catCrumb, { name: a.title }];
  const url = absoluteUrl(`/hirek/${a.slug}`);
  const catOf = (id: string) => categories.find((c) => c.id === id);

  return (
    <main className="mx-auto max-w-[1240px] px-6 pb-24 pt-3.5">
      <JsonLd data={[newsArticleLd(a, category, tags), breadcrumbLd(ldCrumbs, `/hirek/${a.slug}`)]} />
      <Breadcrumbs items={crumbs} />
      <article>
        <header className="mb-9 flex max-w-[980px] flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {category && (
              <Link href={`/hirek/kategoria/${category.slug}`} className="relative">
                <Sticker category={category} tilt />
              </Link>
            )}
            {tags.map((t) => (
              <Link key={t.id} href={t.categoryId ? `/hirek/tag/${t.slug}` : "/media"} className="tag-chip">#{t.name}</Link>
            ))}
          </div>
          <h1 className="head as-typed m-0 text-[clamp(36px,4.6vw,68px)] leading-[.96]">{a.title}</h1>
          <p className="m-0 text-[22px] leading-normal text-muted">{a.lead}</p>
          <div className="flex flex-wrap items-center gap-[18px] border-t border-line pt-3.5 font-label text-[13px] text-muted">
            <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time>
            <span>{a.readingTime} PERC OLVASÁS</span>
          </div>
        </header>

        <figure className="mb-8 mt-0">
          <div className="relative aspect-video overflow-hidden bg-[#1a1a1c]">
            <Image src={a.coverImage} alt={a.coverCaption || a.title} fill priority sizes="(min-width:1240px) 1192px, 100vw" className="object-cover" />
          </div>
          {a.coverCaption && <figcaption className="mt-2.5 font-label text-[13px] text-muted">▲ {a.coverCaption}</figcaption>}
        </figure>

        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="max-w-[720px]">
            <ArticleBody blocks={a.body} />
            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t-[3px] border-text pt-5">
              <ShareButtons url={url} title={a.title} />
              <Link href="/" className="ml-auto inline-flex min-h-12 items-center font-label text-[13px] hover:text-[var(--ttl-hover)]">← Vissza a hírekhez</Link>
            </div>
          </div>

          <aside aria-label="Kapcsolódó és friss cikkek" className="flex flex-col gap-10 lg:sticky lg:top-24 lg:self-start">
            {related.length > 0 && (
              <section>
                <h2 className="head m-0 mb-2.5 border-b-[3px] border-text pb-1.5 text-[30px]">Kapcsolódó</h2>
                <ul className="m-0 list-none p-0">
                  {related.map((r) => (
                    <li key={r.id} className="card relative gap-3.5 border-b border-line bg-transparent py-3">
                      <span className="card__media relative h-[84px] w-[84px] flex-none">
                        <Image src={r.coverImage} alt="" fill sizes="84px" className="object-cover" />
                      </span>
                      <span className="flex min-w-0 flex-col gap-1.5">
                        <span className="font-label text-[11px] font-bold" style={{ color: r.categoryId === "limpbizkit" ? "var(--cat-lb)" : "var(--muted)" }}>{catOf(r.categoryId)?.name.toUpperCase()}</span>
                        <Link href={`/hirek/${r.slug}`} className="head as-typed card__title card__link text-xl leading-[1.05]">{r.title}</Link>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section>
              <h2 className="head m-0 mb-2.5 border-b-[3px] border-text pb-1.5 text-[30px]">Friss</h2>
              <ol className="m-0 list-none p-0">
                {freshOther.map((f, i) => (
                  <li key={f.id} className="card relative items-baseline gap-3.5 border-b border-line bg-transparent py-3">
                    <span aria-hidden className="flex-none font-head text-[34px] leading-none" style={{ color: "transparent", WebkitTextStroke: "1.5px var(--accent)" }}>{String(i + 1).padStart(2, "0")}</span>
                    <Link href={`/hirek/${f.slug}`} className="card__title card__link text-base font-semibold leading-snug">{f.title}</Link>
                  </li>
                ))}
              </ol>
            </section>
          </aside>
        </div>
      </article>
    </main>
  );
}
