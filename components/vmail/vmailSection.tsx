import cn from "classnames";
import { Courier_Prime } from "next/font/google";

import SubstackLink from "@/components/substackLink";
import { getBlog } from "@/lib/substack";

import SubscribeStrip from "./subscribeStrip";
import VMailLetter from "./vmailLetter";
import styles from "./vmailSection.module.css";

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: "400",
  variable: "--typewriter-font-family",
  display: "swap",
});

/** The latest Substack posts, drawn as 1940s V-mail forms */
export default async function VMailSection() {
  const { title, link, posts } = await getBlog();

  return (
    <section className={cn(courierPrime.variable, styles.section)}>
      <header className={cn(styles.header, "tc mb4")}>
        <h2 className="f2 b lh-title primary serif mb1">
          Book News from the Home Front
        </h2>
        <p className="center grey-3 mb0">
          {title} is my monthly letter, with news about my novels and a true
          story from WWII&nbsp;history
        </p>
      </header>

      <SubscribeStrip blogLink={link} />

      <div className={styles.letters}>
        {posts.slice(0, 3).map((post) => (
          <VMailLetter key={post.link} post={post} />
        ))}
      </div>

      <p className="tc center mt4 mb0">
        <SubstackLink
          href={link}
          location="homepage_button"
          className="btn bg-transparent raise dib"
        >
          Open the mail bag →
        </SubstackLink>
      </p>
    </section>
  );
}
