import cn from "classnames";

import { newsletter } from "@/lib/siteConfig";
import { getBlog } from "@/lib/substack";

import SubscribeStrip from "./subscribeStrip";
import { typewriterFont } from "./typewriterFont";
import VMailLetter from "./vmailLetter";
import styles from "./vmailSection.module.css";

/** The Substack sign-up form and latest posts, drawn as 1940s V-mail forms */
export default async function VMailSection({
  page,
}: {
  /** Tells the pages apart in PostHog */
  page: "homepage" | "newsletter";
}) {
  const { posts } = await getBlog();

  return (
    <section
      className={cn(typewriterFont.variable, styles.section)}
      id="newsletter"
    >
      <header className={cn(styles.header, "tc mb4")}>
        <h2 className="f2 b lh-title primary serif mb1">{newsletter.title}</h2>
        <p className="center grey-3 mb0">{newsletter.description}</p>
      </header>

      <SubscribeStrip location={`${page}_strip`} />

      <div className={styles.letters}>
        {posts.slice(0, 3).map((post) => (
          <VMailLetter key={post.link} post={post} location={`${page}_card`} />
        ))}
      </div>
    </section>
  );
}
