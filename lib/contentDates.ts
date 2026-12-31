function parseTimestamp(date?: string): number {
  if (!date) return Number.NEGATIVE_INFINITY;
  const time = Date.parse(date);
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
}

/**
 * Returns true when an item has no date or its date is in the past.
 * Unparseable dates are treated as already released rather than hidden.
 */
export function isReleased(releaseDate?: string, now = Date.now()): boolean {
  if (!releaseDate) return true;
  const time = Date.parse(releaseDate);
  return Number.isNaN(time) || time < now;
}

/**
 * Total-order comparator that sorts dated items newest-first, puts missing or
 * invalid dates last, and breaks ties deterministically by id.
 */
export function compareByDateDesc(
  a: { id: string; date?: string },
  b: { id: string; date?: string },
): number {
  const timeA = parseTimestamp(a.date);
  const timeB = parseTimestamp(b.date);
  if (timeA !== timeB) {
    return timeB - timeA;
  }
  return a.id.localeCompare(b.id);
}
