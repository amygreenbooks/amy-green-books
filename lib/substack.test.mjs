import assert from "node:assert/strict";
import { test } from "node:test";

import { parseFeed } from "./substack.ts";

const item = (slug, title, date) => `<item>
  <title><![CDATA[${title}]]></title>
  <description><![CDATA[About it]]></description>
  <link>https://amygreenbooks.substack.com/p/${slug}</link>
  <pubDate>${date}</pubDate>
  <enclosure url="https://substackcdn.com/a.jpeg" length="0" type="image/jpeg"/>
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
    posts.map((p) => p.link),
    [
      "https://amygreenbooks.substack.com/p/newer",
      "https://amygreenbooks.substack.com/p/older",
    ],
  );
  assert.equal(posts[1].title, "1944");
  assert.equal(posts[0].date, "2026-12-01T22:22:30.000Z");
  assert.equal(posts[0].image, "https://substackcdn.com/a.jpeg");
});

test("a feed with one post works, and one with none throws", () => {
  const one = feed(item("only", "Only", "Tue, 06 Oct 2026 21:00:35 GMT"));
  assert.equal(parseFeed(one).posts.length, 1);
  assert.throws(() => parseFeed(feed()), /no posts/);
});
