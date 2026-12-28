import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import DateCmp from "@/components/date";
import PageLayout from "@/components/pageLayout";
import { getBlog } from "@/lib/substack";

import SubscribeLink from "../subscribeLink";

type BlogPostParams = Promise<{
  slug: string;
}>;

async function getPost(params: BlogPostParams) {
  const { slug } = await params;
  const blog = await getBlog();
  const post = blog.posts.find((p) => p.slug === slug);
  if (!post) {
    notFound();
  }
  return { blog, post };
}

export default async function BlogPostPage({
  params,
}: {
  params: BlogPostParams;
}) {
  const { blog, post } = await getPost(params);

  return (
    <>
      <PageLayout title={post.title} description={post.description}>
        <p className="grey-3 f6">
          <DateCmp date={post.date} /> in{" "}
          <Link href="/blog" className="primary">
            {blog.title}
          </Link>
        </p>
        {/* Sanitized in lib/substack.ts */}
        <div className="cms" dangerouslySetInnerHTML={{ __html: post.html }} />
        <p className="mt4 mb0">
          <a
            href={post.link}
            target="_blank"
            rel="noreferrer"
            className="primary"
          >
            Comment on Substack →
          </a>
        </p>
      </PageLayout>
      <SubscribeLink blogTitle={blog.title} href={blog.link} />
    </>
  );
}

export async function generateStaticParams() {
  const { posts } = await getBlog();
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: BlogPostParams;
}): Promise<Metadata> {
  const { post } = await getPost(params);
  return {
    title: post.title,
    description: post.description,
    // Substack has the original, so search engines should rank that copy
    alternates: { canonical: post.link },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      images: post.image ? [post.image] : undefined,
    },
  };
}
