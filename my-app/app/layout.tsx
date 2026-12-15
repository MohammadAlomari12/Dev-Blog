import type { Metadata } from "next";
import Link from "next/link";
import { Geist } from "next/font/google";
import { Suspense } from "react";
import SiteNav from "./shared/site-nav";
import siteNavStyles from "./shared/site-nav.module.css";
import NavigationLinks from "./shared/navigation-links";
import { homeNavigationPath } from "./shared/navigation-config";
import styles from "./layout.module.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dev Blog",
  description: "Practical ideas and stories from software developers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={geistSans.variable}>
        <Suspense
          fallback={
            <header className={siteNavStyles.header}>
              <div className={siteNavStyles.headerInner}>
                <Link className={siteNavStyles.brand} href={homeNavigationPath}>
                  <span>
                    dev<span className={siteNavStyles.brandAccent}>blog</span>
                  </span>
                </Link>
                <NavigationLinks
                  ariaLabel="Main navigation"
                  className={siteNavStyles.navigation}
                  linkClassName={siteNavStyles.navigationLink}
                />
              </div>
            </header>
          }
        >
          <SiteNav />
        </Suspense>
        <main className={styles.main}>{children}</main>
        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <span>© 2026 devblog</span>
            <NavigationLinks
              ariaLabel="Footer navigation"
              className={styles.footerNavigation}
              linkClassName={styles.footerLink}
            />
          </div>
        </footer>
      </body>
    </html>
  );
}
