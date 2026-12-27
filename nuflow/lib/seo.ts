import type { Metadata } from "next";
import { absoluteUrl, site } from "./site";
import type { Article, Category, Tag } from "./types";
import type { Crumb } from "@/components/Breadcrumbs";

/** Közös metaadat: title, description, canonical, Open Graph (hu_HU, 1200×630), Twitter Card, fb:app_id. */
export function pageMetadata(opts: { title: string; description: string; path: string; image?: string; type?: "website" | "article" }): Metadata {
  const url = absoluteUrl(opts.path);
  const image = absoluteUrl(opts.image || site.ogImage);
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      type: opts.type || "website",
      url,
      title: opts.title,
      description: opts.description,
      siteName: site.name,
      locale: site.locale,
      images: [{ url: image, width: 1200, height: 630, alt: opts.title }],
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: [image] },
    other: site.fbAppId ? { "fb:app_id": site.fbAppId } : undefined,
  };
}

export function articleMetadata(a: Article, category: Category | null, tags: Tag[]): Metadata {
  const title = a.seo?.metaTitle || a.title;
  const description = a.seo?.metaDescription || a.lead;
  const base = pageMetadata({ title, description, path: `/hirek/${a.slug}`, image: a.seo?.ogImage || a.coverImage, type: "article" });
  return {
    ...base,
    authors: [{ name: a.author }],
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: a.publishedAt,
      modifiedTime: a.updatedAt || a.publishedAt,
      section: category?.name,
      tags: tags.map((t) => t.name),
      authors: [a.author],
    },
  };
}

export function organizationLd() {
  return [
    { "@context": "https://schema.org", "@type": "Organization", name: site.name, url: site.url, logo: absoluteUrl(site.ogImage), sameAs: Object.values(site.social).filter(Boolean) },
    { "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url, inLanguage: "hu-HU", description: site.description },
  ];
}

export function newsArticleLd(a: Article, category: Category | null, tags: Tag[]) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.title,
    description: a.lead,
    image: [absoluteUrl(a.coverImage)],
    datePublished: a.publishedAt,
    dateModified: a.updatedAt || a.publishedAt,
    author: [{ "@type": "Organization", name: a.author }],
    publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: absoluteUrl(site.ogImage) } },
    mainEntityOfPage: absoluteUrl(`/hirek/${a.slug}`),
    articleSection: category?.name,
    keywords: tags.map((t) => t.name).join(", "),
    inLanguage: "hu-HU",
  };
}

export function breadcrumbLd(items: Crumb[], currentPath: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absoluteUrl(c.href || currentPath) })),
  };
}
