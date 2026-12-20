"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import NavigationLinks from "./navigation-links";
import { homeNavigationPath } from "./navigation-config";
import { useAuthCapabilities } from "../features/auth/hooks/use-auth-capabilities";
import styles from "./site-nav.module.css";

export default function SiteNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [signOutError, setSignOutError] = useState(false);
  const { state: authState, refresh } = useAuthCapabilities();
  const capabilities =
    authState.status === "ready" ? authState.capabilities : null;

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link
          className={styles.brand}
          href={capabilities?.authenticated ? homeNavigationPath : "/login"}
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
        <nav className={styles.navigation} aria-label="Account navigation">
          {capabilities?.canManageUsers && (
            <Link
              className={styles.navigationLink}
              href="/admin"
              aria-current={pathname.startsWith("/admin") ? "page" : undefined}
            >
              Admin dashboard
            </Link>
          )}
          {capabilities?.authenticated ? (
            <button
              className={styles.navigationButton}
              type="button"
              onClick={async () => {
                try {
                  const response = await fetch("/api/auth/logout", {
                    method: "POST",
                  });
                  if (!response.ok) {
                    throw new Error("The backend could not sign out.");
                  }
                  setSignOutError(false);
                  refresh();
                  router.push("/login");
                } catch {
                  setSignOutError(true);
                }
              }}
            >
              Sign out
            </button>
          ) : (
            <Link className={styles.navigationLink} href="/login">
              Sign in
            </Link>
          )}
          {signOutError && (
            <span className={styles.signOutError} role="alert">
              Could not sign out. Please try again.
            </span>
          )}
          {authState.status === "error" && (
            <span className={styles.signOutError} role="alert">
              Could not load account permissions.
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}
