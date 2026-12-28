import assert from "node:assert/strict";
import { test } from "node:test";

import { cleanPostHtml, parseFeed } from "./substack.ts";

const item = (slug, title, date, body = "<p>Hi</p>") => `<item>
  <title><![CDATA[${title}]]></title>
  <description><![CDATA[About it]]></description>
  <link>https://amygreenbooks.substack.com/p/${slug}</link>
  <pubDate>${date}</pubDate>
  <enclosure url="https://substackcdn.com/a.jpeg" length="0" type="image/jpeg"/>
  <content:encoded><![CDATA[${body}]]></content:encoded>
</item>`;

const feed = (...items) => `<?xml version="1.0"?><rss><channel>
  <title><![CDATA[The Victory Mail Bag]]></title>
  <link>https://amygreenbooks.substack.com</link>
  ${items.join("")}</channel></rss>`;

test("posts are parsed newest first", () => {
  const { title, posts } = parseFeed(
    feed(
      item("older", "1944", "Tue, 06 Oct 2026 21:00:35 GMT"),
      item("newer", "Amy's post", "Tue, 01 Dec 2026 22:22:30 GMT"),
    ),
  );
  assert.equal(title, "The Victory Mail Bag");
  assert.deepEqual(
    posts.map((p) => p.slug),
    ["newer", "older"],
  );
  assert.equal(posts[1].title, "1944");
  assert.equal(posts[0].date, "2026-12-01T22:22:30.000Z");
  assert.equal(posts[0].image, "https://substackcdn.com/a.jpeg");
  assert.equal(posts[0].html, "<p>Hi</p>");
});

test("a feed with one post works, and one with none throws", () => {
  const one = feed(item("only", "Only", "Tue, 06 Oct 2026 21:00:35 GMT"));
  assert.equal(parseFeed(one).posts.length, 1);
  assert.throws(() => parseFeed(feed()), /no posts/);
});

test("scripts, handlers and unsafe links are removed", () => {
  const html = cleanPostHtml(
    '<p onclick="x()">Hi<script>x()</script> <a href="javascript:x()">you</a></p>',
  );
  assert.doesNotMatch(html, /script|onclick|x\(\)/);
  assert.match(html, /you/);
});

test("Substack widgets, buttons and empty paragraphs are removed", () => {
  const html = cleanPostHtml(
    '<div class="subscription-widget-wrap-editor"><p>Thanks</p><form><input></form></div>' +
      '<p class="button-wrapper"><a class="button" href="https://a.com"><span>Subscribe now</span></a></p>' +
      "<p></p><p>Story</p>",
  );
  assert.equal(html, "<p>Story</p>");
});

test("images lose their full-size link but keep responsive sources", () => {
  const src = "https://substackcdn.com/image/fetch/w_424,c_limit/a.jpeg";
  const html = cleanPostHtml(
    `<figure><a href="${src}"><div><picture><source srcset="${src} 424w"><img src="${src}" srcset="${src} 424w"></picture></div></a><figcaption>Cap</figcaption></figure>`,
  );
  assert.doesNotMatch(html, /<a|<source|<div/);
  assert.ok(html.includes(`srcset="${src} 424w"`));
  assert.match(html, /<figcaption>Cap<\/figcaption>/);
});

test("links to this site are relative and others open a new tab", () => {
  assert.equal(
    cleanPostHtml('<a href="https://www.amygreenbooks.com/books/x">x</a>'),
    '<a href="/books/x">x</a>',
  );
  assert.equal(
    cleanPostHtml('<a href="https://example.com/">x</a>'),
    '<a href="https://example.com/" target="_blank" rel="noreferrer">x</a>',
  );
});
