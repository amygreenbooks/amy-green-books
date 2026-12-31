"use client";

import { useEffect, useRef, useState } from "react";

import cn from "classnames";
import Link from "next/link";
import { usePathname } from "next/navigation";

import styles from "./nav.module.css";
import NavigationLink from "./navigationLink";
import { MenuItem } from "../../lib/siteConfig";

export default function Nav({ mainMenu }: { mainMenu: Array<MenuItem> }) {
  const pathname = usePathname();

  const [openDrawer, setOpenDrawer] = useState(false);
  const [animationsEnabled, setAnimationsEnabled] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const drawerRef = useRef<HTMLUListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close the drawer when the pathname changes
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (openDrawer) {
      setAnimationsEnabled(true);
      setOpenDrawer(false);
    }
  }

  // Close the drawer when the user clicks outside of it or presses Escape
  useEffect(() => {
    if (!openDrawer) return;

    const closeDrawer = (event: MouseEvent) => {
      if (
        (drawerRef.current &&
          drawerRef.current.contains(event.target as Node)) ||
        (buttonRef.current && buttonRef.current.contains(event.target as Node))
      ) {
        return;
      }

      setAnimationsEnabled(true);
      setOpenDrawer(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAnimationsEnabled(true);
        setOpenDrawer(false);
      }
    };

    document.addEventListener("mousedown", closeDrawer);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", closeDrawer);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDrawer]);

  // Disable animations after a short timeout. This prevents them from
  // running when the page is resized between small and large breakpoints.
  useEffect(() => {
    if (animationsEnabled) {
      const timeout = window.setTimeout(() => {
        setAnimationsEnabled(false);
      }, 200);
      return () => window.clearTimeout(timeout);
    }
  }, [animationsEnabled]);

  function toggleNav() {
    setAnimationsEnabled(true);
    window.requestAnimationFrame(() => {
      setOpenDrawer((s) => !s);
    });
  }

  const isHome = pathname === "/";
  return (
    <>
      <nav
        className={cn(
          "bg-black relative white main-nav serif top-0 left-0 right-0 z-3",
          {
            ["fixed-ns"]: !isHome,
            [styles.home]: isHome,
          },
        )}
      >
        <div className="mw7 flex-ns justify-between items-center center">
          <div className="flex z-4 fixed static-ns w-100 w-auto-ns">
            <button
              type="button"
              className={cn("dn-ns z-5", styles.menu, {
                white: !isHome || openDrawer,
                black: isHome && !openDrawer,
                [styles.in]: openDrawer,
              })}
              onClick={toggleNav}
              ref={buttonRef}
              aria-label="Navigation Menu"
              aria-expanded={openDrawer}
              aria-controls="main-nav-list"
            >
              <div className={styles.menuLines} />
            </button>
            <Link
              href="/"
              className={cn(
                "f4 fw6 mr4-ns nowrap no-underline bg-primary",
                "i w-100 w-auto-ns z-4",
                styles.title,
                {
                  [styles.in]: openDrawer,
                  [styles.animate]: animationsEnabled,
                },
              )}
            >
              Amy Lynn Green
            </Link>
          </div>
          <ul
            id="main-nav-list"
            className={cn(
              "flex-wrap-ns bg-black justify-between flex-column flex-row-ns",
              "fixed top-3 left-0 z-3 w-100 static-ns",
              styles.navList,
              {
                "w-100": isHome,
                [styles.in]: openDrawer,
                [styles.animate]: animationsEnabled,
              },
            )}
            ref={drawerRef}
          >
            {mainMenu.map((menu) => (
              <NavigationLink key={menu.title} {...menu} />
            ))}
          </ul>
        </div>
      </nav>
      <div
        className={cn("pt5", {
          "pt0-ns": isHome,
        })}
      />
    </>
  );
}
