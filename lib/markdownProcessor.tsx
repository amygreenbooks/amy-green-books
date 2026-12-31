import type { ReactNode } from "react";

import { compileMDX } from "next-mdx-remote/rsc";

import { H1, H2, H3, H4, H5, H6 } from "../components/typography/h";
import MarkdownLink from "../components/typography/link";

const baseComponents = {
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  h5: H5,
  h6: H6,
  a: MarkdownLink,
};

export function getMdxComponents(noParagraph = false) {
  if (!noParagraph) {
    return baseComponents;
  }

  return {
    ...baseComponents,
    p: ({ children }: { children?: ReactNode }) => <>{children}</>,
  };
}

export async function compile<TData extends Record<string, unknown>>(
  source: string,
  options: { noParagraph: boolean } = { noParagraph: false },
) {
  return await compileMDX<TData>({
    source,
    options: {
      parseFrontmatter: true,
    },
    components: getMdxComponents(options.noParagraph),
  });
}
