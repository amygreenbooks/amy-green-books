export type RgbaColor = {
  r: number;
  g: number;
  b: number;
  a: number;
};

/** Fallback soft sage derived from the site's --primary (#2e5338) */
const DEFAULT_TINT: RgbaColor = { r: 46, g: 83, b: 56, a: 0.25 };

const TRAILING_CONNECTORS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "from",
  "in",
  "into",
  "of",
  "on",
  "or",
  "the",
  "to",
  "while",
  "with",
]);

/**
 * Parses CSS Color 4 (`rgb(136 184 170 / 53%)`) or legacy `rgba(136, 184, 170, 0.53)`
 * into RGBA components so Satori (which expects standard rgba syntax) renders it reliably.
 */
export function parsePaperTint(paperTint?: string): RgbaColor {
  if (!paperTint) return DEFAULT_TINT;

  const trimmed = paperTint.trim();
  const match = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*[/,]\s*([\d.]+)(%?))?\s*\)$/i,
  );
  if (!match) return DEFAULT_TINT;

  const r = Math.min(255, Number(match[1]));
  const g = Math.min(255, Number(match[2]));
  const b = Math.min(255, Number(match[3]));
  let a = 1;
  if (match[4] !== undefined) {
    const rawAlpha = Number(match[4]);
    a = match[5] === "%" ? rawAlpha / 100 : rawAlpha;
  }
  a = Math.max(0, Math.min(1, a));

  return { r, g, b, a };
}

export function toRgba(color: RgbaColor, alphaOverride?: number): string {
  const alpha =
    alphaOverride === undefined
      ? color.a
      : Math.max(0, Math.min(1, alphaOverride));
  const roundedAlpha = Math.round(alpha * 1000) / 1000;
  return `rgba(${color.r}, ${color.g}, ${color.b}, ${roundedAlpha})`;
}

/**
 * Shortens a book description to a clean excerpt for the social card,
 * preferring complete sentences within the budget and avoiding dangling connectors.
 */
export function truncateCardDescription(
  description: string,
  maxLength = 260,
): string {
  const normalized = description.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;

  const slice = normalized.slice(0, maxLength + 1);
  // Prefer ending on a complete sentence if one falls within a reasonable span.
  const sentenceMatches = [...slice.matchAll(/[.!?](?=\s|$)/g)];
  const lastSentence = sentenceMatches.at(-1);
  if (
    lastSentence?.index !== undefined &&
    lastSentence.index >= Math.floor(maxLength * 0.45)
  ) {
    return slice.slice(0, lastSentence.index + 1).trim();
  }

  let words = slice
    .replace(/\s+\S*$/, "")
    .trim()
    .split(/\s+/);
  while (
    words.length > 1 &&
    TRAILING_CONNECTORS.has(
      words[words.length - 1].toLowerCase().replace(/[^a-z]+$/, ""),
    )
  ) {
    words.pop();
  }
  const trimmed = words.join(" ").replace(/[,;:—–-]+$/, "");
  return `${trimmed}…`;
}

/** Picks a Playfair Display heading size that balances 1-3 lines on a 1200x630 card */
export function bookCardTitleSize(title: string): number {
  if (title.length <= 22) return 62;
  if (title.length <= 28) return 56;
  return 48;
}
