export const adminNavLinks = [
  { href: "/quest/admin", label: "Dashboard" },
  { href: "/homes", label: "Homes" },
  { href: "/quest/admin/game", label: "Game" },
  { href: "/test", label: "Test" },
  { href: "/maps", label: "Land" },
  { href: "/projects", label: "Projects" },
  { href: "/quest/admin/players", label: "Players" },
  { href: "/quest/admin/messages", label: "Messages" },
  { href: "/quest/admin/backlog", label: "Feature Backlog" }
];

const adminPathPrefixes = ["/quest/admin", "/admin", "/test", "/maps"];

export function isAdminPath(pathname: string) {
  const isHomesWorkspace = pathname === "/homes" || pathname.startsWith("/homes/manage/");

  return (
    isHomesWorkspace ||
    adminPathPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  );
}

export function isAdminNavActive(pathname: string, href: string) {
  if (href === "/quest/admin") {
    return pathname === href;
  }

  if (href === "/quest/admin/game" && pathname.startsWith("/quest/admin/design")) {
    return true;
  }

  if (href === "/quest/admin/messages" && pathname.startsWith("/quest/admin/recovery")) {
    return true;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
