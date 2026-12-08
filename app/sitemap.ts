import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";

export const dynamic = "force-static";

const PAGES = ["", "research/", "news/", "people/", "publications/", "teaching/", "apply/"];

// Lists every page for search engines; written to /sitemap.xml by the static export.
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({
    url: `${SITE_URL}/${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
