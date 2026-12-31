"use client";

import type { ReactNode } from "react";

import posthog from "posthog-js";

interface RetailerLinkProps {
  name: string;
  href: string;
  className?: string;
  children: ReactNode;
}

export default function RetailerLink({
  name,
  href,
  className,
  children,
}: RetailerLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={className}
      onClick={() =>
        posthog.capture("retailer_link_clicked", {
          retailer_name: name,
          link_url: href,
        })
      }
    >
      {children}
    </a>
  );
}
