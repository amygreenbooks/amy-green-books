import { cache } from "react";

import { XMLParser } from "fast-xml-parser";
import sanitizeHtml from "sanitize-html";

const feedUrl = "https://amygreenbooks.substack.com/feed";

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  /** ISO 8601 */
  date: string;
  /** The original post on Substack */
  link: string;
  image?: string;
  /** Sanitized HTML */
  html: string;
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
  "content:encoded"?: string;
};

const hasClass = (attribs: sanitizeHtml.Attributes, prefix: string) =>
  (attribs.class ?? "").split(/\s+/).some((c) => c.startsWith(prefix));

/**
 * Reduces a post to plain article markup: drops Substack's subscribe forms,
 * buttons and image controls, and anything else that isn't on the allow list.
 */
export function cleanPostHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      ..."h2 h3 h4 h5 h6 p blockquote pre code ul ol li hr br".split(" "),
      ..."a em strong b i s sub sup figure figcaption img".split(" "),
      // Allowed only so exclusiveFilter can drop widgets with their contents
      "div",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "srcset", "sizes", "alt", "width", "height", "loading"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      h1: "h2",
      a: (tagName, { href = "", class: className = "" }) => {
        // Links back to this site stay in the same tab
        const local = href.match(
          /^https?:\/\/(?:www\.)?amygreenbooks\.com(\/.*)?$/,
        );
        const attribs: sanitizeHtml.Attributes = local
          ? { href: local[1] ?? "/" }
          : { href, target: "_blank", rel: "noreferrer" };
        return { tagName, attribs: { ...attribs, class: className } };
      },
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          alt: attribs.alt ?? "",
          sizes: "(min-width: 40em) 34em, 100vw",
          loading: "lazy",
        },
      }),
    },
    exclusiveFilter: ({ tag, attribs, text, mediaChildren }) => {
      if (
        hasClass(attribs, "subscription-widget") ||
        hasClass(attribs, "button-wrapper") ||
        hasClass(attribs, "image-link-expand")
      ) {
        return true;
      }
      if (tag === "div") {
        return "excludeTag";
      }
      // Unwrap images that only link to a larger copy of themselves
      if (tag === "a" && attribs.href?.startsWith("https://substackcdn.com/")) {
        return "excludeTag";
      }
      return tag === "p" && !text.trim() && !mediaChildren?.length;
    },
  });
}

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

  const posts = (channel.item as FeedItem[]).map((item) => {
    const slug = item.link.match(/\/p\/([\w-]+)/)?.[1];
    if (!slug) {
      throw new Error(`Unexpected Substack post link: ${item.link}`);
    }
    return {
      slug,
      title: item.title,
      description: item.description ?? "",
      date: new Date(item.pubDate).toISOString(),
      link: item.link,
      image: item.enclosure?.type?.startsWith("image/")
        ? item.enclosure.url
        : undefined,
      html: cleanPostHtml(item["content:encoded"] ?? ""),
    };
  });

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
