"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getActiveNavigationPath } from "./navigationItems";

export function Wordmark({ onNavigate }: { onNavigate?: () => void }) {
  // On Home the banner already names the lab, so keep the space but hide the name.
  const isHome = getActiveNavigationPath(usePathname()) === "/";

  return (
    <Link
      href="/"
      className={isHome ? "lab-topbar-brand invisible" : "lab-topbar-brand"}
      aria-label="GoenkaLab home"
      aria-hidden={isHome || undefined}
      onClick={onNavigate}
    >
      <span className="lab-wordmark lab-topbar-wordmark">GoenkaLab</span>
    </Link>
  );
}
