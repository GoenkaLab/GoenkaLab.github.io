"use client";

import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import { Drawer, IconButton } from "@mui/material";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getActiveNavigationPath, primaryNavigationItems } from "./navigationItems";
import { SettingsMenu } from "./SettingsMenu";
import { Wordmark } from "./Wordmark";

const TOPBAR_SCROLL_RANGE = 64;

export function MobileTopBar() {
  const pathname = usePathname();
  const activePath = getActiveNavigationPath(pathname);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const topbarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrawerOpen(false);
  }, [pathname]);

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

  const closeDrawer = () => setDrawerOpen(false);
  const toggleDrawer = () => setDrawerOpen((open) => !open);

  return (
    <>
      <header ref={topbarRef} className={"lab-topbar sm:hidden fixed top-0 left-0 right-0"} role="banner">
        <div className="lab-topbar-inner main-container">
          <Wordmark />

          <div className="lab-topbar-controls">
            <SettingsMenu />
            <IconButton
              className="mobile-nav-toggle lab-topbar-mobile-toggle"
              onClick={toggleDrawer}
              aria-label="Toggle navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="topbar-mobile-navigation"
              size="small"
            >
              {drawerOpen ? <CloseOutlinedIcon /> : <MenuOutlinedIcon />}
            </IconButton>
          </div>
        </div>
      </header>

      <Drawer
        anchor="top"
        open={drawerOpen}
        onClose={closeDrawer}
        ModalProps={{ keepMounted: true }}
        slotProps={{
          paper: {
            id: "topbar-mobile-navigation",
            sx: {
              p: "1.5rem",
              width: "100%",
              maxHeight: "100dvh",
              borderBottom: "1px solid var(--color-border)",
              boxShadow: "var(--box-shadow-medium)",
            },
          },
        }}
      >
        <div className="mb-6 flex items-center justify-between">
          <Wordmark onNavigate={closeDrawer} />
          <IconButton
            className="mobile-nav-toggle"
            onClick={closeDrawer}
            aria-label="Close navigation menu"
            size="small"
          >
            <CloseOutlinedIcon />
          </IconButton>
        </div>
        <nav aria-label="Primary navigation" className="lab-topbar-mobile-nav">
          <ul>
            {primaryNavigationItems.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.key}
                  className="lab-topbar-link"
                  aria-current={item.key === activePath ? "page" : undefined}
                  data-active={item.key === activePath ? "true" : undefined}
                  onClick={closeDrawer}
                >
                  <span className="lab-topbar-link-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Drawer>
    </>
  );
}
