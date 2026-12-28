import cn from "classnames";

import DateCmp from "@/components/date";
import { BlogPost } from "@/lib/substack";

import styles from "./blog.module.css";

export default function BlogSummary({ post }: { post: BlogPost }) {
  return (
    <a
      href={post.link}
      target="_blank"
      rel="noreferrer"
      className={cn(styles.link, "db pv3 mb4 br1")}
    >
      <article className="flex-ns items-center">
        {post.image && (
          <div className={cn(styles.thumbnail, "ph3")}>
            <img
              src={post.image}
              alt=""
              loading="lazy"
              className={cn(styles.image, "db center br1")}
            />
          </div>
        )}
        <div className="ph3 flex-auto mt2 mt0-ns">
          <p className="mb0 grey-3 f6">
            <DateCmp date={post.date} />
          </p>
          <h2 className="f3 b lh-title mb1 serif">{post.title}</h2>
          <p className="mb1">{post.description}</p>
          <p className="mb0">Read on Substack →</p>
        </div>
      </article>
    </a>
  );
}
