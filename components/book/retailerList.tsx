"use client";

import posthog from "posthog-js";

import type { Retailer } from "@/lib/content";

import styles from "./retailerList.module.css";

export default function RetailerList({ retailers }: { retailers: Retailer[] }) {
  const sorted = [...retailers].sort((a, b) =>
    a.name.localeCompare(b.name, "en"),
  );

  return (
    <ul className={styles.list}>
      {sorted.map(({ name, link }) => (
        <li key={link} className={styles.item}>
          <a
            className={styles.link}
            target="_blank"
            rel="noreferrer"
            href={link}
            onClick={() =>
              posthog.capture("retailer_link_clicked", {
                retailer_name: name,
                link_url: link,
              })
            }
          >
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
          </a>
        </li>
      ))}
    </ul>
  );
}
