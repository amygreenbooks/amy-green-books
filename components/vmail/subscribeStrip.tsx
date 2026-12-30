"use client";

import posthog from "posthog-js";

import { author } from "@/lib/siteConfig";

import styles from "./subscribeStrip.module.css";

/**
 * The address boxes of a V-mail form, waiting for the reader's email. Substack
 * has no public sign-up API, so this opens its subscribe page with the address
 * filled in, and the reader confirms there.
 */
export default function SubscribeStrip({ blogLink }: { blogLink: string }) {
  return (
    <form
      action={`${blogLink}/subscribe`}
      target="_blank"
      rel="noreferrer"
      className={styles.form}
      onSubmit={() =>
        // Only the click through: Substack doesn't report finished sign-ups
        posthog.capture("substack_subscribe_started", {
          location: "homepage_strip",
        })
      }
    >
      <div className={styles.strip}>
        <div className={styles.boxes}>
          <div className={styles.to}>
            <label htmlFor="substack-email" className={styles.label}>
              To
            </label>
            <input
              id="substack-email"
              type="email"
              name="email"
              placeholder="Your email address"
              autoComplete="email"
              aria-describedby="substack-note"
              required
              className={styles.input}
            />
          </div>
          <div className={styles.from}>
            <span className={styles.label}>From</span>
            {author}
          </div>
          <button type="submit" className={styles.button}>
            Subscribe
          </button>
        </div>
      </div>
      <p id="substack-note" className="tc center f6 grey-3 mt3 mb0">
        You’ll confirm on Substack. It’s free.
      </p>
    </form>
  );
}
