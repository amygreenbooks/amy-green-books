import DateCmp from "@/components/date";
import SubstackLink from "@/components/substackLink";
import { author } from "@/lib/siteConfig";
import { BlogPost, resizeImage } from "@/lib/substack";

import styles from "./vmailLetter.module.css";

export default function VMailLetter({ post }: { post: BlogPost }) {
  return (
    <article className={styles.letter}>
      <div className={styles.address}>
        <div>
          <span className={styles.label}>To</span>
          You, dear reader
        </div>
        <div>
          <span className={styles.label}>From</span>
          {author}
          <br />
          <DateCmp date={post.date} />
        </div>
      </div>

      <div className={styles.body}>
        <h3 className={styles.title}>
          {/* Stretched over the whole letter in CSS */}
          <SubstackLink
            href={post.link}
            location="homepage_card"
            postTitle={post.title}
            className={styles.link}
          >
            {post.title}
          </SubstackLink>
        </h3>
        <div className={styles.text}>
          {post.image && (
            <img
              src={resizeImage(post.image, 300)}
              alt=""
              loading="lazy"
              className={styles.photo}
            />
          )}
          {post.excerpt}
        </div>
        <div className={styles.footer} aria-hidden="true">
          <span className={styles.more}>Keep reading →</span>
          {/* Drawn from the real forms, with a Morse code V */}
          <img
            src="/media/v-mail-logo.svg"
            alt=""
            width={108}
            height={22}
            className={styles.logo}
          />
        </div>
      </div>
    </article>
  );
}
