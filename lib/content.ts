import fs from "node:fs";
import path from "node:path";
import { cache } from "react";

import { notFound } from "next/navigation";
import { VFile } from "vfile";
import { matter } from "vfile-matter";

import { compareByDateDesc, isReleased } from "./contentDates";
import { compile } from "./markdownProcessor";

const postsDirectory = path.join(process.cwd(), "content");

export type ContentSummary<TFrontmatter = Record<string, unknown>> = {
  id: string;
  frontmatter: TFrontmatter;
};

export type MarkdownResult<TFrontmatter = Record<string, unknown>> =
  ContentSummary<TFrontmatter> & {
    content: React.ReactElement;
  };

function parseFrontmatter<TData>(fileContents: string): TData {
  const vfile = new VFile(fileContents);
  matter(vfile, { strip: true });
  return (vfile.data.matter ?? {}) as TData;
}

export const getBooks = cache(
  async (): Promise<Array<ContentSummary<BookType>>> =>
    getSortedContentData<BookType>("books"),
);

export const getPages = cache(
  async (): Promise<Array<ContentSummary<PageType>>> =>
    getSortedContentData<PageType>("pages"),
);

export const getHistoryPages = cache(
  async (): Promise<Array<ContentSummary<HistoryType>>> =>
    getSortedContentData<HistoryType>("history"),
);

export async function getSortedContentData<
  TData extends Record<string, unknown> & { date: string },
>(contentType: string): Promise<Array<ContentSummary<TData>>> {
  // Get file names under /content/{contentType}
  const dirPath = path.join(postsDirectory, contentType);
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const fileNames = fs.readdirSync(dirPath);
  const allData: Array<ContentSummary<TData>> = fileNames
    .filter((fileName) => fileName.endsWith(".md") && fileName !== "index.md")
    .map((fileName) => {
      const id = fileName.replace(/\.md$/, "");
      const fullPath = path.join(dirPath, fileName);
      const fileContents = fs.readFileSync(fullPath, "utf8");

      return {
        id,
        frontmatter: parseFrontmatter<TData>(fileContents),
      };
    });

  // Sort posts by date (newest first)
  return allData
    .filter((d) => isReleased(d.frontmatter.date))
    .sort((a, b) =>
      compareByDateDesc(
        { id: a.id, date: a.frontmatter.date },
        { id: b.id, date: b.frontmatter.date },
      ),
    );
}

export function getAllContentIds(contentType: string): Array<string> {
  const dirPath = path.join(postsDirectory, contentType);
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  return fs
    .readdirSync(dirPath)
    .filter((fileName) => fileName.endsWith(".md") && fileName !== "index.md")
    .map((fileName) => fileName.replace(/\.md$/, ""));
}

const getContentDataCached = cache(
  async (
    contentType: string | null,
    id: string,
    noParagraph: boolean,
  ): Promise<MarkdownResult> => {
    const fullPath = contentType
      ? path.join(postsDirectory, contentType, `${id}.md`)
      : path.join(postsDirectory, `${id}.md`);

    if (!fs.existsSync(fullPath)) {
      notFound();
    }

    const fileContents = fs.readFileSync(fullPath, "utf8");

    return {
      id,
      ...(await compile(fileContents, { noParagraph })),
    };
  },
);

export async function getContentData<
  TData extends Record<string, unknown> = Record<string, unknown>,
>(
  contentType: string | null,
  id: string,
  options: { noParagraph: boolean } = { noParagraph: false },
): Promise<MarkdownResult<TData>> {
  return (await getContentDataCached(
    contentType,
    id,
    options.noParagraph,
  )) as MarkdownResult<TData>;
}

export type BookType = {
  title: string;
  date: string;
  description: string;
  isbn?: string;
  releaseDate?: string;
  image: string;
  spineImage?: string;
  /** Path in /public to the back, spine and front as one image, cropped to trim */
  wrapImage?: string;
  /** Path in /public to the line drawing that the cover slides over */
  stampImage?: string;
  retailers: Retailer[];
  endorsements: Endorsement[];
  paperTint?: string;
};

export type Retailer = {
  name: string;
  link: string;
  image: string;
};

export type Endorsement = {
  author: string;
  authorDesc: string;
  quote: string;
};

export type HistoryType = {
  date: string;
  title: string;
  image: string;
};

export type PageType = {
  description: string;
  bannerImage?: string;
  date: string;
  title: string;
};
