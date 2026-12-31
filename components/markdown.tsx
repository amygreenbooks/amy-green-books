import { MDXRemote } from "next-mdx-remote/rsc";

import { getMdxComponents } from "@/lib/markdownProcessor";

interface MarkdownProps {
  source: string;
  noParagraph?: boolean;
}

const Markdown = ({ source, noParagraph = false }: MarkdownProps) => (
  <MDXRemote source={source} components={getMdxComponents(noParagraph)} />
);

export default Markdown;
