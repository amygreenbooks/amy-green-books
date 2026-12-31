import assert from "node:assert/strict";
import { test } from "node:test";

import { compareByDateDesc, isReleased } from "./contentDates.ts";

test("isReleased treats missing dates and past dates as released", () => {
  const now = Date.parse("2026-06-01T00:00:00Z");
  assert.equal(isReleased(undefined, now), true);
  assert.equal(isReleased("2025-06-17", now), true);
  assert.equal(isReleased("2026-11-17", now), false);
});

test("compareByDateDesc sorts newest first by parsed timestamp", () => {
  const items = [
    { id: "older", date: "2024-01-01T12:00:00Z" },
    { id: "newer-tz", date: "2024-01-01T10:00:00-05:00" }, // 15:00Z
    { id: "oldest", date: "2020-11-02T00:00:00Z" },
  ];
  assert.deepEqual(
    [...items].sort(compareByDateDesc).map((item) => item.id),
    ["newer-tz", "older", "oldest"],
  );
});

test("compareByDateDesc is antisymmetric with missing and equal dates", () => {
  const missingA = { id: "a" };
  const missingB = { id: "b" };
  const dated = { id: "c", date: "2024-01-01" };

  assert.equal(compareByDateDesc(missingA, missingA), 0);
  assert.equal(
    Math.sign(compareByDateDesc(missingA, missingB)),
    -Math.sign(compareByDateDesc(missingB, missingA)),
  );
  assert.equal(
    Math.sign(compareByDateDesc(dated, missingA)),
    -Math.sign(compareByDateDesc(missingA, dated)),
  );
  assert.deepEqual(
    [missingB, dated, missingA].sort(compareByDateDesc).map((item) => item.id),
    ["c", "a", "b"],
  );
});
