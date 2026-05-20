"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { getActiveNavigationPath, primaryNavigationItems, type NavItem } from "./navigationItems";
import { SettingsMenu } from "./SettingsMenu";
import { Wordmark } from "./Wordmark";

const topBarItems = primaryNavigationItems.filter((item) => item.key !== "/");

function TopBarLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.key}
      className={`lab-topbar-link ${item.className ?? ""}`}
      aria-current={active ? "page" : undefined}
      data-active={active ? "true" : undefined}
    >
      <span className="lab-topbar-link-icon hidden lg:block" aria-hidden="true">
        {item.icon}
      </span>
      <span>{item.label}</span>
    </Link>
  );
}

const TOPBAR_SCROLL_RANGE = 128;

export function TopBar() {
  const pathname = usePathname();
  const activePath = getActiveNavigationPath(pathname);

  const topbarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      const y = window.scrollY;

      const progress = Math.min(1, Math.max(0, y / TOPBAR_SCROLL_RANGE));

      topbarRef.current?.style.setProperty("--topbar-scroll", progress.toFixed(3));

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    update();

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header ref={topbarRef} className={"lab-topbar hidden sm:block fixed top-0 left-0 right-0"} role="banner">
      <div className="lab-topbar-inner main-container">
        <Wordmark />

        <nav aria-label="Primary navigation" className="lab-topbar-nav">
          <ul className="lab-topbar-list">
            {topBarItems.map((item) => (
              <li key={item.key}>
                <TopBarLink item={item} active={item.key === activePath} />
              </li>
            ))}
          </ul>
        </nav>
        <div className="lab-topbar-controls">
          <SettingsMenu />
        </div>
      </div>
    </header>
  );
}
