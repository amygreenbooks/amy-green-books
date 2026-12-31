import cn from "classnames";
import Link from "next/link";

import { BookType, ContentSummary } from "@/lib/content";
import { isReleased } from "@/lib/contentDates";

import BookCover from "./bookCover";
import styles from "./bookSummary.module.css";
import RetailerLink from "./retailerLink";
import Stamp from "./stamp";
import DateCmp from "../date";

export default function BookSummary({
  book: {
    id,
    frontmatter: {
      releaseDate,
      retailers,
      title,
      image,
      spineImage,
      stampImage,
      description,
      paperTint,
    },
  },
  flipped = false,
  preload = false,
}: {
  readonly book: ContentSummary<BookType>;
  readonly flipped?: boolean;
  readonly preload?: boolean;
}) {
  const released = isReleased(releaseDate);
  let retailer = null;
  if (retailers && retailers.length > 0) {
    retailer =
      retailers.find((n) => n.name === "Baker Book House") ?? retailers[0];
  }

  return (
    <div
      className={styles.band}
      style={{
        backgroundColor: paperTint,
      }}
    >
      <article
        className={cn(styles.article, "items-center pv4 mw7 center flex-m")}
      >
        {image && (
          <Link
            href={`/books/${id}`}
            className={cn(`${styles.side} ${styles["img-side"]}`, {
              "order-last-ns": flipped,
              [styles.flipped]: flipped,
            })}
          >
            <Stamp src={stampImage} className={styles.stamp} />
            <BookCover
              title={title}
              image={image}
              spineImage={spineImage}
              preload={preload}
              animateIn
            />
          </Link>
        )}

        <div
          className={`${styles.side} paper-1 br1 mh3 mw5-m ${styles["text-side"]}`}
        >
          <header>
            <h3 className="f3 b i lh-title mb1 serif">{title}</h3>
            {!released && releaseDate && (
              <p className="mid-gray lh-title mb2">
                Releases: <DateCmp date={releaseDate} />
              </p>
            )}
          </header>
          <p>{description}</p>
          <footer className="flex">
            <Link href={`/books/${id}`} className="btn raise">
              Learn more →
            </Link>
            {retailer && (
              <RetailerLink
                name={retailer.name}
                href={retailer.link}
                className="bg-primary white f6 btn raise ml2"
              >
                {released ? "Purchase" : "Pre-Order Now!"}
              </RetailerLink>
            )}
          </footer>
        </div>
      </article>
    </div>
  );
}
