import { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";

import Footer from "@/components/footer/footer";
import Nav from "@/components/header/nav";
import { getBooks } from "@/lib/content";
import {
  description,
  domain,
  mainMenu,
  siteTitle,
  themeColor,
} from "@/lib/siteConfig";

import "../../styles/main.css";
import styles from "./layout.module.css";

export const publicMetadata: Metadata = {
  metadataBase: new URL(domain),
  title: {
    default: siteTitle,
    template: `%s | ${siteTitle}`,
  },
  description,
};

export const publicViewport: Viewport = {
  themeColor,
};

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export default async function PublicShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const books = await getBooks();
  const menu = mainMenu(books);
  return (
    <html lang="en" className={`${playfairDisplay.variable} ${inter.variable}`}>
      <head>
        <link
          rel="mask-icon"
          href="/media/safari-pinned-tab.svg"
          color={themeColor}
        />
        <link rel="preconnect" href="https://res.cloudinary.com" />
      </head>
      <body className={styles.body}>
        <div id="skip" className={styles.skip}>
          <a href="#main-content">Skip to main content</a>
        </div>
        <Nav mainMenu={menu} />
        <main id="main-content">{children}</main>
        <Footer mainMenu={menu} />
      </body>
    </html>
  );
}
