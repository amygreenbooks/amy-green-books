import { Metadata } from "next";

import PageLayout from "@/components/pageLayout";
import { getBlog } from "@/lib/substack";

import BlogSummary from "./blogSummary";
import SubscribeLink from "./subscribeLink";

export default async function BlogPage() {
  const { title, description, link, posts } = await getBlog();

  return (
    <>
      <PageLayout title={title} description={description}>
        {posts.map((post) => (
          <BlogSummary key={post.slug} post={post} />
        ))}
      </PageLayout>
      <SubscribeLink blogTitle={title} href={link} />
    </>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = await getBlog();
  return { title, description };
}
