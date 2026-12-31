import Link from "next/link";

import { BookType, ContentSummary } from "@/lib/content";

import styles from "./bookNavigation.module.css";
import CldImage from "../CldImage";

function BookNavLink({
  id,
  frontmatter: { image, title, paperTint },
}: ContentSummary<BookType>) {
  return (
    <Link
      href={`/books/${id}`}
      className={`flex items-center justify-center pa2 br1 ${styles["book-link"]}`}
      style={{ "--paper-tint": paperTint } as React.CSSProperties}
    >
      <CldImage
        src={image}
        height={280}
        width={182}
        alt={title}
        className={styles.cover}
      />
    </Link>
  );
}

export default function BookNavigation({
  otherBooks,
}: {
  otherBooks: ContentSummary<BookType>[];
}) {
  return (
    <>
      <h2 className="lh-title black f3 b mb1 serif">Explore my other books</h2>
      <div className={`mhn2 ${styles["book-nav-container"]}`}>
        {otherBooks
          .filter((b) => !!b.frontmatter.image)
          .map((book) => (
            <BookNavLink {...book} key={book.id} />
          ))}
      </div>
    </>
  );
}
