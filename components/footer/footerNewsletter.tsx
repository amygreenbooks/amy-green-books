"use client";

import { usePathname } from "next/navigation";

import SubscribeStrip from "@/components/vmail/subscribeStrip";
import { newsletter } from "@/lib/siteConfig";

export default function FooterNewsletter() {
  const pathname = usePathname();

  // The newsletter page already has this form
  if (pathname === "/newsletter") {
    return null;
  }

  return (
    <section className="mv5">
      <h2 className="f3 lh-title light-gray b tc mb2 serif">
        {newsletter.title}
      </h2>
      <p className="tc center mb4">{newsletter.description}</p>
      <SubscribeStrip location="footer" noteClassName="light-gray" />
    </section>
  );
}
