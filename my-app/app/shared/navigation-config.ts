import type { Route } from "next";
import type { ReactNode } from "react";

export type NavigationItem = {
  label: string;
  path: Route;
  icon?: ReactNode;
  visible?: boolean;
  /** Link visibility is presentational; protected routes must enforce access independently. */
  requiredRoles?: readonly string[];
};

export const navigationItems: readonly NavigationItem[] = [
  { label: "Posts", path: "/posts" },
  { label: "About", path: "/about" },
];

export const homeNavigationPath = navigationItems[0].path;

export function getVisibleNavigationItems(
  roles: readonly string[] = [],
): readonly NavigationItem[] {
  return navigationItems.filter(
    (item) =>
      item.visible !== false &&
      (!item.requiredRoles?.length ||
        item.requiredRoles.some((role) => roles.includes(role))),
  );
}

export function isNavigationPathActive(pathname: string, path: Route) {
  return pathname === path || pathname.startsWith(`${path}/`);
}
