import FeedOutlinedIcon from "@mui/icons-material/FeedOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import NewspaperOutlinedIcon from "@mui/icons-material/NewspaperOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import type { ReactNode } from "react";

export type NavItem = {
  key: string;
  label: string;
  icon: ReactNode;
  className?: string;
};

export const primaryNavigationItems: readonly NavItem[] = [
  { key: "/", label: "Home", icon: <HomeOutlinedIcon fontSize="small" /> },
  {
    key: "/research/",
    label: "Research",
    icon: <ScienceOutlinedIcon fontSize="small" />,
  },
  {
    key: "/publications/",
    label: "Publications",
    icon: <FeedOutlinedIcon fontSize="small" />,
  },
  {
    key: "/people/",
    label: "People",
    icon: <GroupsOutlinedIcon fontSize="small" />,
  },
  {
    key: "/teaching/",
    label: "Teaching",
    icon: <SchoolOutlinedIcon fontSize="small" />,
  },
  {
    key: "/news/",
    label: "News",
    icon: <NewspaperOutlinedIcon fontSize="small" />,
  },
  {
    key: "/apply/",
    label: "Apply",
    icon: <SendOutlinedIcon fontSize="small" />,
    className: "nav-item-apply",
  },
] as const;

export function getActiveNavigationPath(pathname: string | null): string {
  if (!pathname) return "";
  const exact = primaryNavigationItems.find((item) => item.key === pathname);
  if (exact) return exact.key;
  const withSlash = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return primaryNavigationItems.find((item) => item.key === withSlash)?.key ?? "";
}
