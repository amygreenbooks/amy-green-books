import { cache } from "react";

import { XMLParser } from "fast-xml-parser";

const feedUrl = "https://amygreenbooks.substack.com/feed";

export type BlogPost = {
  title: string;
  description: string;
  /** ISO 8601 */
  date: string;
  /** The post on Substack */
  link: string;
  image?: string;
};

export type Blog = {
  title: string;
  description: string;
  link: string;
  /** Newest first */
  posts: BlogPost[];
};

type FeedItem = {
  title: string;
  description?: string;
  link: string;
  pubDate: string;
  enclosure?: { url?: string; type?: string };
};

export function parseFeed(xml: string): Blog {
  const channel = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
    // Keep a title like "1944" a string
    parseTagValue: false,
    isArray: (name) => name === "item",
  }).parse(xml)?.rss?.channel;

  if (!channel?.item?.length) {
    throw new Error("The Substack feed has no posts");
  }

  const posts = (channel.item as FeedItem[]).map((item) => ({
    title: item.title,
    description: item.description ?? "",
    date: new Date(item.pubDate).toISOString(),
    link: item.link,
    image: item.enclosure?.type?.startsWith("image/")
      ? item.enclosure.url
      : undefined,
  }));

  return {
    title: channel.title,
    description: channel.description ?? "",
    link: channel.link,
    posts: posts.sort((a, b) => b.date.localeCompare(a.date)),
  };
}

/**
 * Reads the blog from Substack. The site is a static export, so this runs at
 * build time and new posts appear on the next build. A failed request fails the
 * build, which leaves the previous deploy in place.
 */
export const getBlog = cache(async (): Promise<Blog> => {
  const response = await fetch(feedUrl);
  if (!response.ok) {
    throw new Error(`Substack feed request failed: ${response.status}`);
  }
  return parseFeed(await response.text());
});
