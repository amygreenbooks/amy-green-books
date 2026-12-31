import cn from "classnames";

import styles from "./bookCover.module.css";
import CldImage from "../CldImage";
import ScrollReveal from "../util/scrollReveal";

const BookCover = ({
  title,
  image,
  spineImage,
  className,
  animateIn = false,
  preload = false,
  ...props
}: {
  title: string;
  image: string;
  spineImage?: string;
  className?: string;
  animateIn?: boolean;
  preload?: boolean;
} & React.HTMLAttributes<HTMLElement>) => {
  const book = (
    <figure
      className={cn(className, styles.book, {
        [styles.animatedBook]: !!spineImage,
      })}
      {...props}
    >
      {spineImage && (
        <CldImage
          src={spineImage}
          className={styles.spine}
          alt=""
          width={58}
          height={500}
          preload={preload}
        />
      )}

      <CldImage
        src={image}
        className={styles.cover}
        alt={title}
        width={324}
        height={500}
        preload={preload}
      />
    </figure>
  );

  if (animateIn) {
    return <ScrollReveal>{book}</ScrollReveal>;
  }

  return book;
};

export default BookCover;
