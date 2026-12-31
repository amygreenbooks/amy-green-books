"use client";

import type { ReactNode } from "react";

import posthog from "posthog-js";

/** Where on the site the link is, to compare placements in PostHog */
export type SubstackLinkLocation = "homepage_card" | "newsletter_card";

interface SubstackLinkProps {
  href: string;
  location: SubstackLinkLocation;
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
