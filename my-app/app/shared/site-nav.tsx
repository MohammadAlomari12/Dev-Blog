"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import NavigationLinks from "./navigation-links";
import { homeNavigationPath } from "./navigation-config";
import styles from "./site-nav.module.css";

export default function SiteNav() {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link
          className={styles.brand}
          href={homeNavigationPath}
          aria-label="Dev Blog home"
        >
          <span>dev<span className={styles.brandAccent}>blog</span></span>
        </Link>
        <NavigationLinks
          ariaLabel="Main navigation"
          className={styles.navigation}
          activePath={pathname}
          linkClassName={styles.navigationLink}
          activeClassName={styles.active}
        />
      </div>
    </header>
  );
}
