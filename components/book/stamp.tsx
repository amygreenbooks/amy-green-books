import cn from "classnames";

import styles from "./stamp.module.css";

/** A line-drawn stamp from /public/stamps, purely decorative */
export default function Stamp({
  src = "/stamps/default.svg",
  className,
}: {
  src?: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={260}
      height={310}
      loading="lazy"
      className={cn(styles.stamp, className)}
    />
  );
}
