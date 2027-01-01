import assert from "node:assert/strict";
import { test } from "node:test";

import {
  bookCardTitleSize,
  parsePaperTint,
  toRgba,
  truncateCardDescription,
} from "./bookCard.ts";

test("parsePaperTint parses CSS Color 4 rgb() with percentage alpha", () => {
  assert.deepEqual(parsePaperTint("rgb(136 184 170 / 53%)"), {
    r: 136,
    g: 184,
    b: 170,
    a: 0.53,
  });
  assert.equal(
    toRgba(parsePaperTint("rgb(136 184 170 / 53%)")),
    "rgba(136, 184, 170, 0.53)",
  );
});

test("parsePaperTint parses legacy rgba() and falls back on invalid input", () => {
  assert.deepEqual(parsePaperTint("rgba(59, 156, 157, 0.4)"), {
    r: 59,
    g: 156,
    b: 157,
    a: 0.4,
  });
  assert.equal(
    toRgba(parsePaperTint(undefined), 0.35),
    "rgba(46, 83, 56, 0.35)",
  );
  assert.equal(toRgba(parsePaperTint("not-a-color")), "rgba(46, 83, 56, 0.25)");
});

test("truncateCardDescription prefers complete sentences within budget", () => {
  const desc =
    "World War II pulls the Alcott sisters in different directions. Joan is restless for adventure and finds herself driving a trolley through Philadelphia’s streets, while Amelia serves with the Navy in Florida alongside Lawrence Whitman, the boy next door. Will faith, courage, and sisterhood bonds be enough?";
  assert.equal(
    truncateCardDescription(desc, 260),
    "World War II pulls the Alcott sisters in different directions. Joan is restless for adventure and finds herself driving a trolley through Philadelphia’s streets, while Amelia serves with the Navy in Florida alongside Lawrence Whitman, the boy next door.",
  );
});

test("truncateCardDescription drops trailing connector words when truncating mid-sentence", () => {
  const longSentence =
    "Joan is restless for adventure and finds herself driving a trolley through Philadelphia’s streets, while Amelia serves with the Navy in Florida";
  assert.equal(
    truncateCardDescription(longSentence, 105),
    "Joan is restless for adventure and finds herself driving a trolley through Philadelphia’s streets…",
  );
});

test("truncateCardDescription returns short text unchanged", () => {
  assert.equal(
    truncateCardDescription("  A short   summary.  ", 240),
    "A short summary.",
  );
});

test("bookCardTitleSize scales down for longer titles", () => {
  assert.equal(bookCardTitleSize("Things We Didn't Say"), 62);
  assert.equal(bookCardTitleSize("The Codebreaker's Daughter"), 56);
  assert.equal(
    bookCardTitleSize("A Very Long Historical Fiction Novel Title"),
    48,
  );
});
