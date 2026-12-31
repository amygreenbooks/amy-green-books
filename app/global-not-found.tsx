import { Metadata } from "next";

import NotFoundContent from "@/components/notFoundContent";
import { siteTitle } from "@/lib/siteConfig";

import PublicShell, {
  publicMetadata,
  publicViewport,
} from "./(public)/publicShell";

export const metadata: Metadata = {
  ...publicMetadata,
  title: `Not Found | ${siteTitle}`,
};

export const viewport = publicViewport;

export default function NotFound() {
  return (
    <PublicShell>
      <NotFoundContent />
    </PublicShell>
  );
}
