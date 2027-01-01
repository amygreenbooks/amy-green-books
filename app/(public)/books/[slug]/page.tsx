import { Metadata } from "next";
import { getCldImageUrl } from "next-cloudinary";

import Book3d from "@/components/book/book3d";
import BookCover from "@/components/book/bookCover";
import BookNavigation from "@/components/book/bookNavigation";
import Endorsements from "@/components/book/endorsements";
import HistoryLink from "@/components/book/historyLink";
import RetailerList from "@/components/book/retailerList";
import Stamp from "@/components/book/stamp";
import DateComponent from "@/components/date";
import {
  BookType,
  getAllContentIds,
  getBooks,
  getContentData,
  getHistoryPages,
} from "@/lib/content";
import { isReleased } from "@/lib/contentDates";
import { author } from "@/lib/siteConfig";

import styles from "./book.module.css";

type BookPageParams = Promise<{ slug: string }>;

export default async function BookPage({ params }: { params: BookPageParams }) {
  const { slug } = await params;
  const bookData = await getContentData<BookType>("books", slug);
  const allBooks = await getBooks();
  const otherBooks = allBooks.filter((n) => n.id !== slug);
  const history = (await getHistoryPages()).find((n) => n.id === slug) || null;
  const {
    releaseDate,
    title,
    image,
    spineImage,
    wrapImage,
    stampImage,
    retailers,
    endorsements,
    paperTint,
  } = bookData.frontmatter;
  const released = isReleased(releaseDate);

  return (
    <article
      className={styles.book}
      itemScope
      itemType="https://schema.org/Book"
    >
      <header className={styles.header}>
        <h1 className="f2 lh-title b i mb3 serif" itemProp="name">
          {title}
        </h1>
        {!released && releaseDate && (
          <p className="grey-3 b lh-title mb2">
            Releases:{" "}
            <DateComponent date={releaseDate} itemProp="datePublished" />
          </p>
        )}
      </header>

      <div className={styles.image}>
        <div className={styles.sticky}>
          {wrapImage ? (
            <Book3d
              title={`Cover for ${title}`}
              image={image}
              spineImage={spineImage}
              wrapImage={wrapImage}
            />
          ) : (
            <BookCover
              title={`Cover for ${title}`}
              image={image}
              spineImage={spineImage}
            />
          )}
        </div>
      </div>

      {bookData.content && (
        <div className={`cms ${styles.body}`} itemProp="abstract">
          {bookData.content}
        </div>
      )}

      {retailers && (
        <section
          className={`mt4 mb5 pv4 ${styles.purchase}`}
          style={{
            backgroundColor: paperTint,
          }}
        >
          <Stamp src={stampImage} className={styles.stamp} />
          <div className={styles.purchaseContainer}>
            <h2 className="f3 b lh-title serif mb2">
              {released ? "Purchase today at" : "Pre-order now at"}
            </h2>

            <RetailerList retailers={retailers} />
          </div>
        </section>
      )}

      <section className={styles.endorsements}>
        <Endorsements endorsements={endorsements} />
      </section>

      <section className={styles.bookNavigation}>
        <BookNavigation otherBooks={otherBooks} />
      </section>

      {history && (
        <div className={styles.history}>
          <HistoryLink
            href={`/history/${history.id}`}
            title={
              <>
                History Behind <em>{title}</em>
              </>
            }
            description={
              <>
                Explore the real history behind <em>{title}</em>
              </>
            }
          />
        </div>
      )}
    </article>
  );
}

export async function generateStaticParams() {
  return getAllContentIds("books").map((id) => ({
    slug: id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: BookPageParams;
}): Promise<Metadata> {
  const { slug } = await params;
  const { frontmatter: bookData } = await getContentData<BookType>(
    "books",
    slug,
  );
  const coverImageUrl = bookData.image
    ? getCldImageUrl({
        src: bookData.image.replace(/^\//, ""),
        width: 648,
        height: 1000,
        format: "jpg",
      })
    : undefined;
  return {
    title: bookData.title,
    description: bookData.description,
    openGraph: {
      title: bookData.title,
      description: bookData.description,
      type: "book",
      authors: [author],
      isbn: bookData.isbn,
      releaseDate: bookData.releaseDate
        ? new Date(Date.parse(bookData.releaseDate)).toISOString()
        : undefined,
      images: coverImageUrl
        ? [
            {
              url: coverImageUrl,
              alt: bookData.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: bookData.title,
      description: bookData.description,
      images: [
        {
          url: `/books/${slug}/twitter-card.png`,
          width: 1200,
          height: 630,
          alt: `${bookData.title} by ${author}`,
        },
      ],
    },
  };
}
