import fs from "node:fs";
import path from "node:path";

import { ImageResponse } from "next/og";
import { getCldImageUrl } from "next-cloudinary";

import {
  bookCardTitleSize,
  parsePaperTint,
  toRgba,
  truncateCardDescription,
} from "@/lib/bookCard";
import { BookType, getAllContentIds, getContentData } from "@/lib/content";
import { author } from "@/lib/siteConfig";

export const dynamic = "force-static";

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;

const PAPERBOARD_URL =
  "https://res.cloudinary.com/dlgzqc5p3/image/upload/f_jpg,c_fill,w_1200,h_630,q_80/paperboard";

type FontSpec = {
  name: string;
  weight: 400 | 600 | 700;
  style: "normal" | "italic";
  googleQuery: string;
};

const FONT_SPECS: FontSpec[] = [
  {
    name: "Playfair Display",
    weight: 700,
    style: "italic",
    googleQuery: "Playfair+Display:ital,wght@1,700",
  },
  {
    name: "Inter",
    weight: 400,
    style: "normal",
    googleQuery: "Inter:wght@400",
  },
  {
    name: "Inter",
    weight: 600,
    style: "normal",
    googleQuery: "Inter:wght@600",
  },
];

type LoadedFont = {
  name: string;
  weight: 400 | 600 | 700;
  style: "normal" | "italic";
  data: ArrayBuffer;
};

let fontsPromise: Promise<LoadedFont[]> | undefined;
let paperboardPromise: Promise<string> | undefined;

async function fetchGoogleFontTtf(spec: FontSpec): Promise<LoadedFont> {
  const cssResponse = await fetch(
    `https://fonts.googleapis.com/css2?family=${spec.googleQuery}`,
    {
      // Non-woff2 user-agent ensures Google Fonts returns a TrueType (.ttf) URL for Satori
      headers: { "User-Agent": "node" },
    },
  );
  if (!cssResponse.ok) {
    throw new Error(
      `Failed to fetch Google Font CSS for ${spec.name}: ${cssResponse.status}`,
    );
  }
  const css = await cssResponse.text();
  const fontUrlMatch = css.match(
    /src:\s*url\(([^)]+)\)\s*format\('truetype'\)/,
  );
  if (!fontUrlMatch) {
    throw new Error(`Could not find TrueType URL for ${spec.name}`);
  }
  const fontResponse = await fetch(fontUrlMatch[1]);
  if (!fontResponse.ok) {
    throw new Error(
      `Failed to fetch font binary for ${spec.name}: ${fontResponse.status}`,
    );
  }
  return {
    name: spec.name,
    weight: spec.weight,
    style: spec.style,
    data: await fontResponse.arrayBuffer(),
  };
}

function getFonts(): Promise<LoadedFont[]> {
  if (!fontsPromise) {
    fontsPromise = Promise.all(FONT_SPECS.map(fetchGoogleFontTtf));
  }
  return fontsPromise;
}

async function fetchImageDataUrl(
  url: string,
  mimeType: string,
): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch image (${response.status}): ${url}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

function getPaperboardDataUrl(): Promise<string> {
  if (!paperboardPromise) {
    paperboardPromise = fetchImageDataUrl(PAPERBOARD_URL, "image/jpeg");
  }
  return paperboardPromise;
}

function readStampDataUrl(stampImage?: string): string | null {
  const relativePath = (stampImage ?? "/stamps/default.svg").replace(/^\//, "");
  const fullPath = path.join(process.cwd(), "public", relativePath);
  if (!fs.existsSync(fullPath)) return null;
  const svg = fs.readFileSync(fullPath);
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

export function generateStaticParams() {
  return getAllContentIds("books").map((slug) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const { frontmatter: book } = await getContentData<BookType>("books", slug);

  const coverUrl = getCldImageUrl({
    src: book.image.replace(/^\//, ""),
    width: 700,
    height: 1080,
    format: "jpg",
  });

  const [fonts, paperboardDataUrl, coverDataUrl] = await Promise.all([
    getFonts(),
    getPaperboardDataUrl(),
    fetchImageDataUrl(coverUrl, "image/jpeg"),
  ]);

  const stampDataUrl = readStampDataUrl(book.stampImage);
  const tint = parsePaperTint(book.paperTint);
  const panelTint = toRgba(tint, Math.max(0.32, Math.min(0.55, tint.a)));
  const accentTint = toRgba(tint, Math.max(0.65, Math.min(0.85, tint.a + 0.3)));
  const excerpt = truncateCardDescription(book.description);
  const titleSize = bookCardTitleSize(book.title);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: "#f0f2ee",
        overflow: "hidden",
        fontFamily: "Inter",
      }}
    >
      {/* Site paperboard texture */}
      <img
        src={paperboardDataUrl}
        alt=""
        width={CARD_WIDTH}
        height={CARD_HEIGHT}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: CARD_WIDTH,
          height: CARD_HEIGHT,
          objectFit: "cover",
        }}
      />

      {/* Book-specific paper tint panel behind the cover */}
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: 470,
          height: CARD_HEIGHT,
          backgroundColor: panelTint,
          borderLeft: `2px solid ${accentTint}`,
          display: "flex",
        }}
      />

      {/* Subtle vintage postage stamp motif peeking from behind the cover */}
      {stampDataUrl && (
        <img
          src={stampDataUrl}
          alt=""
          width={215}
          height={256}
          style={{
            position: "absolute",
            left: 625,
            bottom: 34,
            width: 215,
            height: 256,
            opacity: 0.2,
            transform: "rotate(-7deg)",
          }}
        />
      )}

      {/* Thin forest-green accent bar across the top edge */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: CARD_WIDTH,
          height: 8,
          backgroundColor: "#2e5338",
          display: "flex",
        }}
      />

      {/* Editorial text column (kept above the bottom-left X.com title pill safe zone) */}
      <div
        style={{
          position: "absolute",
          top: 76,
          left: 72,
          width: 610,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 34,
              height: 2,
              backgroundColor: "#2e5338",
              display: "flex",
            }}
          />
          <span
            style={{
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#2e5338",
            }}
          >
            {`A Novel by ${author}`}
          </span>
        </div>

        <div
          style={{
            marginTop: 22,
            fontFamily: "Playfair Display",
            fontSize: titleSize,
            fontWeight: 700,
            fontStyle: "italic",
            lineHeight: 1.08,
            color: "#171717",
            display: "flex",
          }}
        >
          {book.title}
        </div>

        <div
          style={{
            marginTop: 24,
            fontSize: 22,
            fontWeight: 400,
            lineHeight: 1.48,
            color: "#424040",
            display: "flex",
          }}
        >
          {excerpt}
        </div>
      </div>

      {/* Full uncropped book cover framed cleanly on the right */}
      <div
        style={{
          position: "absolute",
          top: 50,
          right: 76,
          width: 344,
          height: 530,
          borderRadius: 4,
          overflow: "hidden",
          boxShadow:
            "0 26px 52px rgba(23, 23, 23, 0.30), 0 8px 18px rgba(23, 23, 23, 0.16)",
          border: "1px solid rgba(255, 255, 255, 0.45)",
          display: "flex",
        }}
      >
        <img
          src={coverDataUrl}
          alt={book.title}
          width={344}
          height={530}
          style={{
            width: 344,
            height: 530,
            objectFit: "cover",
          }}
        />
      </div>
    </div>,
    {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      fonts,
    },
  );
}
