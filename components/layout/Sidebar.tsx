"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import { SettingsMenu } from "./SettingsMenu";
import { primaryNavigationItems, getActiveNavigationPath } from "./navigationItems";

type SidebarContentProps = {
  activePath: string;
};

function SidebarHeader({ activePath }: SidebarContentProps) {
  // On Home the page title already names the lab, so keep the space but hide the name.
  const isHome = activePath === "/";

  return (
    <Link href="/" className={isHome ? "invisible" : undefined} aria-hidden={isHome || undefined}>
      <span className="block text-base font-bold leading-none">GoenkaLab</span>
    </Link>
  );
}

function SidebarNav({ activePath }: SidebarContentProps) {
  return (
    <nav aria-label="Primary navigation">
      <List className="lab-sidebar-list" disablePadding>
        {primaryNavigationItems.map((item) => {
          const isActive = item.key === activePath;

          return (
            <ListItem key={item.key} disablePadding>
              <ListItemButton
                component={Link}
                href={item.key}
                selected={isActive}
                aria-current={isActive ? "page" : undefined}
                className="lab-sidebar-link gap-3"
              >
                <span className="lab-sidebar-icon md:inline-flex shrink-0 items-center" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="lab-sidebar-label">{item.label}</span>
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </nav>
  );
}

function SidebarContent({ activePath }: SidebarContentProps) {
  return (
    <>
      <div className="mb-10">
        <SidebarHeader activePath={activePath} />
      </div>

      <SidebarNav activePath={activePath} />

      <div className="mt-auto pt-8">
        <div className="flex items-center gap-1 mb-4">
          <SettingsMenu />
        </div>
        <p className="text-xs font-mono text-muted-foreground">
          © {new Date().getFullYear()} GoenkaLab
          <br />
          Princeton University
        </p>
      </div>
    </>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const activePath = getActiveNavigationPath(pathname);

  return (
    <aside className="lab-sidebar hidden sm:block fixed top-0 left-0 h-screen z-20">
      <div className="flex flex-col h-full">
        <SidebarContent activePath={activePath} />
      </div>
    </aside>
  );
}
