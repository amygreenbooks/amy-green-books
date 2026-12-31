import { MetadataRoute } from "next";

import { getBooks, getHistoryPages, getPages } from "@/lib/content";
import { domain } from "@/lib/siteConfig";

export const dynamic = "force-static";

function toLastModified(date?: string): Date {
  if (!date) return new Date();
  const parsed = Date.parse(date);
  return Number.isNaN(parsed) ? new Date() : new Date(parsed);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const books = (await getBooks()).map((b) => ({
    url: `${domain}/books/${b.id}`,
    lastModified: toLastModified(b.frontmatter.date),
  }));

  const pages = (await getPages()).map((p) => ({
    url: `${domain}/${p.id}`,
    lastModified: toLastModified(p.frontmatter.date),
  }));

  const historyPages = (await getHistoryPages()).map((h) => ({
    url: `${domain}/history/${h.id}`,
    lastModified: toLastModified(h.frontmatter.date),
  }));

  return [
    {
      url: domain,
      lastModified: new Date(),
    },
    {
      url: `${domain}/about`,
      lastModified: new Date(),
    },
    {
      url: `${domain}/contact`,
      lastModified: new Date(),
    },
    {
      url: `${domain}/history`,
      lastModified: new Date(),
    },
    {
      url: `${domain}/newsletter`,
      lastModified: new Date(),
    },
    ...books,
    ...pages,
    ...historyPages,
  ];
}
