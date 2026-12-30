"use client";

import { useId } from "react";

import cn from "classnames";
import posthog from "posthog-js";

import { author, socialLinks } from "@/lib/siteConfig";

import styles from "./subscribeStrip.module.css";
import { typewriterFont } from "./typewriterFont";

/**
 * The address boxes of a V-mail form, waiting for the reader's email. Substack
 * has no public sign-up API, so this opens its subscribe page with the address
 * filled in, and the reader confirms there.
 */
export default function SubscribeStrip({
  location,
  negative = false,
}: {
  /** Where on the site the form is, to compare placements in PostHog */
  location: "homepage_strip" | "newsletter_strip" | "footer";
  /**
   * White lines for dark backgrounds, like the microfilm V-mail was sent on.
   * Has a plain email field in place of the "To" and "From" boxes.
   */
  negative?: boolean;
}) {
  // The homepage has this form twice: in the V-mail section and the footer
  const id = useId();

  return (
    <form
      action={`${socialLinks.substack}/subscribe`}
      target="_blank"
      rel="noreferrer"
      className={cn(typewriterFont.variable, styles.form, {
        [styles.negative]: negative,
      })}
      onSubmit={() =>
        // Only the click through: Substack doesn't report finished sign-ups
        posthog.capture("substack_subscribe_started", { location })
      }
    >
      <div className={styles.strip}>
        <div className={styles.boxes}>
          <div className={styles.to}>
            <label htmlFor={`${id}-email`} className={styles.label}>
              {negative ? "Email" : "To"}
            </label>
            <input
              id={`${id}-email`}
              type="email"
              name="email"
              placeholder="Your email address"
              autoComplete="email"
              aria-describedby={`${id}-note`}
              required
              className={styles.input}
            />
          </div>
          {!negative && (
            <div className={styles.from}>
              <span className={styles.label}>From</span>
              {author}
            </div>
          )}
          <button type="submit" className={styles.button}>
            Subscribe
          </button>
        </div>
      </div>
      <p id={`${id}-note`} className={cn(styles.note, "tc center f6 mt3 mb0")}>
        You’ll confirm on Substack. It’s free.
      </p>
    </form>
  );
}
