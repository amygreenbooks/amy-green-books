"use client";

import posthog from "posthog-js";
import type { ReactNode } from "react";

interface SubstackLinkProps {
  href: string;
  /** Where on the site the link is, to compare placements in PostHog */
  location: "homepage_card" | "homepage_button";
  postTitle?: string;
  className?: string;
  children: ReactNode;
}

/** A link out to Substack that records the click in PostHog */
export default function SubstackLink({
  href,
  location,
  postTitle,
  className,
  children,
}: SubstackLinkProps) {
  return (
    <a
      href={href}
      onClick={() =>
        posthog.capture("substack_link_clicked", {
          location,
          post_title: postTitle,
          link_url: href,
        })
      }
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}
