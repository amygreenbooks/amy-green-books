"use client";
import { useEffect, useRef, useState } from "react";

import cn from "classnames";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { MenuItem } from "@/lib/siteConfig";

import styles from "./navigationLink.module.css";

export default function NavigationLink({
  home,
  title,
  url,
  subMenus,
}: MenuItem & { home?: boolean }) {
  const pathname = usePathname();
  const active = pathname === url || pathname?.startsWith(`${url}/`);

  const [isOpen, setIsOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const containerRef = useRef<HTMLLIElement>(null);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (isOpen) {
      setIsOpen(false);
    }
  }

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const name = `menu-${title.replace(/\s+/g, "-")}`;

  return (
    <li
      ref={containerRef}
      className={cn("tc", styles.container, {
        [styles.home]: home,
        [styles.active]: active,
      })}
    >
      {subMenus ? (
        <>
          <button
            type="button"
            id={name}
            aria-haspopup="true"
            aria-expanded={isOpen}
            className={styles["nav-link"]}
            onClick={() => setIsOpen((open) => !open)}
          >
            {title}
          </button>
          <ul
            aria-labelledby={name}
            className={cn(styles.dropdown, { [styles.open]: isOpen })}
          >
            {subMenus.map((menu) => (
              <NavigationLink key={menu.title} {...menu} />
            ))}
          </ul>
        </>
      ) : (
        <Link href={url} className={styles["nav-link"]}>
          {title}
        </Link>
      )}
    </li>
  );
}
