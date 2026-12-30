import Jumbotron from "@/components/header/jumbotron";
import VMailSection from "@/components/vmail/vmailSection";
import { PageType, getContentData } from "@/lib/content";

export default async function NewsletterPage() {
  const {
    frontmatter: { title, description, bannerImage },
  } = await getContentData<PageType>(null, "newsletter");
  return (
    <>
      {bannerImage && (
        <Jumbotron title={title} subtitle={description} image={bannerImage} />
      )}

      <VMailSection page="newsletter" />
    </>
  );
}
