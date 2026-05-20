import { NewsTimeline, PageHeader } from "@/components/shared";
import { getNews, getWebsiteSection } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "News",
  description: "Latest news and updates from Goenka Lab at Princeton University.",
};

export default function NewsPage() {
  const news = getNews();
  const intro = getWebsiteSection("news-intro");

  return (
    <div className="animate-fade-in">
      <PageHeader title={intro?.title?.trim() || "Latest News"} description={intro?.description?.trim()} />

      <NewsTimeline items={news} />
    </div>
  );
}
