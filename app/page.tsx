import { HomeContent } from "@/components/home/HomeContent";
import { getWebsiteSection } from "@/lib/data";
import { BASE_OPEN_GRAPH } from "@/lib/siteMetadata";
import type { Metadata } from "next";

// Link previews (Slack, email, social) show the group photo from Notion.
export function generateMetadata(): Metadata {
  const photo = getWebsiteSection("main-group-photo")?.files;
  const images = photo ? [{ url: photo, alt: "GoenkaLab group photo" }] : undefined;
  return {
    openGraph: { ...BASE_OPEN_GRAPH, images },
    twitter: { images },
  };
}

export default function HomePage() {
  return <HomeContent />;
}
