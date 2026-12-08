"use client";

import type { ReactNode } from "react";
import { useLabSettings } from "./LabSettingsProvider";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { MobileTopBar } from "./MobileTopBar";

export function LayoutShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const { navLayout } = useLabSettings();
  const isTopBar = navLayout === "topbar";
  const shellClassName = [
    "min-h-screen flex flex-col",
    !isTopBar && "md:flex-row",
  ]
    .filter(Boolean)
    .join(" ");
  const mainClassName = isTopBar
    ? "flex-1 min-w-0 min-h-screen pt-16 flex flex-col"
    : "flex-1 min-w-0 sm:ml-[var(--sidebar-width)] min-h-screen pt-16 md:pt-0 flex flex-col";

  return (
    <div className={shellClassName} data-nav-layout={navLayout}>
      {isTopBar ? <TopBar /> : <Sidebar />}
      <MobileTopBar />

      <main className={mainClassName}>
        {/* A column that fills the screen, so the footer sits at the bottom even on short pages. */}
        <div className="main-container main-container-page mx-auto px-4 md:px-8 flex flex-1 flex-col">
          <div className="page-content">{children}</div>
          {footer}
        </div>
      </main>
    </div>
  );
}
