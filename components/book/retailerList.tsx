import type { Retailer } from "@/lib/content";

import RetailerLink from "./retailerLink";
import styles from "./retailerList.module.css";

export default function RetailerList({ retailers }: { retailers: Retailer[] }) {
  const sorted = [...retailers].sort((a, b) =>
    a.name.localeCompare(b.name, "en"),
  );

  return (
    <ul className={styles.list}>
      {sorted.map(({ name, link }) => (
        <li key={link} className={styles.item}>
          <RetailerLink name={name} href={link} className={styles.link}>
            {name}
            <svg
              className={styles.arrow}
              viewBox="0 0 24 12"
              aria-hidden="true"
            >
              <path
                d="M0 6h22M17 1l5 5-5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </RetailerLink>
        </li>
      ))}
    </ul>
  );
}
