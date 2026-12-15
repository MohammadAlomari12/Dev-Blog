"use client";

import Link from "next/link";
import {
  getVisibleNavigationItems,
  isNavigationPathActive,
} from "./navigation-config";

type NavigationLinksProps = {
  ariaLabel: string;
  className: string;
  activePath?: string;
  linkClassName?: string;
  activeClassName?: string;
  roles?: readonly string[];
};

export default function NavigationLinks({
  ariaLabel,
  className,
  activePath,
  linkClassName,
  activeClassName,
  roles,
}: NavigationLinksProps) {
  return (
    <nav className={className} aria-label={ariaLabel}>
      {getVisibleNavigationItems(roles).map((item) => {
        const isActive =
          activePath !== undefined &&
          isNavigationPathActive(activePath, item.path);
        const classes = [
          linkClassName,
          isActive ? activeClassName : undefined,
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <Link
            key={item.path}
            className={classes || undefined}
            href={item.path}
            aria-current={isActive ? "page" : undefined}
          >
            {item.icon && (
              <span aria-hidden="true">{item.icon}</span>
            )}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
