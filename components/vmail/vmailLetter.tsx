import DateCmp from "@/components/date";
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
          <a
            href={post.link}
            target="_blank"
            rel="noreferrer"
            className={styles.link}
          >
            {post.title}
          </a>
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
          {/* The Morse code V from the real forms */}
          <span className={styles.logo}>
            V<span className={styles.morse}>···–</span>MAIL
          </span>
        </div>
      </div>
    </article>
  );
}
