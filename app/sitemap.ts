import { MetadataRoute } from "next";

import { getBooks, getHistoryPages, getPages } from "@/lib/content";
import { domain } from "@/lib/siteConfig";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const books = (await getBooks()).map((b) => ({
    url: `${domain}/books/${b.id}`,
    lastModified: new Date(),
  }));

  const pages = (await getPages()).map((p) => ({
    url: `${domain}/${p.id}`,
    lastModified: new Date(),
  }));

  const historyPages = (await getHistoryPages()).map((h) => ({
    url: `${domain}/history/${h.id}`,
    lastModified: new Date(),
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
    // Posts are left out because their canonical URLs are on Substack
    {
      url: `${domain}/blog`,
      lastModified: new Date(),
    },
    ...books,
    ...pages,
    ...historyPages,
  ];
}
